/**
 * Seed des liens utiles (services en ligne) pour quelques démarches clés.
 * Non destructif : si la démarche a déjà au moins un lien utile, on ne touche pas.
 */
import { getScriptPayload } from '../lib/payloadScript'

type Link = { label: string; url: string; description?: string; partner?: string }

const SEEDS: Record<string, Link[]> = {
  passeport: [
    {
      label: 'Prendre rendez-vous à Thônes',
      url: 'https://app.synbird.com/74230-thones-carte-didentite-passeport-thones',
      description:
        'Prise de rendez-vous en ligne pour un passeport à la mairie de Thônes.',
      partner: 'Mairie de Thônes — Synbird',
    },
    {
      label: 'Toutes les infos sur le passeport',
      url: 'https://www.service-public.fr/particuliers/vosdroits/N360',
      description:
        'Liste des pièces à fournir, durée de validité, tarifs et procédures.',
      partner: 'service-public.fr',
    },
  ],
  'carte-nationale-identite': [
    {
      label: 'Prendre rendez-vous à Thônes',
      url: 'https://app.synbird.com/74230-thones-carte-didentite-passeport-thones',
      description:
        'Prise de rendez-vous en ligne pour une carte nationale d’identité à la mairie de Thônes.',
      partner: 'Mairie de Thônes — Synbird',
    },
    {
      label: 'Toutes les infos sur la CNI',
      url: 'https://www.service-public.fr/particuliers/vosdroits/N358',
      description:
        'Liste des pièces à fournir, durée de validité et démarches en ligne.',
      partner: 'service-public.fr',
    },
    {
      label: 'Pré-demande en ligne',
      url: 'https://ants.gouv.fr/mon-espace/creer-mon-compte',
      description:
        'Remplissez votre dossier à l’avance sur le site officiel de l’ANTS pour gagner du temps lors du rendez-vous.',
      partner: 'ANTS',
    },
  ],
  'listes-electorales': [
    {
      label: 'S’inscrire sur les listes électorales',
      url: 'https://www.service-public.fr/particuliers/vosdroits/R16396',
      description:
        'Inscription en ligne directement sur le site officiel. Nécessite FranceConnect ou un compte service-public.fr.',
      partner: 'service-public.fr',
    },
    {
      label: 'Vérifier sa situation électorale',
      url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/R51788',
      description:
        'Vérifiez votre bureau de vote et votre inscription en quelques clics.',
      partner: 'service-public.gouv.fr',
    },
  ],
}

async function main() {
  const payload = await getScriptPayload()

  let updatedCount = 0
  let keptCount = 0

  for (const [slug, links] of Object.entries(SEEDS)) {
    const res = await payload.find({
      collection: 'procedures',
      where: { slug: { equals: slug } },
      limit: 1,
      overrideAccess: true,
    })
    const doc = res.docs[0]
    if (!doc) {
      console.log(`  ? pas de procedure pour slug "${slug}", skip`)
      continue
    }
    const current = (doc as unknown as { usefulLinks?: unknown[] }).usefulLinks
    if (current && current.length > 0) {
      console.log(`  — ${slug} : liens déjà présents, skip`)
      keptCount++
      continue
    }

    await payload.update({
      collection: 'procedures',
      id: doc.id,
      data: {
        usefulLinks: links,
        _status: 'published',
      },
      overrideAccess: true,
    })
    console.log(`  ✓ ${slug} : ${links.length} lien(s) ajouté(s)`)
    updatedCount++
  }

  console.log(`\n[seed-useful-links] ${updatedCount} mis à jour, ${keptCount} préservés.`)
  process.exit(0)
}

main().catch((e) => {
  console.error('[seed-useful-links] ERREUR :', e)
  process.exit(1)
})
