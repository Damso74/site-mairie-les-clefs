import { lexicalParagraph } from '../../src/lib/lexical/minimal'
import { readCsv } from '../lib/csv'
import { MATRIX_CSV } from '../lib/paths'
import { getScriptPayload } from '../lib/payloadScript'
import { extractPersonName, cleanLegacyTitle } from '../lib/text'
import { pathnameFromUrl } from '../lib/urls'

/**
 * Import des personnes / entités « humaines » depuis migration_matrix.csv.
 * - elected-officials  (/elu/...)
 * - municipal-staff    (/agent/...)
 * - commissions        (/commission/...)
 * - associations       (/association/...)
 *
 * Règle : upsert par slug. On ne réécrit **jamais** une bio / description
 * renseignée manuellement : on remplit seulement les champs vides.
 */
async function main() {
  const payload = await getScriptPayload()
  const { rows } = readCsv(MATRIX_CSV)
  const counters = { elus: 0, agents: 0, commissions: 0, associations: 0 }
  const orders = { elus: 0, agents: 0, commissions: 0, associations: 0 }

  for (const row of rows) {
    if (row['legacy_status_code'] !== '200') continue
    const url = row['legacy_url']
    const p = pathnameFromUrl(url)
    const titleRaw = row['legacy_title_guess'] || ''

    if (row['target_collection'] === 'electedOfficials' && p.startsWith('/elu/')) {
      const slug = p.replace(/^\/elu\//, '')
      const name = extractPersonName(titleRaw, 'elu')
      const existing = await payload.find({
        collection: 'elected-officials',
        where: { slug: { equals: slug } },
        limit: 1,
        overrideAccess: true,
      })
      const current = existing.docs[0]
      const order = orders.elus++
      const data = {
        name,
        slug,
        role: current?.role || 'Élu',
        bio: current?.bio ?? lexicalParagraph(`Fiche importée depuis ${url}. À enrichir.`),
        order: current?.order ?? order,
        legacyUrl: url,
      }
      if (current) {
        await payload.update({
          collection: 'elected-officials',
          id: current.id,
          data,
          overrideAccess: true,
        })
      } else {
        await payload.create({ collection: 'elected-officials', data, overrideAccess: true })
      }
      counters.elus++
    }

    if (row['target_collection'] === 'municipalStaff' && p.startsWith('/agent/')) {
      const slug = p.replace(/^\/agent\//, '')
      const name = extractPersonName(titleRaw, 'agent')
      const existing = await payload.find({
        collection: 'municipal-staff',
        where: { slug: { equals: slug } },
        limit: 1,
        overrideAccess: true,
      })
      const current = existing.docs[0]
      const order = orders.agents++
      const data = {
        name,
        slug,
        function: current?.function || 'Agent municipal',
        bio: current?.bio ?? lexicalParagraph(`Fiche importée depuis ${url}. À enrichir.`),
        order: current?.order ?? order,
        legacyUrl: url,
      }
      if (current) {
        await payload.update({
          collection: 'municipal-staff',
          id: current.id,
          data,
          overrideAccess: true,
        })
      } else {
        await payload.create({ collection: 'municipal-staff', data, overrideAccess: true })
      }
      counters.agents++
    }

    if (row['target_collection'] === 'commissions' && p.startsWith('/commission/')) {
      const slug = p.replace(/^\/commission\//, '')
      const title = cleanLegacyTitle(titleRaw || slug)
      const existing = await payload.find({
        collection: 'commissions',
        where: { slug: { equals: slug } },
        limit: 1,
        overrideAccess: true,
      })
      const current = existing.docs[0]
      const order = orders.commissions++
      const data = {
        title,
        slug,
        summary:
          current?.summary ??
          `Commission importée depuis l’ancien site — résumé à compléter.`,
        description:
          current?.description ??
          lexicalParagraph(`Commission importée depuis ${url}. Description à compléter.`),
        order: current?.order ?? order,
        legacyUrl: url,
      }
      if (current) {
        await payload.update({
          collection: 'commissions',
          id: current.id,
          data,
          overrideAccess: true,
        })
      } else {
        await payload.create({ collection: 'commissions', data, overrideAccess: true })
      }
      counters.commissions++
    }

    if (row['target_collection'] === 'associations' && p.startsWith('/association/')) {
      const slug = p.replace(/^\/association\//, '')
      const title = cleanLegacyTitle(titleRaw || slug)
      const existing = await payload.find({
        collection: 'associations',
        where: { slug: { equals: slug } },
        limit: 1,
        overrideAccess: true,
      })
      const current = existing.docs[0]
      const data = {
        title,
        slug,
        description:
          current?.description ??
          lexicalParagraph(`Association importée depuis ${url}. Description à compléter.`),
        legacyUrl: url,
      }
      if (current) {
        await payload.update({
          collection: 'associations',
          id: current.id,
          data,
          overrideAccess: true,
        })
      } else {
        await payload.create({ collection: 'associations', data, overrideAccess: true })
      }
      counters.associations++
    }
  }

  console.log(
    `[import-people] élus=${counters.elus}, agents=${counters.agents}, commissions=${counters.commissions}, associations=${counters.associations}`,
  )
  process.exit(0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
