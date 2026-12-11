/**
 * Import d'un lot de photos externes dans la collection `media` Payload.
 *
 * ENTRÉE :
 *   - Un fichier CSV à `scripts/media/photos.csv` (ou chemin passé en 1er argv).
 *     Colonnes attendues :
 *       url      : URL de l'image (Google Photos, Drive public, URL directe…)
 *       slug     : base du nom de fichier Payload (ex. salle-polyvalente-kiosque)
 *       alt      : texte alternatif pour l'accessibilité (obligatoire)
 *       category : étiquette logique pour classement (ex. salle-polyvalente, ecole, village, eglise…)
 *       caption  : légende optionnelle (affichée si le thème le montre)
 *
 *     Le CSV peut être généré à la main dans Excel / Numbers puis exporté UTF-8.
 *
 * TRAITEMENT :
 *   1. Télécharge chaque URL (timeout 30s).
 *   2. Optimise via `sharp` :
 *        - auto-rotation (EXIF),
 *        - redim max 2000 px sur le grand côté,
 *        - ré-encodage JPEG qualité 85,
 *        - strip des métadonnées (EXIF, géoloc, appareil).
 *   3. Upsert idempotent dans la collection `media` :
 *        - cherche par `legacyUrl` (la valeur CSV),
 *        - si existe : skip (log « déjà présent »),
 *        - sinon : crée avec alt/caption/filename normalisé.
 *   4. Écrit un rapport `scripts/media/photos-report.json` avec l'ID Payload
 *      de chaque ligne CSV pour faciliter le rattachement manuel ou scripté.
 *
 * RELANCE :
 *   Le script est idempotent — tu peux le relancer autant que tu veux, il ne
 *   re-téléchargera pas les images déjà présentes (matching sur `legacyUrl`).
 *
 * USAGE :
 *   npm run media:import-photos
 *   npm run media:import-photos -- scripts/media/lot2.csv
 */
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

import { readCsv } from '../lib/csv'
import { getScriptPayload } from '../lib/payloadScript'

type Row = {
  url: string
  slug: string
  alt: string
  category: string
  caption?: string
}

type ReportEntry = {
  url: string
  slug: string
  category: string
  status: 'created' | 'already-present' | 'download-failed' | 'invalid-row'
  mediaId?: number
  bytesAfter?: number
  dimensions?: { width: number; height: number }
  message?: string
}

const MAX_DIMENSION = 2000
const JPEG_QUALITY = 85
const FETCH_TIMEOUT_MS = 30_000

function parseArgs(): { csvPath: string } {
  const arg = process.argv[2]
  return { csvPath: arg ?? 'scripts/media/photos.csv' }
}

function validateRow(raw: Record<string, string>, lineNumber: number): Row | string {
  const url = (raw.url ?? '').trim()
  const slug = (raw.slug ?? '').trim()
  const alt = (raw.alt ?? '').trim()
  const category = (raw.category ?? '').trim()
  const caption = (raw.caption ?? '').trim() || undefined

  if (!url) return `ligne ${lineNumber} : url vide`
  if (!/^https?:\/\//i.test(url)) return `ligne ${lineNumber} : url invalide (${url})`
  if (!slug) return `ligne ${lineNumber} : slug vide`
  if (!/^[a-z0-9-]+$/.test(slug)) {
    return `ligne ${lineNumber} : slug invalide (${slug}) — utiliser uniquement [a-z0-9-]`
  }
  if (!alt) return `ligne ${lineNumber} : alt vide (obligatoire pour l'accessibilité)`
  if (!category) return `ligne ${lineNumber} : category vide`

  return { url, slug, alt, category, caption }
}

async function fetchBinary(url: string): Promise<{ buffer: Buffer; contentType: string } | null> {
  try {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS)
    const res = await fetch(url, { signal: ctrl.signal })
    clearTimeout(timer)
    if (!res.ok) return null
    const buffer = Buffer.from(await res.arrayBuffer())
    const contentType = res.headers.get('content-type')?.split(';')[0]?.trim() || 'image/jpeg'
    return { buffer, contentType }
  } catch {
    return null
  }
}

