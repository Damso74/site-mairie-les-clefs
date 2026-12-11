/**
 * Applique la structure complète de la navigation principale « Option 3 » :
 *
 *   Accueil · Le village ▾ · Mairie ▾ · Démarches ▾ · Vie locale ▾ ·
 *   Actualités · Agenda · Documents · Contact
 *
 * Sous-menus :
 *   Le village ▾  : Histoire, Blason, Pont romain, En images
 *   Mairie ▾      : Élus, Commissions, Agents, Conseils, Arrêtés, Urbanisme
 *   Démarches ▾   : Toutes, Démarches administratives, Enfance & scolarité, Urbanisme
 *   Vie locale ▾  : Associations, Loisirs, Liens & numéros utiles
 *
 * Ce script :
 *  - Lit la nav actuelle.
 *  - Fusionne intelligemment : si un top-level ciblé est déjà présent
 *    (par son `internalPath`), on le remplace par la version canonique ;
 *    sinon on l'ajoute.
 *  - Les éventuels items custom non gérés (ajoutés à la main en admin sur
 *    un autre chemin) sont **conservés** à la fin de la liste.
 *  - Re-calcule les `order` proprement.
 *
 * `--force` est accepté mais n'a pas d'effet différent : l'opération est
 * déjà idempotente par construction.
 *
 * Utilisation : npm run seed:header-full
 */
import { getScriptPayload } from '../lib/payloadScript'

type NavLink = {
  label: string
  linkType: 'internal' | 'external'
  internalPath?: string | null
  href?: string | null
}

type NavItem = NavLink & {
  order?: number | null
  children?: NavLink[] | null
}

const CANONICAL_ITEMS: NavItem[] = [
  { label: 'Accueil', linkType: 'internal', internalPath: '/' },
  {
    label: 'Le village',
    linkType: 'internal',
    internalPath: '/village',
    children: [
      { label: 'Histoire des Clefs', linkType: 'internal', internalPath: '/village/histoire' },
      { label: 'Le blason', linkType: 'internal', internalPath: '/village/blason' },
      { label: 'Le pont romain', linkType: 'internal', internalPath: '/village/pont-romain' },
      { label: 'Les Clefs en images', linkType: 'internal', internalPath: '/village/en-images' },
    ],
  },
  {
    label: 'Mairie',
    linkType: 'internal',
    internalPath: '/mairie',
    children: [
      { label: 'Élus', linkType: 'internal', internalPath: '/mairie/elus' },
      { label: 'Commissions', linkType: 'internal', internalPath: '/mairie/commissions' },
      { label: 'Agents municipaux', linkType: 'internal', internalPath: '/mairie/agents' },
      {
        label: 'Conseils municipaux',
        linkType: 'internal',
        internalPath: '/mairie/conseils-municipaux',
      },
      { label: 'Arrêtés du maire', linkType: 'internal', internalPath: '/mairie/arretes' },
      { label: 'Urbanisme', linkType: 'internal', internalPath: '/mairie/urbanisme' },
    ],
  },
  {
    label: 'Démarches',
    linkType: 'internal',
    internalPath: '/demarches',
    children: [
      { label: 'Toutes les démarches', linkType: 'internal', internalPath: '/demarches' },
      {
        label: 'Démarches administratives',
        linkType: 'internal',
        internalPath: '/p/demarches-administratives',
      },
      {
        label: 'Enfance & scolarité',
        linkType: 'internal',
        internalPath: '/demarches/enfance-scolarite',
      },
      { label: 'Urbanisme', linkType: 'internal', internalPath: '/mairie/urbanisme' },
    ],
  },
  {
    label: 'Vie locale',
    linkType: 'internal',
    internalPath: '/associations',
    children: [
      { label: 'Associations', linkType: 'internal', internalPath: '/associations' },
      { label: 'Loisirs', linkType: 'internal', internalPath: '/p/loisirs' },
      {
        label: 'Liens & numéros utiles',
        linkType: 'internal',
        internalPath: '/p/liens-numeros-utiles',
      },
    ],
  },
  {
    label: 'Actualités',
    linkType: 'internal',
    internalPath: '/actualites',
    children: [
      { label: 'Toutes les actualités', linkType: 'internal', internalPath: '/actualites' },
      { label: 'Agenda', linkType: 'internal', internalPath: '/agenda' },
    ],
  },
  { label: 'Documents', linkType: 'internal', internalPath: '/documents' },
  { label: 'Contact', linkType: 'internal', internalPath: '/contact' },
]

/** Clé de déduplication : pour un item interne, le chemin ; pour un externe, l'URL. */
function keyOf(it: NavLink): string {
  return it.linkType === 'external' ? `ext:${it.href ?? ''}` : `int:${it.internalPath ?? ''}`
}

/**
 * Chemins historiquement top-level dont on ne veut PLUS qu'ils subsistent
 * à part au bout de la nav : ils ont été absorbés dans un sous-menu canonique
 * (par exemple `/agenda` est devenu enfant de « Actualités »).
 * Sans cette liste, le seed les conserverait comme « items custom » en fin
 * de liste, ce qui réintroduirait visuellement les onglets qu'on vient de
 * supprimer.
 */
const ABSORBED_PATHS = new Set<string>([
  'int:/agenda',
])

async function main() {
  const payload = await getScriptPayload()

  const current = (await payload.findGlobal({
    slug: 'header-navigation',
    overrideAccess: true,
  })) as { items?: NavItem[] | null }

  const existing = [...(current.items ?? [])]

  // On conserve les items custom dont le chemin ne correspond à aucun canonique
  // ET qui n'ont pas été absorbés par un sous-menu canonique (ex. /agenda).
  const canonicalKeys = new Set(CANONICAL_ITEMS.map(keyOf))
  const custom = existing.filter((it) => {
    const k = keyOf(it)
    return !canonicalKeys.has(k) && !ABSORBED_PATHS.has(k)
  })

  const next = [...CANONICAL_ITEMS, ...custom].map((it, i) => ({
    ...it,
    order: i,
  }))

  await payload.updateGlobal({
    slug: 'header-navigation',
    data: { items: next as never },
    overrideAccess: true,
  })

  console.log('✓ header-navigation : structure « Option 3 » appliquée.')
  console.log('  Ordre final :')
  next.forEach((it) => {
    const href = it.linkType === 'external' ? it.href : it.internalPath
    const kids = it.children?.length ?? 0
    console.log(
      `    ${String(it.order).padStart(2)}. ${it.label.padEnd(14)} → ${href ?? '?'}${kids ? `  (${kids} sous-entrées)` : ''}`,
    )
    ;(it.children ?? []).forEach((c) => {
      const ch = c.linkType === 'external' ? c.href : c.internalPath
      console.log(`        └ ${c.label.padEnd(30)} → ${ch ?? '?'}`)
    })
  })
  if (custom.length) {
    console.log(`  (${custom.length} item(s) custom conservé(s) en fin de liste)`)
  }

  process.exit(0)
}

main().catch((e) => {
  console.error('[seed-header-full] ERREUR :', e)
  process.exit(1)
})
