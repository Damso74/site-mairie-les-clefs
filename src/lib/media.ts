/**
 * URL utilisable côté client pour un média Payload (populate depth ≥ 1).
 *
 * Règles :
 *  - URL relative (`/api/media/...`) : on la retourne telle quelle.
 *  - URL absolue dont le host correspond au site (`NEXT_PUBLIC_SITE_URL`) ou
 *    à `localhost` : on la transforme en chemin relatif pour éviter une
 *    config `next/image` host-par-host (utile en dev quand Payload émet
 *    `http://localhost:3000/api/media/...`).
 *  - URL absolue vers un storage externe (Vercel Blob, S3, CloudFront…) :
 *    on la garde telle quelle. Le host doit alors être whitelisté dans
 *    `next.config.ts` → `images.remotePatterns`.
 */
function getSelfHosts(): Set<string> {
  const hosts = new Set<string>(['localhost', '127.0.0.1'])
  const site = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (site) {
    try {
      hosts.add(new URL(site).host)
    } catch {
      // ignore : si la variable est mal formée, on reste sur localhost
    }
  }
  return hosts
}

export function getMediaUrl(media: unknown): string | null {
  if (!media || typeof media !== 'object') return null
  const m = media as { url?: string }
  const raw = typeof m.url === 'string' ? m.url.trim() : ''
  if (!raw) return null
  if (raw.startsWith('/')) return raw
  try {
    const u = new URL(raw)
    if (getSelfHosts().has(u.host)) {
      return `${u.pathname}${u.search}`
    }
    return raw
  } catch {
    return raw
  }
}

/**
 * Texte alternatif pour un média Payload. Retourne l'`alt` saisi par le
 * rédacteur, ou une chaîne vide si le champ est absent — l'attribut `alt=""`
 * est valide et approprié pour une image purement décorative.
 */
export function getMediaAlt(media: unknown): string {
  if (!media || typeof media !== 'object') return ''
  const m = media as { alt?: string }
  return typeof m.alt === 'string' ? m.alt.trim() : ''
}
