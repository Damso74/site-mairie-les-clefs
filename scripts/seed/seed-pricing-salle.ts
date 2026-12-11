/**
 * Seed des tarifs de la salle polyvalente Le Château.
 * Source : Délibération du conseil municipal du 15 décembre 2025.
 *
 * Applique sur la démarche `location-salle-polyvalente`.
 * Non destructif : ne réécrit pas si le champ pricing est déjà rempli.
 */
import { getScriptPayload } from '../lib/payloadScript'

const PRICING = [
  // Tarifs de location (par jour, 8h-22h)
  { category: 'Location (tarif par jour, 8h00-22h00)', label: 'Personnes domiciliées dans la commune (particuliers)', amount: '50,00 €', unit: 'par jour' },
  { category: 'Location (tarif par jour, 8h00-22h00)', label: 'Personnes non domiciliées dans la commune (particuliers et associations non clertines)', amount: '70,00 €', unit: 'par jour' },
  { category: 'Location (tarif par jour, 8h00-22h00)', label: 'Associations clertines sans but lucratif', amount: '1,00 €', unit: 'par jour' },
  { category: 'Location (tarif par jour, 8h00-22h00)', label: 'Verre de l’amitié lors de sépulture', amount: '1,00 €' },

  // Caution et prestations annexes
  { category: 'Caution et prestations', label: 'Caution (tous publics)', amount: '1 000,00 €' },
  { category: 'Caution et prestations', label: 'Ménage de la salle', amount: '100,00 €', unit: 'par heure' },
  { category: 'Caution et prestations', label: 'Clef de la salle polyvalente en cas de perte', amount: '100,00 €' },
]

async function main() {
  const payload = await getScriptPayload()

  const res = await payload.find({
    collection: 'procedures',
    where: { slug: { equals: 'location-salle-polyvalente' } },
    limit: 1,
    overrideAccess: true,
  })
  const procedure = res.docs[0]
  if (!procedure) {
    console.error('[seed-pricing-salle] Démarche `location-salle-polyvalente` introuvable.')
    process.exit(1)
  }

  const current = procedure as unknown as { pricing?: unknown[] }
  if (current.pricing && current.pricing.length > 0) {
    console.log('[seed-pricing-salle] Tarifs déjà présents, rien à faire.')
    process.exit(0)
  }

  await payload.update({
    collection: 'procedures',
    id: procedure.id,
    data: {
      pricingTitle: 'Tarifs 2026 — Salle polyvalente Le Château',
      pricingNote:
        'Plages horaires de location : 8h00 à 22h00. Une caution est demandée à tous les publics. Les cautions pour dégâts éventuels sont restituées après état des lieux.',
      pricingReference: 'Délibération du conseil municipal du 15 décembre 2025',
      pricing: PRICING,
      _status: 'published',
    },
    overrideAccess: true,
  })

  console.log(`[seed-pricing-salle] ${PRICING.length} tarifs ajoutés sur /demarches/location-salle-polyvalente`)
  process.exit(0)
}

main().catch((e) => {
  console.error('[seed-pricing-salle] ERREUR :', e)
  process.exit(1)
})
