/**
 * Constantes publiques du site (titre, description, URL, couleur de marque).
 * Valeurs d'affichage pour SEO / OG. Les contenus éditables restent dans `site-settings`.
 */
export const SITE = {
  name: 'Mairie des Clefs',
  shortName: 'Les Clefs',
  description:
    'Site officiel de la commune des Clefs — informations, démarches, actualités, conseils municipaux, urbanisme.',
  url:
    // trim : une valeur saisie avec un retour à la ligne final cassait le
    // sitemap et robots.txt (URL coupée en deux).
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, '') ||
    'http://localhost:3000',
  locale: 'fr_FR',
  themeColor: '#1d4673',
} as const

/**
 * Indexation autorisée seulement sur le domaine définitif. Tant que le site
 * tourne sur localhost ou une URL *.vercel.app (pré-production), il ne doit
 * pas concurrencer le site officiel dans les moteurs : robots.txt bloque tout
 * et les pages portent noindex. Bascule automatique quand
 * NEXT_PUBLIC_SITE_URL pointe vers le vrai domaine.
 */
export const SITE_INDEXABLE = (() => {
  try {
    const host = new URL(SITE.url).hostname
    return !(host === 'localhost' || host === '127.0.0.1' || host.endsWith('.vercel.app'))
  } catch {
    return false
  }
})()

export function absoluteUrl(path = '/') {
  const p = path.startsWith('/') ? path : `/${path}`
  return `${SITE.url}${p}`
}
