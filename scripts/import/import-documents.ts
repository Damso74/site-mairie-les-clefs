import crypto from 'node:crypto'

import { lexicalParagraph } from '../../src/lib/lexical/minimal'
import { readCsv } from '../lib/csv'
import { MATRIX_CSV } from '../lib/paths'
import { getScriptPayload } from '../lib/payloadScript'
import { cleanLegacyTitle } from '../lib/text'
import { pathnameFromUrl } from '../lib/urls'

type DocType =
  | 'urbanisme'
  | 'arrete_maire'
  | 'conseil_municipal'
  | 'brochure'
  | 'convocation'
  | 'autre'

function mapSubtype(s: string): DocType {
  const v = (s || '').toLowerCase()
  if (v.includes('urbanisme') || v === 'urbanisme') return 'urbanisme'
  if (v.includes('arrete')) return 'arrete_maire'
  if (v.includes('conseil') || v.includes('delib')) return 'conseil_municipal'
  if (v.includes('brochure')) return 'brochure'
  if (v.includes('convocation')) return 'convocation'
  return 'autre'
}

function yearFromPath(p: string): number | undefined {
  const m = p.match(/\/(20\d{2})\//)
  return m ? Number(m[1]) : undefined
}

function uniqueSlug(base: string, url: string): string {
  const h = crypto.createHash('sha1').update(url).digest('hex').slice(0, 8)
  const clean = base
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)
  return `${clean}-${h}`
}

async function fetchPdfToMedia(
  payload: Awaited<ReturnType<typeof getScriptPayload>>,
  url: string,
  titleGuess: string,
): Promise<number | null> {
  try {
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), 25_000)
    const res = await fetch(url, { signal: ctrl.signal })
    clearTimeout(t)
    if (!res.ok) return null
    const buf = Buffer.from(await res.arrayBuffer())
    const name = pathnameFromUrl(url).split('/').pop() || 'document.pdf'
    const created = await payload.create({
      collection: 'media',
      data: {
        alt: titleGuess || name,
        legacyUrl: url,
      },
      file: {
        data: buf,
        mimetype: 'application/pdf',
        name,
        size: buf.length,
      },
      overrideAccess: true,
    })
    return typeof created.id === 'number' ? created.id : Number(created.id)
  } catch (e) {
    console.warn(`[import-documents] Téléchargement échoué : ${url}`, e)
    return null
  }
}

async function main() {
  const payload = await getScriptPayload()
  const { rows } = readCsv(MATRIX_CSV)
  let n = 0
  for (const row of rows) {
    if (row['target_collection'] !== 'documents') continue
    if (row['legacy_status_code'] !== '200') continue
    const url = row['legacy_url']
    const path = pathnameFromUrl(url)
    const subtype = mapSubtype(row['target_subtype'] || '')
    const year = yearFromPath(path)

    if (url.toLowerCase().endsWith('.pdf')) {
      const title =
        cleanLegacyTitle(row['legacy_title_guess'] || path.split('/').pop() || 'Document')
      const slug = uniqueSlug(
        (path.split('/').pop() || 'doc').replace(/\.pdf$/i, ''),
        url,
      )
      const mediaId = await fetchPdfToMedia(payload, url, title)

      const existing = await payload.find({
        collection: 'documents',
        where: { slug: { equals: slug } },
        limit: 1,
        overrideAccess: true,
      })

      const data = {
        title,
        slug,
        documentType: subtype,
        sourceYear: year,
        publishedAt: new Date().toISOString(),
        summary: lexicalParagraph(`Document importé automatiquement. Source : ${url}`),
        legacyUrl: url,
        importNote: mediaId ? undefined : 'Fichier non téléchargé — compléter manuellement.',
        ...(mediaId ? { file: mediaId } : {}),
        _status: 'published' as const,
      }

      if (existing.docs[0]) {
        await payload.update({
          collection: 'documents',
          id: existing.docs[0].id,
          data,
          draft: false,
          overrideAccess: true,
        })
      } else {
        await payload.create({
          collection: 'documents',
          data,
          draft: false,
          overrideAccess: true,
        })
      }
      n++
      if (n % 25 === 0) console.log(`[import-documents] … ${n} PDF traités`)
      continue
    }

    if (path.startsWith('/page/')) {
      const slug = path.replace(/^\/page\//, '')
      const title = cleanLegacyTitle(row['legacy_title_guess'] || slug)
      const existing = await payload.find({
        collection: 'documents',
        where: { slug: { equals: slug } },
        limit: 1,
        overrideAccess: true,
      })
      const data = {
        title,
        slug,
        documentType: subtype,
        sourceYear: year,
        summary: lexicalParagraph(`Hub documentaire — contenu à restructurer. ${url}`),
        legacyUrl: url,
        importNote: 'Page hub sans fichier unique — à fusionner avec les PDF liés.',
        _status: 'published' as const,
      }
      if (existing.docs[0]) {
        await payload.update({
          collection: 'documents',
          id: existing.docs[0].id,
          data,
          draft: false,
          overrideAccess: true,
        })
      } else {
        await payload.create({
          collection: 'documents',
          data,
          draft: false,
          overrideAccess: true,
        })
      }
      n++
    }
  }
  console.log(`[import-documents] ${n} entrée(s) document(s).`)
  process.exit(0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
