/**
 * Réécriture des 10 fiches démarches "score 3" :
 *   - Enfance & école : APE, crèche, école, périscolaire, restaurant scolaire, RPE
 *   - Environnement / intercommunalité : ordures ménagères, SIA Fier et Nom,
 *     Ô des Aravis, assistantes sociales
 *
 * Patron : chapô court, H2/H3 structurés, liens utiles officiels, conservation
 * des infos factuelles existantes (équipes, tarifs, liens d'inscription).
 *
 * Le périscolaire reçoit un tableau PricingTable pour le tarif 2025-2026.
 * Les tarifs obsolètes (restaurant scolaire « 3,00 € depuis 2020 ») sont
 * retirés avec renvoi à l'APE.
 */
import { htmlToLexical } from '../lib/htmlToLexical'
import { getScriptPayload } from '../lib/payloadScript'

type Row = {
  label: string
  amount: string
  unit?: string
  category?: string
  note?: string
}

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
  pricing?: {
    title: string
    reference?: string
    note?: string
    rows: Row[]
  }
}

const PATCHES: Patch[] = [
  // -------------------- ENFANCE & ÉCOLE --------------------

  {
    slug: 'ape',
    summary:
      "L’Association des Parents d’Élèves (APE) de l’école des Clefs accompagne la vie scolaire et gère le restaurant scolaire. Elle est ouverte à tous les parents qui souhaitent s’impliquer.",
    contentHtml: [
      '<h2>Les missions de l’APE</h2>',
      "<p>L’APE joue deux rôles principaux :</p>",
      '<ul>',
      "<li><strong>Financer les activités scolaires</strong> : sorties, achat de livres, matériel pédagogique, interventions extérieures.</li>",
      "<li><strong>Gérer la cantine</strong> (restaurant scolaire), en partenariat avec la mairie.</li>",
      '</ul>',
      '<p>Pour financer ses actions, l’APE organise chaque année des événements ouverts à tous : kermesse, marché de Noël, tombolas, ventes de saison.</p>',
      '<h2>L’équipe</h2>',
      "<p>Le bureau de l’APE (présidence, trésorerie, secrétariat) est renouvelé chaque année ; sa composition est communiquée aux familles en début d’année scolaire.</p>",
      '<h2>Comment rejoindre l’APE ?</h2>',
      "<p>Tous les parents d’élèves sont les bienvenus, même pour un coup de main ponctuel. Écrivez à <a href=\"mailto:apedesclefs@gmail.com\">apedesclefs@gmail.com</a> pour proposer votre aide ou assister à la prochaine réunion.</p>",
    ].join(''),
    usefulLinks: [
      {
        label: 'Restaurant scolaire (inscriptions cantine)',
        url: 'https://parents.logiciel-enfance.fr/lesclefs',
        description: 'Plateforme d’inscription et facturation de la cantine, gérée par l’APE.',
        partner: '3D Ouest',
      },
    ],
  },

  {
    slug: 'creche',
    summary:
      "La mairie des Clefs a conclu une convention avec la crèche La Farandole, située à Manigod, qui accueille les enfants de moins de 3 ans tout au long de l’année.",
    contentHtml: [
      '<h2>À qui s’adresse la crèche ?</h2>',
      "<p>La crèche <strong>La Farandole</strong>, à Manigod, accueille les enfants de moins de 3 ans domiciliés dans les communes conventionnées, dont Les Clefs.</p>",
      '<h2>Horaires d’accueil</h2>',
      '<p>Du <strong>lundi au vendredi</strong>, de <strong>7 h 30 à 18 h 30</strong>, toute l’année.</p>',
      '<h2>Comment inscrire son enfant ?</h2>',
      "<p>Les inscriptions doivent être déposées <strong>avant fin février</strong> pour une rentrée en septembre. Contactez directement la crèche pour connaître la procédure complète et les pièces à fournir.</p>",
    ].join(''),
    usefulLinks: [
      {
        label: 'Relais Petite Enfance (RPE)',
        url: '/demarches/rpe',
        description: 'Informations et mise en relation avec les assistants maternels du territoire.',
        partner: 'CCVT',
      },
    ],
  },

  {
    slug: 'ecole',
    summary:
      "L’école des Clefs est une école publique à quatre classes, de la petite section au CM2. Les inscriptions se font en mairie à partir du mois de mars.",
    contentHtml: [
      '<h2>Présentation</h2>',
      "<p>L’école des Clefs accueille les élèves de la <strong>petite section (PS) au CM2</strong>, répartis en 4 classes. En 2025-2026, elle compte environ <strong>76 élèves</strong>.</p>",
      '<h2>Équipe enseignante</h2>',
      "<p>L’équipe enseignante est composée de la directrice (également enseignante, déchargée le lundi) et de trois enseignantes.</p>",
      '<h2>Inscription</h2>',
      "<p>Les inscriptions à l’école se font <strong>en mairie à partir du mois de mars</strong> pour la rentrée de septembre suivante. Apportez :</p>",
      '<ul>',
      "<li>le livret de famille, ou la carte d’identité / copie de l’extrait d’acte de naissance de l’enfant ;</li>",
      "<li>un justificatif de domicile de moins de 3 mois.</li>",
      '</ul>',
      "<p>Une fois l’inscription enregistrée en mairie, prenez contact avec la directrice pour finaliser l’admission.</p>",
    ].join(''),
    usefulLinks: [
      {
        label: 'Inscrire son enfant à l’école primaire — service-public.gouv.fr',
        url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F1865',
        description: 'Informations officielles : inscription, démarches, pièces à fournir.',
        partner: 'service-public.gouv.fr',
      },
    ],
  },

  {
    slug: 'periscolaire',
    summary:
      "Le service périscolaire accueille les enfants de l’école avant et après la classe, sans inscription préalable. Le tarif horaire est voté chaque année par le conseil municipal.",
    contentHtml: [
      '<h2>Horaires</h2>',
      "<p>Les enfants sont accueillis <strong>sans inscription</strong> préalable :</p>",
      '<ul>',
      "<li>le matin, de <strong>7 h 30 à 8 h 20</strong> ;</li>",
      "<li>le soir, de <strong>16 h 20 à 18 h 30</strong>.</li>",
      '</ul>',
      '<h2>Tarification</h2>',
      "<p>Le tarif est facturé <strong>au quart d’heure</strong>, ce qui permet de ne payer que le temps réellement utilisé.</p>",
      '<h2>Contact</h2>',
      "<p>Pour toute question pratique (arrivée tardive, imprévu, besoin ponctuel), contactez directement le service au <strong>06 21 27 76 07</strong>.</p>",
    ].join(''),
    pricing: {
      title: 'Tarifs périscolaire 2025-2026',
      reference: 'Délibération du conseil municipal',
      note:
        "La facturation est calculée au quart d’heure. L’accueil reste ouvert à tous les enfants de l’école, sans inscription préalable.",
      rows: [
        {
          label: 'Tarif horaire',
          amount: '3,40 €',
          unit: 'par heure',
          category: 'Accueil périscolaire',
        },
        {
          label: 'Quart d’heure',
          amount: '0,85 €',
          unit: 'par 1/4 d’heure',
          category: 'Accueil périscolaire',
          note: 'Unité de facturation effective.',
        },
      ],
    },
  },

  {
    slug: 'restaurant-scolaire',
    summary:
      "Le restaurant scolaire est géré par l’Association des Parents d’Élèves (APE) en partenariat avec la mairie. L’inscription et la facturation se font en ligne.",
    contentHtml: [
      '<h2>Fonctionnement</h2>',
      "<p>Le restaurant scolaire est géré par l’<strong>Association des Parents d’Élèves (APE)</strong> en partenariat avec la mairie. Les repas sont préparés et servis sur place pour les élèves de l’école des Clefs.</p>",
      '<h2>Inscription et facturation</h2>',
      "<p>Depuis la rentrée 2022-2023, les inscriptions à la cantine se font <strong>en ligne</strong> sur le portail famille :</p>",
      '<p><a href="https://parents.logiciel-enfance.fr/lesclefs">Portail famille — inscription cantine</a></p>',
      "<p>Le portail permet également de consulter les présences, déclarer des absences et régler les factures.</p>",
      '<h2>Tarifs</h2>',
      "<p>Pour connaître le tarif du repas en vigueur, contactez l’APE ou consultez la dernière communication envoyée aux familles.</p>",
      '<h2>Contact</h2>',
      "<p>Pour tout renseignement sur la cantine, prenez contact avec la personne responsable de la cantine au sein de l’APE, par courriel à <a href=\"mailto:apedesclefs@gmail.com\">apedesclefs@gmail.com</a>.</p>",
    ].join(''),
    usefulLinks: [
      {
        label: 'Portail famille — inscription cantine',
        url: 'https://parents.logiciel-enfance.fr/lesclefs',
        description: 'Inscription, présences, absences et facturation en ligne.',
        partner: '3D Ouest',
      },
      {
        label: 'APE des Clefs',
        url: '/demarches/ape',
        description: 'Association des Parents d’Élèves, gestionnaire du restaurant scolaire.',
      },
    ],
  },

  {
    slug: 'rpe',
    summary:
      "Le Relais Petite Enfance (RPE), situé à Thônes, propose des services gratuits aux familles, aux assistants maternels et aux gardes à domicile du territoire de la CCVT.",
    contentHtml: [
      '<h2>Qu’est-ce que le RPE ?</h2>',
      "<p>Le Relais Petite Enfance est un service public <strong>gratuit</strong>, financé par la <strong>CAF</strong>, la <strong>MSA</strong> et la <strong>Communauté de communes des Vallées de Thônes (CCVT)</strong>.</p>",
      "<p>Il s’adresse à trois publics :</p>",
      '<ul>',
      "<li>les <strong>familles</strong> qui cherchent un mode d’accueil pour leur enfant (de 0 à 6 ans) ;</li>",
      "<li>les <strong>assistants maternels agréés</strong> ;</li>",
      "<li>les <strong>gardes d’enfants à domicile</strong>.</li>",
      '</ul>',
      '<h2>Ce que propose le RPE</h2>',
      '<ul>',
      "<li>Informations sur les modes d’accueil, les droits et aides financières.</li>",
      "<li>Liste des assistants maternels agréés disponibles sur le territoire.</li>",
      "<li>Soutien aux professionnels (temps collectifs, formations, accompagnement administratif).</li>",
      "<li>Ateliers d’éveil pour les enfants accompagnés de leur assistant maternel.</li>",
      '</ul>',
      '<h2>Contact</h2>',
      "<p>Le RPE est situé <strong>14 rue Bienheureux Pierre Favre, 74230 Thônes</strong>. Contact : <strong>06 22 45 30 38</strong> ou <a href=\"mailto:rpe@ccvt.fr\">rpe@ccvt.fr</a>.</p>",
    ].join(''),
    usefulLinks: [
      {
        label: 'Informations CAF sur les modes d’accueil',
        url: 'https://www.caf.fr/allocataires/vies-de-famille/articles/les-modes-d-accueil-de-votre-enfant',
        description: 'Comprendre crèche, assistant maternel, garde à domicile et leurs aides.',
        partner: 'CAF',
      },
      {
        label: 'Mon-enfant.fr — recherche d’accueil',
        url: 'https://monenfant.fr/',
        description: 'Portail officiel : recherche d’accueil, simulateur d’aides, informations.',
        partner: 'CAF',
      },
    ],
  },

  // -------------------- ENVIRONNEMENT / INTERCOMMUNALITÉ --------------------

  {
    slug: 'ordures-menageres',
    summary:
      "La collecte et le traitement des ordures ménagères sont une compétence de la Communauté de communes des Vallées de Thônes (CCVT). Il n’y a pas de ramassage en porte-à-porte : la collecte se fait en points d’apport volontaire répartis sur tout le territoire.",
    contentHtml: [
      '<h2>Comment ça fonctionne ?</h2>',
      "<p>Il n’y a <strong>pas de ramassage en porte-à-porte</strong> sur le territoire de la CCVT. Les habitants déposent leurs déchets dans des <strong>points d’apport volontaire (PAV)</strong> répartis dans les communes, pour chaque flux :</p>",
      '<ul>',
      "<li>ordures ménagères résiduelles ;</li>",
      "<li>emballages (tri) ;</li>",
      "<li>papiers ;</li>",
      "<li>verre.</li>",
      '</ul>',
      '<h2>Déchèterie</h2>',
      "<p>Pour les déchets encombrants, verts, dangereux ou recyclables spécifiques, rendez-vous à la <strong>déchèterie intercommunale</strong> gérée par la CCVT.</p>",
      '<h2>Un doute sur le tri ?</h2>',
      "<p>L’<strong>ambassadeur du tri</strong> de la CCVT répond à vos questions : <a href=\"mailto:ambassadeur@ccvt.fr\">ambassadeur@ccvt.fr</a> — <strong>04 50 19 10 06</strong>.</p>",
    ].join(''),
    usefulLinks: [
      {
        label: 'Gestion des déchets — CCVT',
        url: 'https://ccdesvalleesdethones.fr/dechets/',
        description: 'Points d’apport, déchèterie, consignes de tri, calendrier.',
        partner: 'CCVT',
      },
      {
        label: 'Guide du tri — Citeo',
        url: 'https://www.consignesdetri.fr/',
        description: 'Moteur de recherche pour savoir où jeter un déchet précis.',
        partner: 'Citeo',
      },
    ],
  },

  {
    slug: 'sia-fier-et-nom',
    summary:
      "Le Syndicat Intercommunal d’Assainissement (SIA) Fier et Nom gère l’assainissement collectif et non collectif des communes des Clefs, des Villards-sur-Thônes, de Manigod et de Thônes. Il est basé à la station d’épuration des Vernaies, à Thônes.",
    contentHtml: [
      '<h2>Présentation</h2>',
      "<p>Le SIA Fier et Nom est un syndicat intercommunal créé en <strong>1996</strong> par les communes des <strong>Clefs, des Villards-sur-Thônes, de Manigod et de Thônes</strong>. Il gère et contrôle, pour ces quatre communes :</p>",
      '<ul>',
      "<li>l’<strong>assainissement collectif</strong> : réseau de collecte, station d’épuration, branchements ;</li>",
      "<li>l’<strong>assainissement non collectif</strong> (SPANC) : contrôle des installations individuelles (fosses, filtres).</li>",
      '</ul>',
      '<h2>Quand contacter le SIA ?</h2>',
      '<ul>',
      "<li>Pour un <strong>raccordement</strong> au réseau d’assainissement collectif.</li>",
      "<li>Pour un <strong>contrôle d’installation</strong> dans le cadre d’une vente immobilière.</li>",
      "<li>Pour toute question sur votre <strong>fosse septique / filtre individuel</strong>.</li>",
      "<li>En cas de <strong>dysfonctionnement</strong> sur le réseau collectif.</li>",
      '</ul>',
      '<h2>Où ?</h2>',
      "<p>Station d’épuration des Vernaies<br>2 route des Vi’dzeu<br>74230 Thônes<br>Téléphone : <strong>04 50 32 40 48</strong><br>Email : <a href=\"mailto:sia-fieretnom@orange.fr\">sia-fieretnom@orange.fr</a></p>",
    ].join(''),
    usefulLinks: [
      {
        label: 'Assainissement des eaux usées domestiques — service-public.gouv.fr',
        url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F447',
        description: 'Obligations des particuliers : assainissement collectif et non collectif (ANC).',
        partner: 'service-public.gouv.fr',
      },
    ],
  },

  {
    slug: 'o-des-aravis',
    summary:
      "Depuis le 1ᵉʳ octobre 2021, la compétence eau potable et assainissement de la commune des Clefs est assurée par Ô des Aravis. Toutes les démarches (abonnement, branchement, facturation) se font auprès de ce service.",
    contentHtml: [
      '<h2>Qu’est-ce qui a changé en 2021 ?</h2>',
      "<p>La commune des Clefs a <strong>transféré la compétence eau potable et assainissement</strong> à <strong>Ô des Aravis</strong> depuis le <strong>1ᵉʳ octobre 2021</strong>.</p>",
      "<p>Toutes les démarches liées à l’eau — nouveau contrat, relevé de compteur, raccordement, incident, facture — sont désormais traitées par Ô des Aravis.</p>",
      '<h2>Démarches courantes</h2>',
      '<ul>',
      "<li><strong>Ouvrir un contrat d’eau</strong> (emménagement).</li>",
      "<li><strong>Résilier ou transférer un contrat</strong> (déménagement).</li>",
      "<li><strong>Déclarer un relevé</strong> de compteur.</li>",
      "<li><strong>Signaler une fuite</strong> ou un dysfonctionnement.</li>",
      "<li>Demander un <strong>branchement neuf</strong>.</li>",
      '</ul>',
      '<h2>Contact</h2>',
      "<p>1152 route du Bois de l’Envers<br>74450 Saint-Jean-de-Sixt<br>Téléphone : <strong>04 50 10 10 70</strong></p>",
    ].join(''),
    usefulLinks: [
      {
        label: 'Site Ô des Aravis',
        url: 'https://www.o-des-aravis.fr/',
        description: 'Démarches en ligne, espace client, informations sur le service.',
        partner: 'Ô des Aravis',
      },
    ],
  },

  {
    slug: 'assistantes-sociales',
    summary:
      "Le service social de polyvalence du Département de la Haute-Savoie tient des permanences pour les habitants des Clefs, dans les locaux de la CCVT à Thônes et au Pôle médico-social d’Annecy-le-Vieux.",
    contentHtml: [
      '<h2>À qui s’adresser ?</h2>',
      "<p>Le <strong>service social de polyvalence du Département</strong> accompagne les personnes rencontrant des difficultés : accès aux droits, budget, logement, parentalité, santé, emploi.</p>",
      "<p>Il est présent sur le secteur des Vallées de Thônes et intervient sur la commune des Clefs.</p>",
      '<h2>Où rencontrer une assistante sociale ?</h2>',
      '<p>Les permanences se tiennent :</p>',
      '<ul>',
      "<li>dans les <strong>locaux de la CCVT</strong>, 14 rue Bienheureux Pierre Favre à Thônes ;</li>",
      "<li>au <strong>Pôle médico-social</strong> du Département, 35 rue de Verdun à Annecy-le-Vieux.</li>",
      '</ul>',
      "<p>Prise de rendez-vous recommandée au <strong>04 50 33 23 25</strong> ou par courriel à <a href=\"mailto:pms-acyvieux@hautesavoie.fr\">pms-acyvieux@hautesavoie.fr</a>.</p>",
      '<h2>Confidentialité</h2>',
      "<p>Les échanges avec le service social sont <strong>confidentiels</strong>. Les travailleurs sociaux sont tenus au secret professionnel.</p>",
    ].join(''),
    usefulLinks: [
      {
        label: 'Social & solidarité — Département de la Haute-Savoie',
        url: 'https://www.hautesavoie.fr/thematique/social',
        description: 'Dispositifs, aides et permanences sociales du Département.',
        partner: 'Département 74',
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

    if (p.pricing) {
      updates.pricingTitle = p.pricing.title
      updates.pricingReference = p.pricing.reference ?? null
      updates.pricingNote = p.pricing.note ?? null
      updates.pricing = p.pricing.rows
      actions.push(`pricing (${p.pricing.rows.length} ligne${p.pricing.rows.length > 1 ? 's' : ''})`)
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
  console.error('[seed-enfance-env] ERREUR :', e)
  process.exit(1)
})