async function optimize(input: Buffer): Promise<{ buffer: Buffer; width: number; height: number }> {
  const image = sharp(input, { failOn: 'none' }).rotate()
  const meta = await image.metadata()
  const longest = Math.max(meta.width ?? 0, meta.height ?? 0)
  const pipeline =
    longest > MAX_DIMENSION
      ? image.resize({
          width: meta.width && meta.width >= meta.height! ? MAX_DIMENSION : undefined,
          height: meta.height && meta.height > meta.width! ? MAX_DIMENSION : undefined,
          fit: 'inside',
          withoutEnlargement: true,
        })
      : image
  const buffer = await pipeline
    .jpeg({ quality: JPEG_QUALITY, mozjpeg: true, progressive: true })
    .withMetadata({ orientation: 1 }) // EXIF stripped, seule l'orientation normalisée est conservée
    .toBuffer()
  const out = await sharp(buffer).metadata()
  return { buffer, width: out.width ?? 0, height: out.height ?? 0 }
}

async function main() {
  const { csvPath } = parseArgs()
  const absoluteCsvPath = path.resolve(csvPath)
  if (!fs.existsSync(absoluteCsvPath)) {
    console.error(`[import-photos] CSV introuvable : ${absoluteCsvPath}`)
    console.error(
      '\nCrée ce fichier avec au minimum les colonnes suivantes (virgule ou point-virgule comme séparateur) :',
    )
    console.error('  url,slug,alt,category,caption')
    console.error(
      '  https://lh3.googleusercontent.com/...,salle-polyvalente-kiosque,"Kiosque et calèche devant l’église","salle-polyvalente","Kiosque abritant la calèche d’époque"',
    )
    process.exit(1)
    return
  }

  const { rows } = readCsv(absoluteCsvPath)
  if (rows.length === 0) {
    console.error(`[import-photos] Aucune ligne dans ${absoluteCsvPath}`)
    process.exit(1)
    return
  }

  const payload = await getScriptPayload()

  const report: ReportEntry[] = []
  let created = 0
  let skipped = 0
  let failed = 0

  for (let i = 0; i < rows.length; i++) {
    const raw = rows[i]
    const lineNumber = i + 2 // +1 pour header, +1 pour 1-indexed
    const validated = validateRow(raw, lineNumber)
    if (typeof validated === 'string') {
      console.warn(`⚠ ${validated}`)
      report.push({
        url: raw.url ?? '',
        slug: raw.slug ?? '',
        category: raw.category ?? '',
        status: 'invalid-row',
        message: validated,
      })
      failed++
      continue
    }
    const row = validated

    const existing = await payload.find({
      collection: 'media',
      where: { legacyUrl: { equals: row.url } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (existing.docs[0]) {
      const id = Number(existing.docs[0].id)
      console.log(`→ [${row.category}] ${row.slug} : déjà présent (media #${id})`)
      report.push({
        url: row.url,
        slug: row.slug,
        category: row.category,
        status: 'already-present',
        mediaId: id,
      })
      skipped++
      continue
    }

    const fetched = await fetchBinary(row.url)
    if (!fetched) {
      console.warn(`✗ [${row.category}] ${row.slug} : téléchargement échoué`)
      report.push({
        url: row.url,
        slug: row.slug,
        category: row.category,
        status: 'download-failed',
      })
      failed++
      continue
    }

    const { buffer, width, height } = await optimize(fetched.buffer)
    const filename = `${row.slug}.jpg`

    const createdMedia = await payload.create({
      collection: 'media',
      data: {
        alt: row.alt,
        caption: row.caption,
        legacyUrl: row.url,
      },
      file: {
        data: buffer,
        mimetype: 'image/jpeg',
        name: filename,
        size: buffer.length,
      },
      overrideAccess: true,
    })
    const id = Number(createdMedia.id)
    console.log(
      `✓ [${row.category}] ${row.slug} : media #${id} (${width}×${height}, ${Math.round(buffer.length / 1024)} Ko)`,
    )
    report.push({
      url: row.url,
      slug: row.slug,
      category: row.category,
      status: 'created',
      mediaId: id,
      bytesAfter: buffer.length,
      dimensions: { width, height },
    })
    created++
  }

  const reportPath = path.resolve('scripts/media/photos-report.json')
  fs.writeFileSync(reportPath, JSON.stringify({ generatedAt: new Date().toISOString(), report }, null, 2))

  console.log('\n=== IMPORT PHOTOS — SYNTHÈSE ===')
  console.log(`  Créées      : ${created}`)
  console.log(`  Déjà présentes : ${skipped}`)
  console.log(`  Échecs      : ${failed}`)
  console.log(`  Rapport     : ${reportPath}`)

  process.exit(0)
}

main().catch((e) => {
  console.error('[import-photos] ERREUR :', e)
  process.exit(1)
})
