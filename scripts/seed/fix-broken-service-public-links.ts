/**
 * Remplace les liens service-public.fr obsolètes (404) par leur équivalent officiel
 * sur le nouveau domaine service-public.gouv.fr.
 *
 * Migration effectuée :
 *   - N11189 (Scolarité à l'école primaire) → F1865 (Inscrire son enfant à l'école primaire)
 *   - F2450  (Assainissement non collectif) → F447  (Assainissement des eaux usées domestiques)
 *   - services-en-ligne-et-formulaires/ISE → R51788 (Vérifier votre inscription électorale)
 *
 * Idempotent, non destructif : ne touche qu'aux URLs explicitement listées ci-dessous
 * dans les `usefulLinks` des `procedures`. Les autres liens sont préservés tels quels.
 *
 * Usage : npm run fix:broken-sp-links
 */
import { getScriptPayload } from '../lib/payloadScript'

type Replacement = {
  oldUrl: string
  newUrl: string
  newLabel: string
  newDescription: string
  newPartner: string
}

const REPLACEMENTS: Replacement[] = [
  {
    oldUrl: 'https://www.service-public.fr/particuliers/vosdroits/N11189',
    newUrl: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F1865',
    newLabel: 'Inscrire son enfant à l’école primaire — service-public.gouv.fr',
    newDescription: 'Informations officielles : inscription, démarches, pièces à fournir.',
    newPartner: 'service-public.gouv.fr',
  },
  {
    oldUrl: 'https://www.service-public.fr/particuliers/vosdroits/F2450',
    newUrl: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F447',
    newLabel: 'Assainissement des eaux usées domestiques — service-public.gouv.fr',
    newDescription:
      'Obligations des particuliers : assainissement collectif et non collectif (ANC).',
    newPartner: 'service-public.gouv.fr',
  },
  {
    oldUrl:
      'https://www.service-public.fr/particuliers/vosdroits/services-en-ligne-et-formulaires/ISE',
    newUrl: 'https://www.service-public.gouv.fr/particuliers/vosdroits/R51788',
    newLabel: 'Vérifier sa situation électorale',
    newDescription: 'Contrôler son inscription et trouver son bureau de vote.',
    newPartner: 'service-public.gouv.fr',
  },
]

type UsefulLink = {
  id?: string | number | null
  label?: string | null
  url?: string | null
  description?: string | null
  partner?: string | null
}

function normalize(u: string | null | undefined): string {
  return (u ?? '').trim().replace(/\/+$/, '')
}

async function main() {
  const payload = await getScriptPayload()
  const res = await payload.find({
    collection: 'procedures',
    limit: 500,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })

  let touched = 0
  let linksReplaced = 0

  for (const doc of res.docs) {
    const d = doc as unknown as {
      id: number
      slug: string
      usefulLinks?: UsefulLink[] | null
    }
    const links = Array.isArray(d.usefulLinks) ? d.usefulLinks : []
    if (links.length === 0) continue

    let changed = false
    const next = links.map((link) => {
      const currentUrl = normalize(link.url)
      const match = REPLACEMENTS.find((r) => normalize(r.oldUrl) === currentUrl)
      if (!match) return link
      changed = true
      linksReplaced++
      return {
        ...link,
        label: match.newLabel,
        url: match.newUrl,
        description: match.newDescription,
        partner: match.newPartner,
      }
    })

    if (!changed) continue

    await payload.update({
      collection: 'procedures',
      id: d.id,
      data: {
        usefulLinks: next,
        _status: 'published',
      } as never,
      overrideAccess: true,
    })
    touched++
    console.log(`  ✓ ${d.slug} : liens obsolètes remplacés`)
  }

  console.log(
    `\n[fix-broken-service-public-links] ${touched} procédure(s) mise(s) à jour, ${linksReplaced} lien(s) corrigé(s).`,
  )
  process.exit(0)
}

main().catch((e) => {
  console.error('[fix-broken-service-public-links] ERREUR :', e)
  process.exit(1)
})
