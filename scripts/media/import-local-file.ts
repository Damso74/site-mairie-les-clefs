/**
 * Import d'un fichier image local (déposé dans `media/` ou ailleurs sur disque)
 * dans la collection `media` Payload — pendant "local" de `import-photos.ts`
 * qui lui part d'URLs externes.
 *
 * USAGE :
 *   npx tsx scripts/media/import-local-file.ts \
 *     --path "media/Salle des fêtes des Clefs.png" \
 *     --slug salle-des-fetes-vraie \
 *     --alt "Façade de la salle des fêtes des Clefs" \
 *     --caption "Salle des fêtes (vue extérieure)"
 *
 * OPTIONS :
 *   --path      Chemin du fichier source (relatif au repo ou absolu). Obligatoire.
 *   --slug      Base du filename Payload ([a-z0-9-]+). Obligatoire.
 *   --alt       Texte alternatif (accessibilité). Obligatoire.
 *   --caption   Légende optionnelle.
 *   --force     Si un media existe déjà avec ce `legacyUrl` synthétique, le met à jour
 *               (alt/caption et bytes). Sans --force, on saute.
 *
 * TRAITEMENT :
 *   Identique à import-photos : auto-rotate EXIF, max 2000 px, JPEG q85 mozjpeg
 *   progressif, metadata strippée. On stocke un legacyUrl synthétique
 *   `local-file://<slug>` pour marquer l'origine et assurer l'idempotence.
 */
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

import { getScriptPayload } from '../lib/payloadScript'

const MAX_DIMENSION = 2000
const JPEG_QUALITY = 85

type Args = {
  sourcePath: string
  slug: string
  alt: string
  caption?: string
  force: boolean
}

function parseArgs(): Args {
  const argv = process.argv.slice(2)
  const out: Record<string, string | boolean> = {}
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--force') {
      out.force = true
      continue
    }
    if (a.startsWith('--')) {
      const key = a.slice(2)
      const next = argv[i + 1]
      if (next && !next.startsWith('--')) {
        out[key] = next
        i++
      } else {
        out[key] = true
      }
    }
  }
  const sourcePath = String(out.path ?? '').trim()
  const slug = String(out.slug ?? '').trim()
  const alt = String(out.alt ?? '').trim()
  const caption = out.caption ? String(out.caption).trim() : undefined
  const force = Boolean(out.force)

  if (!sourcePath) throw new Error('--path est obligatoire')
  if (!slug) throw new Error('--slug est obligatoire')
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error(`--slug invalide : « ${slug} » (uniquement [a-z0-9-])`)
  if (!alt) throw new Error('--alt est obligatoire')

  return { sourcePath, slug, alt, caption, force }
}

async function optimize(input: Buffer): Promise<{ buffer: Buffer; width: number; height: number }> {
  const image = sharp(input, { failOn: 'none' }).rotate()
  const meta = await image.metadata()
  const longest = Math.max(meta.width ?? 0, meta.height ?? 0)
  const pipeline =
    longest > MAX_DIMENSION
      ? image.resize({
          width: meta.width && meta.width >= (meta.height ?? 0) ? MAX_DIMENSION : undefined,
          height: meta.height && meta.height > (meta.width ?? 0) ? MAX_DIMENSION : undefined,
          fit: 'inside',
          withoutEnlargement: true,
        })
      : image
  const buffer = await pipeline
    .jpeg({ quality: JPEG_QUALITY, mozjpeg: true, progressive: true })
    .withMetadata({ orientation: 1 })
    .toBuffer()
  const out = await sharp(buffer).metadata()
  return { buffer, width: out.width ?? 0, height: out.height ?? 0 }
}

async function main() {
  const args = parseArgs()
  const absolute = path.resolve(args.sourcePath)
  if (!fs.existsSync(absolute)) {
    console.error(`[import-local-file] Fichier introuvable : ${absolute}`)
    process.exit(1)
    return
  }

  const payload = await getScriptPayload()
  const legacyUrl = `local-file://${args.slug}`

  const existing = await payload.find({
    collection: 'media',
    where: { legacyUrl: { equals: legacyUrl } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  if (existing.docs[0] && !args.force) {
    console.log(
      `→ ${args.slug} : déjà présent (media #${existing.docs[0].id}). Ajoute --force pour mettre à jour.`,
    )
    process.exit(0)
    return
  }

  const input = fs.readFileSync(absolute)
  const { buffer, width, height } = await optimize(input)
  const filename = `${args.slug}.jpg`

  if (existing.docs[0]) {
    const id = Number(existing.docs[0].id)
    await payload.update({
      collection: 'media',
      id,
      data: { alt: args.alt, caption: args.caption ?? null },
      file: { data: buffer, mimetype: 'image/jpeg', name: filename, size: buffer.length },
      overrideAccess: true,
    })
    console.log(
      `✓ ${args.slug} : media #${id} MIS À JOUR (${width}×${height}, ${Math.round(buffer.length / 1024)} Ko) — source ${path.basename(absolute)}`,
    )
  } else {
    const createdMedia = await payload.create({
      collection: 'media',
      data: { alt: args.alt, caption: args.caption ?? null, legacyUrl },
      file: { data: buffer, mimetype: 'image/jpeg', name: filename, size: buffer.length },
      overrideAccess: true,
    })
    const id = Number(createdMedia.id)
    console.log(
      `✓ ${args.slug} : media #${id} CRÉÉ (${width}×${height}, ${Math.round(buffer.length / 1024)} Ko) — source ${path.basename(absolute)}`,
    )
  }
  process.exit(0)
}

main().catch((e) => {
  console.error('[import-local-file] ERREUR :', e instanceof Error ? e.message : e)
  process.exit(1)
})
