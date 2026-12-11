/**
 * Seed/upsert complet de l'équipe municipale des Clefs.
 *
 * - 6 élus existants : on met à jour nom (si besoin), rôle, slug humain, ordre.
 * - Conserve la photo déjà attachée (non destructif).
 * - Ajoute les 9 conseillers manquants.
 *
 * Liste fournie par l'utilisateur :
 *   1. BRIAND Sébastien                       — Maire
 *   2. PERRISSIN-FABERT Frédéric              — 1er adjoint
 *   3. CORBINEAU Élodie                       — 2ème adjointe
 *   4. DURET Daniel                           — 3ème adjoint
 *   5. ALEXANDRE MEYZIE Florence              — 4ème adjointe
 *   6. ALBANEL Xavier                         — Conseiller
 *   7. DA RUGNA Roselyne                      — Conseillère
 *   8. ANGELLOZ-NICOUD Patrice                — Conseiller
 *   9. MARTIN Elisabeth                       — Conseillère
 *  10. MAISTRE BAZIN ROY Marie-Françoise      — Conseillère
 *  11. GAUTHIER Philippe                      — Conseiller
 *  12. HIOLLE François                        — Conseiller
 *  13. ROUSSEL Aurélie                        — Conseillère
 *  14. AUBIN Olivier                          — Conseiller
 *  15. BARTHELEMY Violette                    — Conseillère
 */
import { getScriptPayload } from '../lib/payloadScript'

type Seed = { name: string; role: string; slug: string }

const TEAM: Seed[] = [
  { name: 'Sébastien BRIAND', role: 'Maire', slug: 'sebastien-briand' },
  { name: 'Frédéric PERRISSIN-FABERT', role: '1er adjoint', slug: 'frederic-perrissin-fabert' },
  { name: 'Élodie CORBINEAU', role: '2ème adjointe', slug: 'elodie-corbineau' },
  { name: 'Daniel DURET', role: '3ème adjoint', slug: 'daniel-duret' },
  { name: 'Florence ALEXANDRE MEYZIE', role: '4ème adjointe', slug: 'florence-alexandre-meyzie' },
  { name: 'Xavier ALBANEL', role: 'Conseiller', slug: 'xavier-albanel' },
  { name: 'Roselyne DA RUGNA', role: 'Conseillère', slug: 'roselyne-da-rugna' },
  { name: 'Patrice ANGELLOZ-NICOUD', role: 'Conseiller', slug: 'patrice-angelloz-nicoud' },
  { name: 'Elisabeth MARTIN', role: 'Conseillère', slug: 'elisabeth-martin' },
  { name: 'Marie-Françoise MAISTRE BAZIN ROY', role: 'Conseillère', slug: 'marie-francoise-maistre-bazin-roy' },
  { name: 'Philippe GAUTHIER', role: 'Conseiller', slug: 'philippe-gauthier' },
  { name: 'François HIOLLE', role: 'Conseiller', slug: 'francois-hiolle' },
  { name: 'Aurélie ROUSSEL', role: 'Conseillère', slug: 'aurelie-roussel' },
  { name: 'Olivier AUBIN', role: 'Conseiller', slug: 'olivier-aubin' },
  { name: 'Violette BARTHELEMY', role: 'Conseillère', slug: 'violette-barthelemy' },
]

/** Enlève accents et lower-case — pour matching tolérant. */
function norm(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

async function main() {
  const payload = await getScriptPayload()
  const existing = await payload.find({
    collection: 'elected-officials',
    limit: 100,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })

  let updated = 0
  let created = 0

  for (let i = 0; i < TEAM.length; i++) {
    const seed = TEAM[i]
    const seedTokens = new Set(norm(seed.name).split(' ').filter(Boolean))

    // Match : au moins 2 tokens en commun (nom + prénom).
    const match = existing.docs.find((e) => {
      const eTokens = new Set(norm(e.name).split(' ').filter(Boolean))
      let common = 0
      for (const t of seedTokens) if (eTokens.has(t)) common++
      return common >= 2
    })

    const data = {
      name: seed.name,
      role: seed.role,
      slug: seed.slug,
      order: i,
    }

    if (match) {
      await payload.update({
        collection: 'elected-officials',
        id: match.id,
        data,
        overrideAccess: true,
      })
      updated++
      console.log(`  ✓ maj   #${match.id}  ${seed.name} — ${seed.role}`)
    } else {
      const created_ = await payload.create({
        collection: 'elected-officials',
        data,
        overrideAccess: true,
      })
      created++
      console.log(`  + créé  #${created_.id}  ${seed.name} — ${seed.role}`)
    }
  }

  console.log(`\n[seed-elus] ${updated} mis à jour, ${created} créés.`)
  process.exit(0)
}

main().catch((e) => {
  console.error('[seed-elus] ERREUR :', e)
  process.exit(1)
})
