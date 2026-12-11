/**
 * Slug page (collection `pages`) → chemin public Next (phase 3).
 */
export const PAGE_SLUG_TO_PUBLIC_PATH: Record<string, `/${string}`> = {
  histoire: '/village/histoire',
  'blason-des-clefs': '/village/blason',
  'en-images': '/village/en-images',
  'horaires-contact': '/contact',
}

export function publicPathForPageSlug(slug: string): `/${string}` {
  return PAGE_SLUG_TO_PUBLIC_PATH[slug] ?? `/p/${slug}`
}
