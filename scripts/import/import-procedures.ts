/**
 * Import des démarches depuis migration_matrix.csv.
 *
 * Règle de protection :
 *   - **Création** : stub complet (summary / content / migrationStub=true).
 *   - **Mise à jour** : uniquement les champs "administratifs" (title si
 *     encore le stub legacy, legacyUrl). On ne touche jamais à summary,
 *     content, contact, attachments, usefulLinks, pricing, migrationStub,
 *     contactHint si ces champs ont été enrichis côté admin.
 *
 * Ce script est donc **safe à relancer** même après un travail éditorial
 * massif (cf. `docs/audit-procedures.md`).
 */
import { lexicalParagraph } from '../../src/lib/lexical/minimal'
import { readCsv } from '../lib/csv'
import { MATRIX_CSV } from '../lib/paths'
import { getScriptPayload } from '../lib/payloadScript'
import { cleanLegacyTitle } from '../lib/text'
import { pathnameFromUrl } from '../lib/urls'

function slugFromDemarche(url: string): string | null {
  const p = pathnameFromUrl(url)
  const m = p.match(/^\/demarche\/(.+)$/)
  return m ? m[1] : null
}

/**
 * Détecte un titre encore au format stub brut (ex. simple slug non humanisé).
 * Sert à autoriser la mise à jour du titre tant qu'il n'a pas été
 * personnalisé.
 */
function looksLikeStubTitle(title: string | null | undefined): boolean {
  if (!title) return true
  const t = title.trim()
  if (!t) return true
  // Si le titre est strictement égal au slug (pas d'accents, tirets) ou très
  // court (<= 3 chars), on considère que c'est encore le stub.
  if (/^[a-z0-9-]+$/.test(t) && t.length <= 30) return true
  return false
}

async function main() {
  const payload = await getScriptPayload()
  const { rows } = readCsv(MATRIX_CSV)
  let created = 0
  let preserved = 0

  for (const row of rows) {
    if (row['target_collection'] !== 'procedures') continue
    if (row['legacy_status_code'] !== '200') continue
    const url = row['legacy_url']
    const slug = slugFromDemarche(url)
    if (!slug) continue

    const titleFromCsv = cleanLegacyTitle(row['legacy_title_guess'] || slug)

    const existing = await payload.find({
      collection: 'procedures',
      where: { slug: { equals: slug } },
      limit: 1,
      overrideAccess: true,
    })
    const current = existing.docs[0]

    if (current) {
      // Mise à jour PROTÉGÉE : on ne touche aux champs éditoriaux que s'ils
      // sont clairement encore au stub.
      const updates: Record<string, unknown> = {
        legacyUrl: url,
        _status: 'published',
      }

      if (looksLikeStubTitle(current.title)) {
        updates.title = titleFromCsv
      }

      await payload.update({
        collection: 'procedures',
        id: current.id,
        data: updates as never,
        draft: false,
        overrideAccess: true,
      })
      preserved++
      continue
    }

    // Création initiale : stub complet.
    await payload.create({
      collection: 'procedures',
      data: {
        title: titleFromCsv,
        slug,
        summary: 'Stub phase 3.',
        content: lexicalParagraph(`Contenu démarche à migrer. Source : ${url}`),
        legacyUrl: url,
        migrationStub: true,
        _status: 'published',
      } as never,
      draft: false,
      overrideAccess: true,
    })
    created++
  }

  console.log(
    `[import-procedures] ${created} créée(s), ${preserved} préservée(s) (contenu éditorial conservé).`,
  )
  process.exit(0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
