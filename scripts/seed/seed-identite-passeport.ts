/**
 * Réécrit les fiches démarches « Passeport » et « Carte nationale d'identité »
 * avec un contenu plus direct :
 *   - Met en avant le fait que la démarche se fait à Thônes (pas aux Clefs).
 *   - Pousse le lien de prise de RDV Synbird Thônes en premier plan.
 *   - Remplace le tutoriel Synbird pas-à-pas hérité du legacy.
 *
 * Idempotent : on ne réécrit que si le `summary` est encore le tutoriel legacy,
 * sinon on laisse le rédacteur tranquille. Ajoute aussi le lien ANTS au
 * passeport s'il manque.
 */
import { htmlToLexical } from '../lib/htmlToLexical'
import { getScriptPayload } from '../lib/payloadScript'

type PatchInput = {
  slug: string
  title: string
  summary: string
  contentHtml: string
  ensureLinks: { label: string; url: string; description?: string; partner?: string }[]
}

const LEGACY_PREFIX = /^Aller sur le site\s*:/i

const PATCHES: PatchInput[] = [
  {
    slug: 'passeport',
    title: 'Passeport',
    summary:
      'La mairie des Clefs ne délivre pas de passeport. La démarche se fait à la mairie de Thônes, sur rendez-vous à prendre en ligne.',
    contentHtml: [
      '<h2>Où faire la démarche ?</h2>',
      "<p>La mairie des Clefs ne délivre pas de titres d'identité. Pour obtenir un passeport, vous devez vous rendre à la <strong>mairie de Thônes</strong>, qui est équipée du dispositif de recueil des empreintes biométriques.</p>",
      '<h2>Prendre rendez-vous</h2>',
      "<p>Les rendez-vous à Thônes se prennent exclusivement en ligne via le service Synbird :</p>",
      '<p><a href="https://app.synbird.com/74230-thones-carte-didentite-passeport-thones">Prendre rendez-vous passeport / CNI à Thônes</a></p>',
      "<p>Les créneaux sont souvent pris plusieurs semaines à l'avance. En cas de désistement, de nouveaux créneaux se libèrent régulièrement : n'hésitez pas à consulter le site plusieurs fois.</p>",
      '<h2>Avant le rendez-vous</h2>',
      "<p>Pour gagner du temps, faites votre <strong>pré-demande en ligne</strong> sur le site de l'ANTS (vous obtenez un numéro à présenter le jour du rendez-vous) :</p>",
      '<p><a href="https://ants.gouv.fr/mon-espace/creer-mon-compte">Pré-demande en ligne — ANTS</a></p>',
      "<p>Consultez la liste complète des pièces à fournir selon votre situation (majeur, mineur, première demande, renouvellement) sur service-public.fr :</p>",
      '<p><a href="https://www.service-public.fr/particuliers/vosdroits/N360">Toutes les informations officielles sur le passeport</a></p>',
      '<h2>Besoin d\'aide ?</h2>',
      "<p>L'accueil de la mairie des Clefs peut vous orienter et vous aider à préparer votre dossier avant votre rendez-vous à Thônes.</p>",
    ].join(''),
    ensureLinks: [
      {
        label: 'Prendre rendez-vous à Thônes',
        url: 'https://app.synbird.com/74230-thones-carte-didentite-passeport-thones',
        description: 'Prise de rendez-vous en ligne pour un passeport à la mairie de Thônes.',
        partner: 'Mairie de Thônes — Synbird',
      },
      {
        label: 'Pré-demande en ligne',
        url: 'https://ants.gouv.fr/mon-espace/creer-mon-compte',
        description: 'Créez votre pré-demande et obtenez un numéro à présenter le jour du rendez-vous.',
        partner: 'ANTS',
      },
      {
        label: 'Toutes les infos sur le passeport',
        url: 'https://www.service-public.fr/particuliers/vosdroits/N360',
        description: 'Liste des pièces à fournir, durée de validité, tarifs et procédures.',
        partner: 'service-public.fr',
      },
    ],
  },
  {
    slug: 'carte-nationale-identite',
    title: "Carte nationale d'identité",
    summary:
      "La mairie des Clefs ne délivre pas de carte nationale d'identité. La démarche se fait à la mairie de Thônes, sur rendez-vous à prendre en ligne.",
    contentHtml: [
      '<h2>Où faire la démarche ?</h2>',
      "<p>La mairie des Clefs ne délivre pas de titres d'identité. Pour obtenir ou renouveler votre carte nationale d'identité, vous devez vous rendre à la <strong>mairie de Thônes</strong>, équipée du dispositif biométrique.</p>",
      '<h2>Prendre rendez-vous</h2>',
      "<p>Les rendez-vous à Thônes se prennent exclusivement en ligne via Synbird :</p>",
      '<p><a href="https://app.synbird.com/74230-thones-carte-didentite-passeport-thones">Prendre rendez-vous CNI / passeport à Thônes</a></p>',
      "<p>Les créneaux partent vite. En cas de désistement, des créneaux se libèrent fréquemment : consultez le site plusieurs fois si besoin.</p>",
      '<h2>Avant le rendez-vous</h2>',
      "<p>Faites votre <strong>pré-demande en ligne</strong> sur le site de l'ANTS pour gagner du temps le jour du rendez-vous :</p>",
      '<p><a href="https://ants.gouv.fr/mon-espace/creer-mon-compte">Pré-demande en ligne — ANTS</a></p>',
      "<p>Pièces à fournir, durée de validité et informations officielles sur service-public.fr :</p>",
      '<p><a href="https://www.service-public.fr/particuliers/vosdroits/N358">Toutes les informations officielles sur la CNI</a></p>',
      '<h2>Besoin d\'aide ?</h2>',
      "<p>L'accueil de la mairie des Clefs peut vous orienter avant votre rendez-vous à Thônes.</p>",
    ].join(''),
    ensureLinks: [
      {
        label: 'Prendre rendez-vous à Thônes',
        url: 'https://app.synbird.com/74230-thones-carte-didentite-passeport-thones',
        description: "Prise de rendez-vous en ligne pour une carte d'identité à la mairie de Thônes.",
        partner: 'Mairie de Thônes — Synbird',
      },
      {
        label: 'Pré-demande en ligne',
        url: 'https://ants.gouv.fr/mon-espace/creer-mon-compte',
        description: 'Créez votre pré-demande et obtenez un numéro à présenter le jour du rendez-vous.',
        partner: 'ANTS',
      },
      {
        label: 'Toutes les infos sur la CNI',
        url: 'https://www.service-public.fr/particuliers/vosdroits/N358',
        description: 'Liste des pièces à fournir, durée de validité et procédures.',
        partner: 'service-public.fr',
      },
    ],
  },
]

