/**
 * Importe les entrées target_collection=pages depuis migration_matrix.csv.
 *
 * Règle de protection identique à `import-procedures` :
 *   - **Création** : stub complet.
 *   - **Mise à jour** : seulement pageType / publicPath / legacyUrl /
 *     migrationNote. On ne touche jamais à summary, content, pricing ni aux
 *     champs pricing/usefulLinks/attachments éventuellement posés plus tard.
 *
 * Safe à relancer même après enrichissement manuel.
 */
import { lexicalParagraph } from '../../src/lib/lexical/minimal'
import { readCsv } from '../lib/csv'
import { MATRIX_CSV } from '../lib/paths'
import { publicPathForPageSlug } from '../lib/pageRoutes'
import { getScriptPayload } from '../lib/payloadScript'
import { cleanLegacyTitle } from '../lib/text.js'
import { pathnameFromUrl } from '../lib/urls.js'

function slugFromPageUrl(url: string): string | null {
  const p = pathnameFromUrl(url)
  const m = p.match(/^\/page\/(.+)$/)
  return m ? m[1] : null
}

function inferPageType(slug: string): 'institutional' | 'listing_legacy' | 'utility' | 'other' {
  if (slug === 'recherche') return 'utility'
  if (['actualites', 'nouvelles'].includes(slug)) return 'listing_legacy'
  return 'institutional'
}

function looksLikeStubTitle(title: string | null | undefined): boolean {
  if (!title) return true
  const t = title.trim()
  if (!t) return true
  if (/^[a-z0-9-]+$/.test(t) && t.length <= 30) return true
  return false
}

async function main() {
  const payload = await getScriptPayload()
  const { rows } = readCsv(MATRIX_CSV)
  let created = 0
  let preserved = 0

  for (const row of rows) {
    if (row['target_collection'] !== 'pages') continue
    if (row['legacy_status_code'] !== '200') continue
    const url = row['legacy_url']
    const slug = slugFromPageUrl(url)
    if (!slug || slug === 'accueil') continue

    const titleFromCsv = cleanLegacyTitle(row['legacy_title_guess'] || slug)
    const publicPath = publicPathForPageSlug(slug)

    const existing = await payload.find({
      collection: 'pages',
      where: { slug: { equals: slug } },
      limit: 1,
      overrideAccess: true,
    })
    const current = existing.docs[0]

    if (current) {
      const updates: Record<string, unknown> = {
        pageType: inferPageType(slug),
        publicPath,
        legacyUrl: url,
        migrationNote: row['notes'] || '',
        _status: 'published',
      }

      if (looksLikeStubTitle(current.title)) {
        updates.title = titleFromCsv
      }

      await payload.update({
        collection: 'pages',
        id: current.id,
        data: updates as never,
        draft: false,
        overrideAccess: true,
      })
      preserved++
      continue
    }

    await payload.create({
      collection: 'pages',
      data: {
        title: titleFromCsv,
        slug,
        pageType: inferPageType(slug),
        publicPath,
        summary: 'Stub phase 3 — contenu HTML à intégrer ultérieurement.',
        content: lexicalParagraph(`Contenu à reprendre depuis le site legacy. Source : ${url}`),
        legacyUrl: url,
        migrationNote: row['notes'] || '',
        _status: 'published',
      } as never,
      draft: false,
      overrideAccess: true,
    })
    created++
  }

  console.log(
    `[import-pages] ${created} créée(s), ${preserved} préservée(s) (contenu éditorial conservé).`,
  )
  process.exit(0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
