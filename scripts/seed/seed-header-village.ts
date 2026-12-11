/**
 * Ajoute l'onglet « Le village » dans la navigation principale (global
 * `header-navigation`), avec ses 3 sous-entrées :
 *   - Histoire des Clefs   → /village/histoire
 *   - Le blason            → /village/blason
 *   - Les Clefs en images  → /village/en-images
 *
 * Idempotent et non destructif :
 *  - si une entrée pointe déjà vers /village (top-level), on n'ajoute rien
 *    et on ne touche pas aux sous-entrées existantes.
 *  - sinon, on insère « Le village » juste après « Accueil » et on
 *    recalcule les `order` pour garder la liste propre.
 *  - les autres onglets (Mairie, Démarches, etc.) et leurs enfants sont
 *    préservés tels quels.
 *
 * Utilisation :
 *   npm run seed:header-village
 *   npm run seed:header-village -- --force   # force la réinsertion même si
 *                                            # l'onglet existe déjà
 */
import { getScriptPayload } from '../lib/payloadScript'

type NavChild = {
  label: string
  linkType: 'internal' | 'external'
  internalPath?: string | null
  href?: string | null
}

type NavItem = NavChild & {
  order?: number | null
  children?: NavChild[] | null
}

const VILLAGE_ITEM: NavItem = {
  label: 'Le village',
  linkType: 'internal',
  internalPath: '/village',
  children: [
    {
      label: 'Histoire des Clefs',
      linkType: 'internal',
      internalPath: '/village/histoire',
    },
    {
      label: 'Le blason',
      linkType: 'internal',
      internalPath: '/village/blason',
    },
    {
      label: 'Les Clefs en images',
      linkType: 'internal',
      internalPath: '/village/en-images',
    },
  ],
}

function hasVillage(items: NavItem[]): boolean {
  return items.some(
    (it) => it.linkType === 'internal' && it.internalPath === '/village',
  )
}

async function main() {
  const force = process.argv.includes('--force')
  const payload = await getScriptPayload()

  const current = (await payload.findGlobal({
    slug: 'header-navigation',
    overrideAccess: true,
  })) as { items?: NavItem[] | null }

  const existing = [...(current.items ?? [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0),
  )

  if (hasVillage(existing) && !force) {
    console.log('✓ header-navigation : onglet « Le village » déjà présent — aucune modification.')
    process.exit(0)
    return
  }

  // Si --force et l'onglet existe, on le retire pour le ré-insérer proprement.
  const filtered = existing.filter(
    (it) => !(it.linkType === 'internal' && it.internalPath === '/village'),
  )

  // Insertion juste après « Accueil » (ou en tête si Accueil absent).
  const accueilIdx = filtered.findIndex(
    (it) => it.linkType === 'internal' && it.internalPath === '/',
  )
  const insertAt = accueilIdx >= 0 ? accueilIdx + 1 : 0

  const next = [
    ...filtered.slice(0, insertAt),
    VILLAGE_ITEM,
    ...filtered.slice(insertAt),
  ].map((it, i) => ({ ...it, order: i }))

  await payload.updateGlobal({
    slug: 'header-navigation',
    data: { items: next as never },
    overrideAccess: true,
  })

  const action = force && hasVillage(existing) ? 'ré-inséré (forcé)' : 'ajouté'
  console.log(`✓ header-navigation : onglet « Le village » ${action}.`)
  console.log('  Ordre final :')
  next.forEach((it) => {
    const href = it.linkType === 'external' ? it.href : it.internalPath
    console.log(`    ${String(it.order).padStart(2)}. ${it.label}  →  ${href ?? '?'}`)
  })
  process.exit(0)
}

main().catch((e) => {
  console.error('[seed-header-village] ERREUR :', e)
  process.exit(1)
})
