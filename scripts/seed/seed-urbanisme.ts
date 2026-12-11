/**
 * Réécriture des fiches démarches d'urbanisme :
 *   - `dematerialisation-urbanisme` : contenu entièrement actualisé (Guichet
 *     unique CCVT, valleesdethones.geosphere.fr), suppression des formulations
 *     au futur "va être / sera déployé", correction "dêpot" → "dépôt".
 *   - `service-urbanisme` : chapô clarifié, renvoi vers Guichet unique.
 *
 * Idempotent via `--force` pour régénérer. Sans force, ne touche que si le
 * contenu actuel présente des marqueurs du legacy (dêpot / "va être" / chapô
 * tronqué = préfixe littéral du corps).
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

const GUICHET_URL = 'https://valleesdethones.geosphere.fr/guichet-unique'
const CCVT_INFO_URL = 'https://ccdesvalleesdethones.fr/dematerialisation-des-demandes/'

const PATCHES: Patch[] = [
  {
    slug: 'dematerialisation-urbanisme',
    newTitle: 'Dépôt en ligne d’une demande d’urbanisme',
    summary:
      'Depuis le 1ᵉʳ janvier 2022, vous pouvez déposer vos demandes d’autorisation d’urbanisme en ligne via le Guichet unique de la Communauté de communes des Vallées de Thônes (CCVT). Le dépôt papier reste possible en mairie.',
    contentHtml: [
      '<h2>Qu’est-ce qu’on dépose via le Guichet unique ?</h2>',
      '<p>Le Guichet unique accepte :</p>',
      '<ul>',
      "<li>les <strong>certificats d’urbanisme</strong> (CU) ;</li>",
      "<li>les <strong>déclarations préalables de travaux</strong> (DP) ;</li>",
      "<li>les <strong>permis de construire</strong> (PC) ;</li>",
      "<li>les <strong>permis d’aménager</strong> (PA) ;</li>",
      "<li>les <strong>permis de démolir</strong> (PD) ;</li>",
      "<li>les <strong>déclarations d’intention d’aliéner</strong> (DIA).</li>",
      '</ul>',
      '<h2>Comment déposer en ligne ?</h2>',
      "<p>Vous créez un compte sur le Guichet unique (ou vous utilisez FranceConnect), puis vous déposez votre dossier en ligne. Vous recevez automatiquement un accusé d’enregistrement électronique (AEE) puis un accusé de réception électronique (ARE), et vous pouvez suivre l’avancement de votre dossier en temps réel depuis votre espace. Le service est accessible 7 jours sur 7.</p>",
      `<p><a href="${GUICHET_URL}">Accéder au Guichet unique</a></p>`,
      '<h2>Dépôt papier</h2>',
      "<p>Le dépôt papier reste possible à l’accueil de la mairie des Clefs, aux horaires d’ouverture. <strong>Tout dépôt électronique qui ne passe pas par le Guichet unique n’est pas recevable.</strong></p>",
      '<h2>Votre mairie reste votre interlocuteur principal</h2>',
      "<p>La mairie vous accueille physiquement et par téléphone pour toutes vos questions d’urbanisme. Pour les demandes techniques, vous pouvez contacter directement le service urbanisme.</p>",
    ].join(''),
    contact: {
      phone: '04 50 02 95 01',
      email: 'urbanisme@lesclefs.fr',
      websiteUrl: GUICHET_URL,
      websiteLabel: 'Accéder au Guichet unique',
      note: 'Service urbanisme de la mairie des Clefs. Dépôt numérique : Guichet unique CCVT.',
    },
    usefulLinks: [
      {
        label: 'Accéder au Guichet unique',
        url: GUICHET_URL,
        description: 'Dépôt en ligne des demandes d’urbanisme (CU, DP, PC, PA, PD, DIA).',
        partner: 'CCVT',
      },
      {
        label: 'Explications sur la dématérialisation',
        url: CCVT_INFO_URL,
        description: 'Présentation complète du service et des pièces à fournir.',
        partner: 'CCVT',
      },
    ],
  },
  {
    slug: 'service-urbanisme',
    summary:
      'Le service urbanisme de la mairie des Clefs vous renseigne sur toutes vos demandes : permis de construire, déclaration préalable, certificat d’urbanisme, cadastre. Pour un dépôt en ligne, utilisez le Guichet unique de la CCVT.',
    contentHtml: [
      '<h2>Quand contacter le service urbanisme ?</h2>',
      '<p>Le service urbanisme vous accompagne pour :</p>',
      '<ul>',
      '<li>préparer un projet avant le dépôt d’un permis ou d’une déclaration ;</li>',
      '<li>obtenir un certificat d’urbanisme (CU) ;</li>',
      '<li>consulter le cadastre et les règles d’urbanisme applicables à une parcelle ;</li>',
      '<li>comprendre le <abbr title="Plan Local d’Urbanisme">PLU</abbr> en vigueur ;</li>',
      '<li>suivre un dossier en cours d’instruction.</li>',
      '</ul>',
      '<h2>Comment déposer un dossier ?</h2>',
      "<p>Depuis le 1ᵉʳ janvier 2022, les dépôts numériques se font sur le <strong>Guichet unique de la CCVT</strong>. Le dépôt papier reste possible à l’accueil de la mairie.</p>",
      `<p><a href="${GUICHET_URL}">Accéder au Guichet unique</a></p>`,
      "<p>Pour les modalités complètes, consultez la fiche <a href=\"/demarches/dematerialisation-urbanisme\">Dépôt en ligne d’une demande d’urbanisme</a>.</p>",
      '<h2>Permanences et rendez-vous</h2>',
      "<p>Les échanges se font par téléphone ou par courriel. Pour un rendez-vous physique avec le service urbanisme, merci de contacter la mairie au préalable.</p>",
    ].join(''),
    usefulLinks: [
      {
        label: 'Accéder au Guichet unique',
        url: GUICHET_URL,
        description: 'Dépôt en ligne des demandes d’urbanisme.',
        partner: 'CCVT',
      },
      {
        label: 'Informations sur la dématérialisation',
        url: CCVT_INFO_URL,
        description: 'Présentation complète du service.',
        partner: 'CCVT',
      },
      {
        label: 'Consulter le cadastre',
        url: 'https://www.cadastre.gouv.fr/scpc/accueil.do',
        description: 'Portail officiel du cadastre français.',
        partner: 'cadastre.gouv.fr',
      },
    ],
  },
]

function looksLegacy(doc: { summary?: string | null; title?: string | null }): boolean {
  const s = (doc.summary ?? '') + ' ' + (doc.title ?? '')
  return /dêpot|va être|sera déploy|prochaines semaines|A partir du 1\s+er\s+janvier 202[0-4]/i.test(s)
}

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
          title?: string | null
          summary?: string | null
          contact?: unknown
          usefulLinks?: Array<{ url?: string | null }> | null
        }
      | undefined
    if (!doc) {
      console.log(`  ! ${p.slug} : introuvable`)
      continue
    }

    const actions: string[] = []
    const updates: Record<string, unknown> = { _status: 'published' }

    if (looksLegacy(doc) || force) {
      if (p.newTitle) updates.title = p.newTitle
      updates.summary = p.summary
      updates.content = htmlToLexical(p.contentHtml)
      actions.push(force ? 'title/summary/content (forcé)' : 'title/summary/content')
    } else {
      actions.push('contenu conservé')
    }

    if (p.contact) {
      const existing = doc.contact as Record<string, unknown> | undefined
      const hasExisting = Boolean(
        existing?.phone || existing?.email || existing?.address || existing?.websiteUrl,
      )
      if (!hasExisting || force) {
        updates.contact = p.contact
        actions.push('contact')
      }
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
  console.error('[seed-urbanisme] ERREUR :', e)
  process.exit(1)
})
