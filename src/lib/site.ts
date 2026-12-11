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
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
    'http://localhost:3000',
  locale: 'fr_FR',
  themeColor: '#1d4673',
} as const

export function absoluteUrl(path = '/') {
  const p = path.startsWith('/') ? path : `/${path}`
  return `${SITE.url}${p}`
}
