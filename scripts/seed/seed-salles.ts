/**
 * Dernier polissage des fiches démarches "salles" + périscolaire :
 *   - location-salle-polyvalente : nouveau chapô + contenu structuré
 *     (caractéristiques : 40 m², cuisine, toilettes — conditions d'usage),
 *     conservation du pricing existant (déjà populé précédemment).
 *   - location-salle-fetes : ajout d'un lien utile vers la fiche polyvalente.
 *   - periscolaire : ajout d'un lien utile vers l'école (lien interne).
 */
import { htmlToLexical } from '../lib/htmlToLexical'
import { getScriptPayload } from '../lib/payloadScript'

type Patch = {
  slug: string
  summary?: string
  contentHtml?: string
  usefulLinks?: Array<{
    label: string
    url: string
    description?: string
    partner?: string
  }>
}

const PATCHES: Patch[] = [
  {
    slug: 'location-salle-polyvalente',
    summary:
      "La salle polyvalente « Le Château » est une salle de 40 m² équipée d’une cuisine et de toilettes. Elle peut être louée par les habitants et associations, aux tarifs votés chaque année par le conseil municipal.",
    contentHtml: [
      '<h2>Caractéristiques</h2>',
      "<p>La salle polyvalente <strong>« Le Château »</strong> est une salle de <strong>40 m²</strong> équipée :</p>",
      '<ul>',
      "<li>d’une <strong>cuisine</strong> équipée ;</li>",
      "<li>de <strong>toilettes</strong>.</li>",
      '</ul>',
      "<p>Elle convient pour les petits événements privés (repas de famille, anniversaire, réunion) ou associatifs.</p>",
      '<h2>À qui s’adresse la location ?</h2>',
      '<ul>',
      "<li>aux <strong>particuliers domiciliés</strong> aux Clefs (tarif commune) ;</li>",
      "<li>aux <strong>particuliers et associations extérieurs</strong> (tarif hors commune) ;</li>",
      "<li>aux <strong>associations clertines sans but lucratif</strong>, à un tarif symbolique.</li>",
      '</ul>',
      '<h2>Comment réserver ?</h2>',
      "<p>La réservation se fait auprès de l’accueil de la mairie, qui vérifie la disponibilité et vous remet la convention de location. Pensez à anticiper votre demande, surtout pour les week-ends.</p>",
      '<h2>Caution, ménage, clef</h2>',
      "<p>Une <strong>caution</strong> est demandée à la remise des clefs. Si la salle n’est pas rendue propre, un forfait de ménage horaire est retenu. En cas de <strong>perte de la clef</strong>, un forfait est également appliqué (voir tableau de tarifs).</p>",
      '<h2>Tarifs</h2>',
      "<p>Le tableau ci-dessous reprend les tarifs en vigueur, voté par délibération du conseil municipal.</p>",
    ].join(''),
    usefulLinks: [
      {
        label: 'Salle des fêtes',
        url: '/demarches/location-salle-fetes',
        description: 'Autre salle communale disponible à la location.',
      },
    ],
  },
  {
    slug: 'location-salle-fetes',
    usefulLinks: [
      {
        label: 'Salle polyvalente « Le Château »',
        url: '/demarches/location-salle-polyvalente',
        description: 'Autre salle communale disponible à la location (40 m², avec cuisine).',
      },
    ],
  },
  {
    slug: 'periscolaire',
    usefulLinks: [
      {
        label: 'École des Clefs',
        url: '/demarches/ecole',
        description: 'Informations sur l’école et l’inscription des enfants.',
      },
    ],
  },
]

async function main() {
  const payload = await getScriptPayload()

  for (const p of PATCHES) {
    const found = await payload.find({
      collection: 'procedures',
      where: { slug: { equals: p.slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const doc = found.docs[0] as unknown as
      | {
          id: number
          slug: string
          usefulLinks?: Array<{ url?: string | null }> | null
        }
      | undefined
    if (!doc) {
      console.log(`  ! ${p.slug} : introuvable`)
      continue
    }

    const updates: Record<string, unknown> = { _status: 'published' }
    const actions: string[] = []

    if (p.summary) {
      updates.summary = p.summary
      actions.push('summary')
    }
    if (p.contentHtml) {
      updates.content = htmlToLexical(p.contentHtml)
      actions.push('content')
    }

    if (p.usefulLinks) {
      const existing = Array.isArray(doc.usefulLinks) ? doc.usefulLinks : []
      const existingUrls = new Set(
        existing.map((l) => (l?.url ?? '').trim()).filter(Boolean),
      )
      const toAdd = p.usefulLinks.filter((l) => !existingUrls.has(l.url))
      if (toAdd.length > 0) {
        updates.usefulLinks = [...existing, ...toAdd]
        actions.push(`+${toAdd.length} lien(s) utile(s)`)
      }
    }

    if (Object.keys(updates).length === 1) {
      console.log(`  — ${p.slug} : rien à faire`)
      continue
    }

    await payload.update({
      collection: 'procedures',
      id: doc.id,
      data: updates as never,
      overrideAccess: true,
    })
    console.log(`  ✓ ${p.slug} : ${actions.join(', ')}`)
  }

  process.exit(0)
}

main().catch((e) => {
  console.error('[seed-salles] ERREUR :', e)
  process.exit(1)
})
