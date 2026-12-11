import { lexicalParagraph } from '../../src/lib/lexical/minimal'
import { readCsv } from '../lib/csv'
import { MATRIX_CSV } from '../lib/paths'
import { getScriptPayload } from '../lib/payloadScript'
import { cleanLegacyTitle } from '../lib/text'
import { pathnameFromUrl } from '../lib/urls'

/**
 * Import des événements (agenda) depuis migration_matrix.csv.
 * - `/page/agenda` → un event `sourceKind=legacy_hub` (masqué côté front).
 * - `/agenda/[slug]` → events réels `sourceKind=editorial`.
 * On préserve le contenu éditorial déjà présent (`content`, `location`) si non vide.
 */
async function main() {
  const payload = await getScriptPayload()
  const { rows } = readCsv(MATRIX_CSV)
  let nHub = 0
  let nEvents = 0

  for (const row of rows) {
    if (row['target_collection'] !== 'events') continue
    if (row['legacy_status_code'] !== '200') continue
    const url = row['legacy_url']
    const p = pathnameFromUrl(url)
    const titleRaw = row['legacy_title_guess'] || ''

    if (p.includes('/page/agenda')) {
      const slug = 'agenda-legacy-hub'
      const existing = await payload.find({
        collection: 'events',
        where: { slug: { equals: slug } },
        limit: 1,
        overrideAccess: true,
      })
      const current = existing.docs[0]
      const data = {
        sourceKind: 'legacy_hub' as const,
        title: 'Agenda (hub legacy)',
        slug,
        start: current?.start ?? new Date().toISOString(),
        content:
          current?.content ??
          lexicalParagraph(`Point d’entrée agenda — ancienne page ${url}`),
        legacyUrl: url,
        _status: 'published' as const,
      }
      if (current) {
        await payload.update({
          collection: 'events',
          id: current.id,
          data,
          draft: false,
          overrideAccess: true,
        })
      } else {
        await payload.create({
          collection: 'events',
          data,
          draft: false,
          overrideAccess: true,
        })
      }
      nHub++
      continue
    }

    if (p.startsWith('/agenda/')) {
      const slug = p.replace(/^\/agenda\//, '')
      const title = cleanLegacyTitle(titleRaw || `Événement ${slug}`)
      const existing = await payload.find({
        collection: 'events',
        where: { slug: { equals: slug } },
        limit: 1,
        overrideAccess: true,
      })
      const current = existing.docs[0]
      const data = {
        sourceKind: 'editorial' as const,
        title,
        slug,
        start: current?.start ?? new Date().toISOString(),
        location: current?.location ?? null,
        content:
          current?.content ??
          lexicalParagraph(`Événement importé depuis ${url}. Détails à compléter.`),
        legacyUrl: url,
        _status: 'published' as const,
      }
      if (current) {
        await payload.update({
          collection: 'events',
          id: current.id,
          data,
          draft: false,
          overrideAccess: true,
        })
      } else {
        await payload.create({
          collection: 'events',
          data,
          draft: false,
          overrideAccess: true,
        })
      }
      nEvents++
    }
  }

  console.log(`[import-events] hub=${nHub}, événements=${nEvents}`)
  process.exit(0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