function isLegacySummary(s: unknown): boolean {
  if (typeof s !== 'string') return true
  const t = s.trim()
  if (!t) return true
  return LEGACY_PREFIX.test(t)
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
          title: string
          summary?: string | null
          usefulLinks?: Array<{ url?: string | null; label?: string | null; description?: string | null; partner?: string | null }> | null
        }
      | undefined
    if (!doc) {
      console.log(`  ! ${p.slug} : introuvable`)
      continue
    }

    const updates: Record<string, unknown> = { _status: 'published' }
    const actions: string[] = []

    if (isLegacySummary(doc.summary) || force) {
      updates.summary = p.summary
      updates.content = htmlToLexical(p.contentHtml)
      actions.push(force ? 'summary + content (forcé)' : 'summary + content')
    } else {
      actions.push('summary conservé')
    }

    const existingLinks = Array.isArray(doc.usefulLinks) ? doc.usefulLinks : []
    const existingUrls = new Set(
      existingLinks.map((l) => (l?.url ?? '').trim()).filter(Boolean),
    )
    const toAdd = p.ensureLinks.filter((l) => !existingUrls.has(l.url))
    if (toAdd.length > 0) {
      updates.usefulLinks = [...existingLinks, ...toAdd]
      actions.push(`+${toAdd.length} lien(s) utile(s)`)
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
  console.error('[seed-identite-passeport] ERREUR :', e)
  process.exit(1)
})
