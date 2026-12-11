/**
 * Construit les URLs publiques à partir des docs Payload. Utilisé par
 * `admin.preview` (bouton « Voir sur le site ») et `admin.livePreview` (iframe).
 *
 * On privilégie des chemins relatifs (`/…`) : Payload fera la concaténation avec
 * `serverURL` pour la preview live et le bouton d'aperçu.
 */

type WithSlug = { slug?: string | null }
type Page = WithSlug & { publicPath?: string | null; pageType?: string | null }

function ensureSlash(path: string): string {
  return path.startsWith('/') ? path : `/${path}`
}

export const publicUrl = {
  news: (doc: WithSlug) => (doc.slug ? `/actualites/${doc.slug}` : null),
  event: (doc: WithSlug) => (doc.slug ? `/agenda/${doc.slug}` : null),
  procedure: (doc: WithSlug) => (doc.slug ? `/demarches/${doc.slug}` : null),
  association: (doc: WithSlug) => (doc.slug ? `/associations/${doc.slug}` : null),
  elected: (doc: WithSlug) => (doc.slug ? `/mairie/elus/${doc.slug}` : null),
  staff: (doc: WithSlug) => (doc.slug ? `/mairie/agents/${doc.slug}` : null),
  commission: (doc: WithSlug) => (doc.slug ? `/mairie/commissions/${doc.slug}` : null),
  // Pages : si un `publicPath` est saisi, on l'utilise ; sinon fallback `/p/[slug]`.
  page: (doc: Page) => {
    if (doc.publicPath && doc.publicPath.trim() !== '') return ensureSlash(doc.publicPath.trim())
    if (doc.slug) return `/p/${doc.slug}`
    return null
  },
}
