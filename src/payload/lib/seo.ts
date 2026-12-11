import { seoPlugin } from '@payloadcms/plugin-seo'
import type { GenerateDescription, GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'

import { publicUrl } from './publicUrl'

/**
 * Suffixe commun au titre SEO quand l'éditeur n'a pas saisi son propre titre.
 * Formule « Sujet — Mairie des Clefs » pour un affichage clair dans Google.
 */
const SITE_SUFFIX = 'Mairie des Clefs'
const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, '') || 'http://localhost:3000'

type DocWithTitle = { title?: string | null; name?: string | null }

function pickDocTitle(doc: unknown): string | null {
  if (!doc || typeof doc !== 'object') return null
  const typed = doc as DocWithTitle
  if (typed.title && typed.title.trim() !== '') return typed.title.trim()
  if (typed.name && typed.name.trim() !== '') return typed.name.trim()
  return null
}

/**
 * Titre SEO par défaut : « {titre du doc} — Mairie des Clefs ».
 * L'éditeur peut toujours override manuellement dans l'onglet SEO.
 */
export const generateSeoTitle: GenerateTitle = ({ doc }) => {
  const title = pickDocTitle(doc)
  return title ? `${title} — ${SITE_SUFFIX}` : SITE_SUFFIX
}

type DocWithSummary = {
  summary?: string | null
  excerpt?: string | null
  description?: string | null
  subheading?: string | null
}

/**
 * Description SEO par défaut : on prend le premier champ texte disponible
 * (`summary`, `excerpt`, `description`, `subheading`) et on coupe à 155
 * caractères — la limite pratique pour que Google n'élide pas la phrase.
 */
export const generateSeoDescription: GenerateDescription = ({ doc }) => {
  if (!doc || typeof doc !== 'object') return ''
  const typed = doc as DocWithSummary
  const raw = typed.summary || typed.excerpt || typed.description || typed.subheading || ''
  const clean = String(raw).replace(/\s+/g, ' ').trim()
  return clean.length > 155 ? `${clean.slice(0, 152)}…` : clean
}

/**
 * URL absolue du document : sert d'aperçu du lien dans l'onglet SEO.
 * On réutilise le mapping centralisé dans `publicUrl` pour ne pas dupliquer.
 */
export const generateSeoURL: GenerateURL = ({ doc, collectionSlug, globalSlug }) => {
  const slugToPath: Record<string, (d: { slug?: string | null }) => string | null> = {
    news: publicUrl.news,
    events: publicUrl.event,
    procedures: publicUrl.procedure,
    documents: (d) => (d.slug ? `/documents/${d.slug}` : null),
    associations: publicUrl.association,
    'elected-officials': publicUrl.elected,
    'municipal-staff': publicUrl.staff,
    commissions: publicUrl.commission,
  }

  if (collectionSlug === 'pages') {
    const path = publicUrl.page(doc as { slug?: string | null; publicPath?: string | null })
    return path ? `${BASE_URL}${path}` : BASE_URL
  }

  if (collectionSlug && slugToPath[collectionSlug]) {
    const path = slugToPath[collectionSlug](doc as { slug?: string | null })
    return path ? `${BASE_URL}${path}` : BASE_URL
  }

  if (globalSlug === 'home-page') return BASE_URL

  return BASE_URL
}

/**
 * Plugin SEO configuré pour toutes les collections partageables sur les
 * réseaux sociaux. Ajoute un onglet « SEO » (grâce à `tabbedUI`) avec :
 *  - titre Google (+ compteur de caractères),
 *  - description Google (+ compteur),
 *  - image Open Graph (partage Facebook / WhatsApp / Twitter),
 *  - aperçu du résultat de recherche en direct.
 *
 * Les champs restent optionnels : les trois helpers ci-dessus (title,
 * description, URL) fournissent un fallback automatique cohérent.
 */
export const mairieSeoPlugin = seoPlugin({
  collections: [
    'pages',
    'news',
    'events',
    'procedures',
    'documents',
    'associations',
    'elected-officials',
    'municipal-staff',
    'commissions',
  ],
  globals: ['home-page'],
  uploadsCollection: 'media',
  tabbedUI: true,
  generateTitle: generateSeoTitle,
  generateDescription: generateSeoDescription,
  generateURL: generateSeoURL,
})
