import { NextResponse, type NextRequest } from 'next/server'

import { REDIRECT_MAP } from '@/lib/redirects.generated'

/**
 * Middleware de redirections legacy.
 *
 * - Lit une snapshot statique (pas de DB au runtime → sûr, rapide, Edge-compatible).
 * - Ne traite que les chemins présents dans la table — aucun impact sur les autres.
 * - Protections :
 *   - ignore les routes système / API / admin / fichiers statiques (matcher + garde).
 *   - ne redirige jamais la racine (`/`).
 *   - ignore les cibles identiques à la source (anti-boucle, déjà filtré à l'export).
 */

const SKIP_PREFIXES = ['/admin', '/api', '/_next', '/media', '/icon', '/apple-icon']

function shouldSkip(pathname: string): boolean {
  if (pathname === '/') return true
  for (const p of SKIP_PREFIXES) {
    if (pathname === p || pathname.startsWith(p + '/')) return true
  }
  // Fichier avec extension ? (ex: /favicon.ico, /sitemap.xml) — on laisse passer
  if (/\.[a-z0-9]{2,5}$/i.test(pathname)) return true
  return false
}

function normalize(pathname: string): string {
  let p = pathname
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1)
  return p
}

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl
  if (shouldSkip(pathname)) return NextResponse.next()

  const entry = REDIRECT_MAP.get(normalize(pathname))
  if (!entry) return NextResponse.next()
  if (entry.to === pathname || entry.to === normalize(pathname)) {
    return NextResponse.next()
  }

  const target = entry.to.startsWith('http')
    ? entry.to
    : new URL(entry.to + search, req.url)

  return NextResponse.redirect(target, entry.permanent ? 308 : 307)
}

/**
 * Matcher : exclut les fichiers statiques et l'admin Payload.
 * Note : le middleware est quand même court-circuité plus finement par `shouldSkip`.
 */
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|_next/data|admin|api|media|favicon.ico|robots.txt|sitemap.xml|manifest.webmanifest|icon|apple-icon|opengraph-image).*)',
  ],
}
