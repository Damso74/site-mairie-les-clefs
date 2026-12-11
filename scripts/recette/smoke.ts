/**
 * Smoke-test de recette.
 *
 * Vérifie automatiquement les points de Sprint 4 (redirects + metadata)
 * et le statut HTTP des pages clés.
 *
 * Usage :
 *   # serveur dev (par défaut)
 *   npm run recette:smoke
 *   # serveur prod build & démarré
 *   npm run recette:smoke -- --base=http://localhost:3000
 *
 * Ne modifie RIEN. Lecture HTTP seule.
 */
import { setTimeout as sleep } from 'node:timers/promises'

type Check = {
  id: string
  section: string
  label: string
  method?: 'GET' | 'HEAD'
  path: string
  expect:
    | { status: number; location?: string | RegExp }
    | { status: number; contentType?: RegExp }
    | { contains: RegExp; status?: number }
}

const BASE =
  process.argv.find((a) => a.startsWith('--base='))?.slice(7) ??
  process.env.RECETTE_BASE_URL ??
  'http://localhost:3000'

const CHECKS: Check[] = [
  // --- Pages clés (200)
  { id: 'P.1', section: 'Pages', label: 'Home /', path: '/', expect: { status: 200 } },
  { id: 'P.2', section: 'Pages', label: 'Contact /contact', path: '/contact', expect: { status: 200 } },
  { id: 'P.3', section: 'Pages', label: 'Démarches /demarches', path: '/demarches', expect: { status: 200 } },
  { id: 'P.4', section: 'Pages', label: 'Documents /documents', path: '/documents', expect: { status: 200 } },
  { id: 'P.5', section: 'Pages', label: 'Actualités /actualites', path: '/actualites', expect: { status: 200 } },
  { id: 'P.6', section: 'Pages', label: 'Agenda /agenda', path: '/agenda', expect: { status: 200 } },
  { id: 'P.7', section: 'Pages', label: 'Élus /mairie/elus', path: '/mairie/elus', expect: { status: 200 } },
  { id: 'P.8', section: 'Pages', label: 'Agents /mairie/agents', path: '/mairie/agents', expect: { status: 200 } },
  { id: 'P.9', section: 'Pages', label: 'Commissions /mairie/commissions', path: '/mairie/commissions', expect: { status: 200 } },
  { id: 'P.10', section: 'Pages', label: 'Associations /associations', path: '/associations', expect: { status: 200 } },
  { id: 'P.11', section: 'Pages', label: 'Conseils /mairie/conseils-municipaux', path: '/mairie/conseils-municipaux', expect: { status: 200 } },
  { id: 'P.12', section: 'Pages', label: 'Arrêtés /mairie/arretes', path: '/mairie/arretes', expect: { status: 200 } },
  { id: 'P.13', section: 'Pages', label: 'Urbanisme /mairie/urbanisme', path: '/mairie/urbanisme', expect: { status: 200 } },

  // --- Filtres documents
  { id: 'F.1', section: 'Filtres', label: 'Filtre urbanisme', path: '/documents?type=urbanisme', expect: { status: 200 } },
  { id: 'F.2', section: 'Filtres', label: 'Filtre arrete_maire', path: '/documents?type=arrete_maire', expect: { status: 200 } },
  { id: 'F.3', section: 'Filtres', label: 'Filtre conseil_municipal', path: '/documents?type=conseil_municipal', expect: { status: 200 } },

  // --- Redirects runtime (Sprint 4.6)
  { id: 'R.1', section: 'Redirects', label: '/page/accueil → /', method: 'HEAD', path: '/page/accueil', expect: { status: 308, location: /\/$/ } },
  { id: 'R.2', section: 'Redirects', label: '/page/histoire → /village/histoire', method: 'HEAD', path: '/page/histoire', expect: { status: 308, location: /\/village\/histoire$/ } },
  { id: 'R.3', section: 'Redirects', label: '/page/urbanisme-2026 → /documents', method: 'HEAD', path: '/page/urbanisme-2026', expect: { status: 308, location: /\/documents$/ } },
  { id: 'R.4', section: 'Redirects', label: '/page/agents-municipaux → /mairie/agents', method: 'HEAD', path: '/page/agents-municipaux', expect: { status: 308, location: /\/mairie\/agents$/ } },
  { id: 'R.5', section: 'Redirects', label: '/page/arretes-maire → /documents', method: 'HEAD', path: '/page/arretes-maire', expect: { status: 308, location: /\/documents$/ } },
  { id: 'R.6', section: 'Redirects', label: '/page/subventions → /p/subventions', method: 'HEAD', path: '/page/subventions', expect: { status: 308, location: /\/p\/subventions$/ } },
  { id: 'R.7', section: 'Redirects', label: '/page/demarches-administratives → /p/...', method: 'HEAD', path: '/page/demarches-administratives', expect: { status: 308, location: /\/p\/demarches-administratives$/ } },

  // --- Metadata (Sprint 4.9)
  { id: 'M.1', section: 'Metadata', label: '/robots.txt', path: '/robots.txt', expect: { status: 200, contentType: /text\/plain/ } },
  { id: 'M.2', section: 'Metadata', label: '/icon', path: '/icon', expect: { status: 200, contentType: /image\// } },
  { id: 'M.3', section: 'Metadata', label: '/apple-icon', path: '/apple-icon', expect: { status: 200, contentType: /image\// } },
  { id: 'M.4', section: 'Metadata', label: '/opengraph-image', path: '/opengraph-image', expect: { status: 200, contentType: /image\// } },
  { id: 'M.5', section: 'Metadata', label: '/manifest.webmanifest', path: '/manifest.webmanifest', expect: { status: 200, contentType: /manifest|json/ } },
  { id: 'M.6', section: 'Metadata', label: '/sitemap.xml', path: '/sitemap.xml', expect: { status: 200, contentType: /xml/, contains: /<urlset/ } },

  // --- Contenu HTML home
  {
    id: 'H.1',
    section: 'HTML',
    label: '<title> home contient "Mairie des Clefs"',
    path: '/',
    expect: { contains: /<title>[^<]*Mairie des Clefs[^<]*<\/title>/i, status: 200 },
  },
  {
    id: 'H.2',
    section: 'HTML',
    label: 'meta og:title présent',
    path: '/',
    expect: { contains: /<meta[^>]+property=["']og:title["'][^>]+>/i, status: 200 },
  },
  {
    id: 'H.3',
    section: 'HTML',
    label: 'meta og:description présent',
    path: '/',
    expect: { contains: /<meta[^>]+property=["']og:description["'][^>]+>/i, status: 200 },
  },
]

type Result = {
  id: string
  section: string
  label: string
  ok: boolean
  status?: number
  detail?: string
}

async function run(): Promise<Result[]> {
  const results: Result[] = []
  for (const c of CHECKS) {
    const url = BASE.replace(/\/$/, '') + c.path
    const method = c.method ?? 'GET'
    try {
      const res = await fetch(url, { method, redirect: 'manual' })
      let body = ''
      const expect = c.expect

      // Contenu requis -> on charge le body
      if ('contains' in expect) {
        body = await res.text()
      } else if (method === 'GET') {
        // consommation pour éviter de garder une socket ouverte
        await res.text().catch(() => {})
      }

      // Vérif status si exigé
      if ('status' in expect && expect.status !== undefined) {
        if (res.status !== expect.status) {
          results.push({
            id: c.id,
            section: c.section,
            label: c.label,
            ok: false,
            status: res.status,
            detail: `status attendu ${expect.status} reçu ${res.status}`,
          })
          continue
        }
      }

      // Vérif location (redirect)
      if ('location' in expect && expect.location) {
        const loc = res.headers.get('location') ?? ''
        const matcher = expect.location
        const ok =
          typeof matcher === 'string'
            ? loc === matcher || loc.endsWith(matcher)
            : matcher.test(loc)
        if (!ok) {
          results.push({
            id: c.id,
            section: c.section,
            label: c.label,
            ok: false,
            status: res.status,
            detail: `location inattendue : "${loc}"`,
          })
          continue
        }
      }

      // Vérif content-type
      if ('contentType' in expect && expect.contentType) {
        const ct = res.headers.get('content-type') ?? ''
        if (!expect.contentType.test(ct)) {
          results.push({
            id: c.id,
            section: c.section,
            label: c.label,
            ok: false,
            status: res.status,
            detail: `content-type inattendu : "${ct}"`,
          })
          continue
        }
      }

      // Vérif contenu HTML
      if ('contains' in expect) {
        if (!expect.contains.test(body)) {
          results.push({
            id: c.id,
            section: c.section,
            label: c.label,
            ok: false,
            status: res.status,
            detail: `motif ${expect.contains} absent du body`,
          })
          continue
        }
      }

      results.push({
        id: c.id,
        section: c.section,
        label: c.label,
        ok: true,
        status: res.status,
      })
    } catch (e) {
      results.push({
        id: c.id,
        section: c.section,
        label: c.label,
        ok: false,
        detail: e instanceof Error ? e.message : String(e),
      })
    }
    // micro-pause pour ne pas faire trembler le dev server Turbopack
    await sleep(50)
  }
  return results
}

function printReport(results: Result[]) {
  const total = results.length
  const ok = results.filter((r) => r.ok).length
  const ko = total - ok

  const bySection = new Map<string, Result[]>()
  for (const r of results) {
    const list = bySection.get(r.section) ?? []
    list.push(r)
    bySection.set(r.section, list)
  }

  console.log('\n====================================================')
  console.log(`🧪  RECETTE SMOKE — base : ${BASE}`)
  console.log('====================================================\n')

  for (const [section, rows] of bySection) {
    console.log(`── ${section} ──`)
    for (const r of rows) {
      const mark = r.ok ? '✅' : '❌'
      const code = r.status ? ` [${r.status}]` : ''
      console.log(`  ${mark} ${r.id.padEnd(4)} ${r.label}${code}`)
      if (!r.ok && r.detail) {
        console.log(`      ↳ ${r.detail}`)
      }
    }
    console.log('')
  }

  const pct = Math.round((ok / total) * 100)
  console.log('────────────────────────────────────────────────────')
  console.log(`  Résultat : ${ok}/${total} checks OK (${pct} %)`)
  console.log(`  Échecs   : ${ko}`)
  console.log('────────────────────────────────────────────────────\n')

  if (ko > 0) {
    console.log('Astuce : si les redirects échouent, relance')
    console.log('        `npm run redirects:export` puis redémarre le serveur.')
    console.log('Si les pages renvoient 500, vérifie que la DB est joignable.\n')
  } else {
    console.log('🎉  Toutes les vérifications automatiques sont vertes.')
    console.log('    Passe à la recette visuelle (docs/recette/grille-recette.md).\n')
  }
}

async function main() {
  // Test rapide de joignabilité : on GET la racine (HEAD pas toujours géré par Next dev).
  try {
    const res = await fetch(BASE, { method: 'GET', redirect: 'manual' })
    await res.text().catch(() => {})
  } catch (e) {
    console.error(`❌  Impossible de joindre ${BASE}.`)
    console.error('    Démarre le serveur avant : `npm run dev` ou `npm run start`.')
    console.error(`    Détail : ${e instanceof Error ? e.message : e}`)
    process.exit(2)
  }

  const results = await run()
  printReport(results)

  const failed = results.filter((r) => !r.ok).length
  process.exit(failed === 0 ? 0 : 1)
}

main().catch((e) => {
  console.error('[recette:smoke] Erreur imprévue :', e)
  process.exit(2)
})
