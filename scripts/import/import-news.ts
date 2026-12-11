import { lexicalParagraph } from '../../src/lib/lexical/minimal'
import { readCsv } from '../lib/csv'
import { MATRIX_CSV, NEWS_DUP_CSV } from '../lib/paths'
import { getScriptPayload } from '../lib/payloadScript'
import { cleanLegacyTitle } from '../lib/text'
import {
  hyphenSlugFromNouvelleSegment,
  nouvelleSegment,
  parseDateFromNouvelleSegment,
} from '../lib/urls'

function buildSkipUrls(): Set<string> {
  const { rows } = readCsv(NEWS_DUP_CSV)
  const skip = new Set<string>()
  for (const row of rows) {
    const canon = (row['canonical_url'] || '').trim()
    const variants = (row['variant_urls'] || '').split(';')
    for (const v of variants) {
      const u = v.trim()
      if (u && u !== canon) skip.add(u)
    }
  }
  return skip
}

async function main() {
  const payload = await getScriptPayload()
  const skipCreate = buildSkipUrls()
  const { rows } = readCsv(MATRIX_CSV)
  let n = 0
  for (const row of rows) {
    if (row['target_collection'] !== 'news') continue
    if (row['legacy_status_code'] !== '200') continue
    const url = row['legacy_url']
    if (!url.includes('/nouvelle/')) continue
    if (skipCreate.has(url)) {
      continue
    }

    const seg = nouvelleSegment(url)
    if (!seg) continue
    const slug = hyphenSlugFromNouvelleSegment(seg)
    const title = cleanLegacyTitle(row['legacy_title_guess'] || slug)
    const publishedAt = parseDateFromNouvelleSegment(seg) || new Date()
    const dupId = (row['duplicate_group'] || '').trim()

    const existing = await payload.find({
      collection: 'news',
      where: { slug: { equals: slug } },
      limit: 1,
      overrideAccess: true,
    })

    const data = {
      legacyId: seg,
      title,
      slug,
      publishedAt: publishedAt.toISOString(),
      excerpt: 'Stub phase 3 — importer le HTML source en phase 4.',
      content: lexicalParagraph(`Actualité importée depuis ${url}`),
      legacyUrl: url,
      duplicateGroupId: dupId || undefined,
      isCanonical: true,
      _status: 'published' as const,
    }

    if (existing.docs[0]) {
      await payload.update({
        collection: 'news',
        id: existing.docs[0].id,
        data,
        draft: false,
        overrideAccess: true,
      })
    } else {
      await payload.create({
        collection: 'news',
        data,
        draft: false,
        overrideAccess: true,
      })
    }
    n++
  }
  console.log(`[import-news] ${n} actualité(s) canonique(s).`)
  process.exit(0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
