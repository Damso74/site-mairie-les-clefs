/**
 * Fiche démarche « Location salle des fêtes » :
 *   - Chapô contextualisé (pas juste "télécharger le PDF").
 *   - Contenu rich text clair (à qui, comment, caution, ménage).
 *   - Tableau de tarifs 2026 structuré (délibération du 15/12/2025),
 *     découpé en catégories pour lisibilité.
 *
 * Idempotent : on remplace toujours summary + content + pricing (la
 * délibération fait foi). Pour conserver un enrichissement manuel, utilise
 * simplement les champs `pricingTitle` / `pricingNote` / `pricingReference`
 * qui eux sont écrits une seule fois puis laissés tranquilles.
 */
import { htmlToLexical } from '../lib/htmlToLexical'
import { getScriptPayload } from '../lib/payloadScript'

const SUMMARY =
  "La salle des fêtes des Clefs peut être louée par les particuliers et les associations, avec ou sans accès à la cuisine. Les tarifs 2026 ci-dessous sont fixés par délibération du conseil municipal du 15 décembre 2025."

const CONTENT_HTML = [
  '<h2>À qui s\'adresse la location ?</h2>',
  "<p>La salle des fêtes est ouverte à la location pour :</p>",
  "<ul>",
  "<li>les <strong>particuliers domiciliés</strong> dans la commune (tarif commune) ;</li>",
  "<li>les <strong>particuliers et associations extérieurs</strong> (tarif hors commune) ;</li>",
  "<li>les <strong>associations clertines sans but lucratif</strong>, à un tarif symbolique.</li>",
  "</ul>",
  '<h2>Comment réserver ?</h2>',
  "<p>La réservation se fait auprès de l'accueil de la mairie, qui vérifie la disponibilité de la salle et vous remet la convention de location. Merci de prévoir votre demande suffisamment à l'avance, en particulier pour les week-ends.</p>",
  '<h2>Caution, ménage, clef</h2>',
  "<p>Une <strong>caution de 1 000 €</strong> est demandée à la remise des clefs, quel que soit le public. Si la salle n'est pas rendue propre, un forfait de <strong>ménage de 100 € par heure</strong> est retenu. En cas de <strong>perte de la clef</strong>, un forfait de 100 € est également appliqué.</p>",
  '<h2>Tarifs 2026</h2>',
  "<p>Le tableau ci-dessous reprend les tarifs votés en délibération du 15 décembre 2025. La <strong>journée supplémentaire</strong> correspond à une journée en plus de la journée de location principale (week-end par exemple).</p>",
].join('')

type Row = {
  label: string
  amount: string
  unit?: string
  category?: string
  note?: string
}

const PRICING: Row[] = [
  { label: 'Caution (tous publics)', amount: '1 000,00 €', category: 'Caution et prestations' },
  { label: 'Ménage de la salle', amount: '100,00 €', unit: 'par heure', category: 'Caution et prestations' },
  { label: 'Clef de la salle des fêtes en cas de perte', amount: '100,00 €', category: 'Caution et prestations' },
  {
    label: 'Verre de l’amitié lors de sépultures',
    amount: '1,00 €',
    category: 'Tarifs particuliers',
    note: 'Forfait symbolique, tous publics confondus.',
  },
  {
    label: 'Associations clertines sans but lucratif',
    amount: '1,00 €',
    category: 'Tarifs particuliers',
    note: 'Tarif symbolique pour les usages associatifs locaux (à préciser selon l’usage).',
  },
  {
    label: 'Location sans la cuisine',
    amount: '170,00 €',
    unit: 'par jour',
    category: 'Tarifs commune (domiciliés aux Clefs)',
  },
  {
    label: 'Journée supplémentaire sans la cuisine',
    amount: '70,00 €',
    unit: 'par jour',
    category: 'Tarifs commune (domiciliés aux Clefs)',
  },
  {
    label: 'Location avec la cuisine',
    amount: '300,00 €',
    unit: 'par jour',
    category: 'Tarifs commune (domiciliés aux Clefs)',
  },
  {
    label: 'Journée supplémentaire avec la cuisine',
    amount: '100,00 €',
    unit: 'par jour',
    category: 'Tarifs commune (domiciliés aux Clefs)',
  },
  {
    label: 'Location sans la cuisine',
    amount: '280,00 €',
    unit: 'par jour',
    category: 'Tarifs hors commune (particuliers et associations non clertines)',
  },
  {
    label: 'Journée supplémentaire sans la cuisine',
    amount: '120,00 €',
    unit: 'par jour',
    category: 'Tarifs hors commune (particuliers et associations non clertines)',
  },
  {
    label: 'Location avec la cuisine',
    amount: '450,00 €',
    unit: 'par jour',
    category: 'Tarifs hors commune (particuliers et associations non clertines)',
  },
  {
    label: 'Journée supplémentaire avec la cuisine',
    amount: 'à confirmer',
    unit: 'par jour',
    category: 'Tarifs hors commune (particuliers et associations non clertines)',
    note: 'Tarif à préciser — indiqué à 150,00 € sur un support, en attente de confirmation.',
  },
  {
    label: 'Réunions',
    amount: 'nous consulter',
    category: 'Tarifs hors commune (particuliers et associations non clertines)',
    note: 'Tarif spécifique pour l’usage en réunion — contacter la mairie.',
  },
]

async function main() {
  const payload = await getScriptPayload()
  const found = await payload.find({
    collection: 'procedures',
    where: { slug: { equals: 'location-salle-fetes' } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const doc = found.docs[0] as unknown as { id: number } | undefined
  if (!doc) {
    console.error('[seed-salle-fetes] fiche introuvable — slug location-salle-fetes')
    process.exit(1)
  }

  await payload.update({
    collection: 'procedures',
    id: doc.id,
    data: {
      summary: SUMMARY,
      content: htmlToLexical(CONTENT_HTML),
      pricingTitle: 'Tarifs 2026 — Salle des fêtes',
      pricingReference: 'Délibération du conseil municipal du 15 décembre 2025',
      pricingNote:
        "Tous les tarifs sont exprimés en euros, toutes taxes comprises. La caution est restituée après état des lieux si la salle est rendue propre et sans dégradation.",
      pricing: PRICING,
      _status: 'published',
    } as never,
    overrideAccess: true,
  })

  console.log('  ✓ location-salle-fetes : summary + content + pricing (13 lignes)')
  process.exit(0)
}

main().catch((e) => {
  console.error('[seed-salle-fetes] ERREUR :', e)
  process.exit(1)
})
