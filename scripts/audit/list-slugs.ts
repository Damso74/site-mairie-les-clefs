/**
 * Liste rapide des slugs pertinents côté CMS pour décider où attacher
 * les photos nouvellement importées.
 *
 * Sortie groupée par collection, pour qu'on puisse construire un
 * `attach-map.json` avec les bons slugs (et repérer s'il faut CRÉER
 * une page dédiée pour un sujet — ex. "pont-romain", "ecole", "en-images").
 */
import { getScriptPayload } from '../lib/payloadScript'

const KEYWORDS = [
  'ecole', 'école', 'school',
  'loisir', 'image', 'galerie',
  'pont', 'romain',
  'eglise', 'église', 'cloch', 'kiosque',
  'cimeti',
  'monument',
  'tennis', 'petanque', 'pétanque', 'barbecue', 'picnic', 'pic-nic',
  'aire', 'jeu', 'parc',
  'village', 'histoire', 'blason', 'neige', 'drone',
  'tournette', 'belchamp', 'montisbrand', 'bois', 'plan-bois',
  'pompier',
]

function matches(s: string | null | undefined): boolean {
  if (!s) return false
  const low = s.toLowerCase()
  return KEYWORDS.some((k) => low.includes(k))
}

async function main() {
  const payload = await getScriptPayload()

  const pages = await payload.find({
    collection: 'pages',
    limit: 500,
    depth: 0,
    overrideAccess: true,
  })
  const procedures = await payload.find({
    collection: 'procedures',
    limit: 500,
    depth: 0,
    overrideAccess: true,
  })

  const pagesFiltered = (pages.docs as unknown as {
    id: number
    slug: string
    title: string
    publicPath?: string | null
    _status?: string
  }[]).filter((p) => matches(p.slug) || matches(p.title) || matches(p.publicPath))

  console.log('=== PAGES (slug | publicPath | title | status) ===')
  pagesFiltered
    .sort((a, b) => (a.publicPath ?? '').localeCompare(b.publicPath ?? ''))
    .forEach((p) => {
      console.log(`  ${p.slug.padEnd(30)} ${String(p.publicPath ?? '').padEnd(35)} ${p.title}  [${p._status ?? '?'}]`)
    })

  console.log(`\n  → ${pagesFiltered.length} pages pertinentes / ${pages.totalDocs} total`)

  const procsFiltered = (procedures.docs as unknown as {
    id: number
    slug: string
    title: string
    _status?: string
  }[]).filter((p) => matches(p.slug) || matches(p.title))

  console.log('\n=== PROCEDURES (slug | title | status) ===')
  procsFiltered
    .sort((a, b) => a.slug.localeCompare(b.slug))
    .forEach((p) => {
      console.log(`  ${p.slug.padEnd(35)} ${p.title}  [${p._status ?? '?'}]`)
    })
  console.log(`\n  → ${procsFiltered.length} procedures pertinentes / ${procedures.totalDocs} total`)

  console.log('\n=== PAGES ALL — slug | publicPath ===')
  ;(pages.docs as unknown as { slug: string; publicPath?: string | null }[])
    .sort((a, b) => (a.publicPath ?? a.slug).localeCompare(b.publicPath ?? b.slug))
    .forEach((p) => {
      console.log(`  ${p.slug.padEnd(35)} ${p.publicPath ?? ''}`)
    })

  process.exit(0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
