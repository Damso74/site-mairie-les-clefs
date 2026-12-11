import type { Metadata } from 'next'

import { getMediaUrl } from './media'

/**
 * Shape du champ `meta` ajouté par `@payloadcms/plugin-seo` sur toutes les
 * collections SEO-enabled et sur le global `home-page`. Tous les sous-champs
 * sont optionnels — l'éditeur peut saisir ou laisser vide.
 */
type PluginSeoMeta = {
  title?: string | null
  description?: string | null
  image?: unknown
}

type DocWithSeo = {
  meta?: PluginSeoMeta | null
}

type BuildOptions = {
  /** Document Payload qui porte (éventuellement) un champ `meta`. */
  doc: DocWithSeo | null | undefined
  /** Titre de fallback si l'éditeur n'a pas rempli `meta.title`. */
  fallbackTitle: string
  /** Description de fallback si l'éditeur n'a pas rempli `meta.description`. */
  fallbackDescription?: string | null
  /** Image de fallback (ex. hero de l'article) si `meta.image` est vide. */
  fallbackImage?: unknown
  /** Chemin canonique relatif (ex. `/actualites/mon-article`). */
  canonicalPath?: string
  /** Type OpenGraph ; par défaut `article`. Utiliser `website` pour les hubs. */
  openGraphType?: 'article' | 'website'
  /** Date ISO de publication (utile pour `og:article:published_time`). */
  publishedAt?: string | null
}

/**
 * Construit les metadata Next.js en privilégiant les valeurs saisies dans
 * l'onglet SEO par l'éditeur, avec fallback sur les valeurs passées par la
 * page. C'est la seule fonction à appeler depuis `generateMetadata()`.
 */
export function buildSeoMetadata({
  doc,
  fallbackTitle,
  fallbackDescription,
  fallbackImage,
  canonicalPath,
  openGraphType = 'article',
  publishedAt,
}: BuildOptions): Metadata {
  const meta = doc?.meta ?? null

  const title = (meta?.title && meta.title.trim()) || fallbackTitle
  const description =
    (meta?.description && meta.description.trim()) || fallbackDescription || undefined

  // L'image du plugin SEO arrive populée (depth >= 1) ; on retombe sur l'image
  // de la page (hero, photo) si rien n'a été choisi côté SEO.
  const imageUrl = getMediaUrl(meta?.image) ?? getMediaUrl(fallbackImage)

  return {
    title,
    description,
    alternates: canonicalPath ? { canonical: canonicalPath } : undefined,
    openGraph: {
      title,
      description,
      type: openGraphType,
      ...(imageUrl ? { images: [imageUrl] } : {}),
      ...(publishedAt ? { publishedTime: publishedAt } : {}),
    },
    twitter: {
      card: imageUrl ? 'summary_large_image' : 'summary',
      title,
      description,
      ...(imageUrl ? { images: [imageUrl] } : {}),
    },
  }
}
