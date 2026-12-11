/**
 * Réécriture des 3 fiches démarches marquées "rouge" par l'audit :
 *   - listes-electorales : qui, comment (en ligne + mairie), date limite, vérification
 *   - ret : fournisseur + réseau + dépannage 24/7 + horaires
 *   - transport-scolaire : inscription Région AURA + CCVT + tarifs/avantages
 *
 * Patron commun : chapô court, H2 sobres, liens officiels, contact structuré.
 */
import { htmlToLexical } from '../lib/htmlToLexical'
import { getScriptPayload } from '../lib/payloadScript'

type Patch = {
  slug: string
  newTitle?: string
  summary: string
  contentHtml: string
  contact?: {
    phone?: string
    email?: string
    address?: string
    websiteUrl?: string
    websiteLabel?: string
    note?: string
  }
  usefulLinks?: Array<{
    label: string
    url: string
    description?: string
    partner?: string
  }>
}

const TRANSPORT_INSCRIPTION_URL =
  'https://transportscolaire.auvergnerhonealpes.fr/CRAURA-FO/Usager/ConnexionExterneUsager/Connexion/'

const PATCHES: Patch[] = [
  {
    slug: 'listes-electorales',
    summary:
      'Vous pouvez vous inscrire sur les listes électorales de la commune des Clefs en ligne sur service-public.fr, ou en mairie. Pensez à vérifier votre inscription avant chaque scrutin.',
    contentHtml: [
      '<h2>Qui peut s’inscrire ?</h2>',
      "<p>Vous pouvez vous inscrire sur les listes électorales de la commune si vous êtes :</p>",
      '<ul>',
      "<li>majeur (18 ans ou plus), Français ou ressortissant d’un État membre de l’Union européenne ;</li>",
      "<li>domicilié aux Clefs, ou contribuable depuis au moins 2 ans dans la commune ;</li>",
      "<li>ou propriétaire / gérant d’une société située aux Clefs depuis au moins 2 ans.</li>",
      '</ul>',
      '<h2>Comment s’inscrire ?</h2>',
      '<h3>En ligne (recommandé)</h3>',
      "<p>Connectez-vous sur service-public.fr avec FranceConnect, puis remplissez le formulaire en joignant :</p>",
      '<ul>',
      "<li>un justificatif d’identité (carte nationale d’identité ou passeport en cours de validité) ;</li>",
      "<li>un justificatif de domicile de moins de 3 mois.</li>",
      '</ul>',
      '<h3>En mairie</h3>',
      "<p>Présentez-vous à l’accueil de la mairie, aux horaires d’ouverture, avec les mêmes justificatifs (original et copie).</p>",
      '<h2>Quand s’inscrire ?</h2>',
      "<p>Pour pouvoir voter à un scrutin, vous devez être inscrit au plus tard <strong>le 6ᵉ vendredi précédant le scrutin</strong>. En pratique, inscrivez-vous dès que possible après un déménagement.</p>",
      '<h2>Vérifier votre inscription</h2>',
      "<p>Avant chaque élection, vérifiez que vous êtes bien inscrit et dans le bon bureau de vote grâce au service en ligne dédié.</p>",
    ].join(''),
    contact: {
      phone: '04 50 02 95 01',
      email: 'mairie@lesclefs.fr',
      note: 'Accueil de la mairie — dépôt papier aux horaires d’ouverture.',
    },
    usefulLinks: [
      {
        label: 'S’inscrire sur les listes électorales',
        url: 'https://www.service-public.fr/particuliers/vosdroits/R16396',
        description: 'Démarche en ligne via FranceConnect.',
        partner: 'service-public.fr',
      },
      {
        label: 'Vérifier sa situation électorale',
        url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/R51788',
        description: 'Contrôler son inscription et trouver son bureau de vote.',
        partner: 'service-public.gouv.fr',
      },
    ],
  },
  {
    slug: 'ret',
    summary:
      'La Régie d’Électricité de Thônes (RET) est votre fournisseur et gestionnaire de réseau pour l’électricité sur la commune des Clefs. Elle gère les abonnements, les interventions techniques et le dépannage 24 h/24.',
    contentHtml: [
      '<h2>Que fait la RET ?</h2>',
      '<p>La Régie d’Électricité de Thônes est à la fois :</p>',
      '<ul>',
      "<li><strong>fournisseur d’électricité</strong> (contrat, facturation, mise en service, résiliation) ;</li>",
      "<li><strong>gestionnaire du réseau</strong> (raccordement, compteurs, entretien, dépannage).</li>",
      '</ul>',
      "<p>Elle dessert les communes de la vallée de Thônes, dont Les Clefs.</p>",
      '<h2>Espace client</h2>',
      "<p>L’espace client en ligne permet de consulter vos contrats, vos consommations et vos factures, et d’effectuer la plupart des démarches courantes sans déplacement.</p>",
      '<h2>Urgence et dépannage</h2>',
      "<p>En cas de <strong>coupure d’électricité</strong> ou d’incident, composez le <strong>04 50 32 17 17</strong>. Les appels sont transférés à l’équipe d’astreinte qui intervient <strong>7 j/7 — 24 h/24</strong> pour les urgences.</p>",
      '<p>Avant d’appeler, vérifiez :</p>',
      '<ul>',
      "<li>que vos voisins sont eux aussi coupés (pour distinguer une panne générale d’un souci sur votre installation) ;</li>",
      "<li>l’état de votre disjoncteur général.</li>",
      '</ul>',
      '<h2>Accueil</h2>',
      "<p><strong>Du lundi au vendredi</strong>, 8 h – 12 h et 13 h 30 – 17 h 30.<br>8 Voie Eugène Fournier-Bidoz (BP 30), 74230 Thônes.</p>",
    ].join(''),
    contact: {
      phone: '04 50 32 17 17',
      email: 'service-client@ret.fr',
      address: '8 Voie Eugène Fournier-Bidoz (BP 30)\n74230 Thônes',
      websiteUrl: 'https://www.ret.fr/',
      websiteLabel: 'Site de la RET',
      note: 'Astreinte 24 h/24 au 04 50 32 17 17.',
    },
    usefulLinks: [
      {
        label: 'Site de la RET',
        url: 'https://www.ret.fr/',
        description: 'Espace client, contrats, factures, consommations.',
        partner: 'RET',
      },
      {
        label: 'Que faire en cas de coupure ?',
        url: 'https://www.ret.fr/urgence/',
        description: 'Procédure en cas de coupure, vérifications avant d’appeler.',
        partner: 'RET',
      },
    ],
  },
  {
    slug: 'transport-scolaire',
    summary:
      'Le transport scolaire des élèves domiciliés aux Clefs est organisé par la Communauté de communes des Vallées de Thônes (CCVT). L’inscription se fait chaque année en ligne, sur la plateforme de la Région Auvergne-Rhône-Alpes.',
    contentHtml: [
      '<h2>Qui organise le transport scolaire ?</h2>',
      "<p>Le transport scolaire est une compétence de la <strong>Communauté de communes des Vallées de Thônes (CCVT)</strong>, en partenariat avec la <strong>Région Auvergne-Rhône-Alpes</strong>.</p>",
      '<h2>Comment s’inscrire ?</h2>',
      '<h3>Inscription en ligne (recommandé)</h3>',
      "<p>L’inscription se fait <strong>chaque année</strong> sur la plateforme usager de la Région. Il faut créer une nouvelle demande même si l’enfant était déjà inscrit l’année précédente.</p>",
      `<p><a href="${TRANSPORT_INSCRIPTION_URL}">Accéder au formulaire d’inscription (Région AURA)</a></p>`,
      "<p>Les inscriptions ouvrent chaque printemps. Une <strong>majoration tardive</strong> s’applique pour les dossiers déposés après la date limite (généralement vers le 19 juillet).</p>",
      '<h3>Inscription papier</h3>',
      "<p>Si vous n’avez pas accès à internet, un formulaire papier est disponible au bureau de la CCVT ou sur son site.</p>",
      '<h2>Tarifs et avantages</h2>',
      "<p>Les tarifs annuels sont consultables sur la fiche tarifaire de la CCVT. L’abonnement inclut la <strong>carte mobilité Région</strong>, qui permet de voyager sans supplément sur les lignes régulières, les cars Région et les TER régionaux pendant toute l’année scolaire.</p>",
      '<h2>Besoin d’aide ?</h2>',
      '<ul>',
      "<li><strong>CCVT (transport scolaire)</strong> : 04 50 32 13 59</li>",
      "<li><strong>Allo la Région vous transporte</strong> : 04 8000 7000</li>",
      '</ul>',
    ].join(''),
    contact: {
      phone: '04 50 32 13 59',
      address: 'CCVT\n14 rue Bienheureux Pierre Favre\n74230 Thônes',
      websiteUrl: 'https://ccdesvalleesdethones.fr/transports-scolaires/',
      websiteLabel: 'Transports scolaires — CCVT',
      note: 'Allo la Région vous transporte : 04 8000 7000',
    },
    usefulLinks: [
      {
        label: 'S’inscrire en ligne (plateforme Région AURA)',
        url: TRANSPORT_INSCRIPTION_URL,
        description: 'Plateforme usager de la Région Auvergne-Rhône-Alpes.',
        partner: 'Région AURA',
      },
      {
        label: 'Page transports scolaires CCVT',
        url: 'https://ccdesvalleesdethones.fr/transports-scolaires/',
        description: 'Toutes les informations de la CCVT (tarifs, dates, formulaires).',
        partner: 'CCVT',
      },
    ],
  },
]

async function main() {
  const force = process.argv.includes('--force')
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
          contact?: unknown
          usefulLinks?: Array<{ url?: string | null }> | null
        }
      | undefined
    if (!doc) {
      console.log(`  ! ${p.slug} : introuvable`)
      continue
    }

    const updates: Record<string, unknown> = { _status: 'published' }
    const actions: string[] = []

    if (p.newTitle) updates.title = p.newTitle
    updates.summary = p.summary
    updates.content = htmlToLexical(p.contentHtml)
    actions.push(force ? 'summary + content (forcé)' : 'summary + content')

    if (p.contact) {
      updates.contact = p.contact
      actions.push('contact')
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
  console.error('[seed-rouges] ERREUR :', e)
  process.exit(1)
})
