/**
 * Helpers partagés pour récupérer des assets depuis le site legacy
 * et les insérer dans la collection Payload `media` de manière idempotente.
 */
import { getScriptPayload } from './payloadScript'
import { pathnameFromUrl } from './urls'

export type FetchedAsset = {
  url: string
  mimetype: string
  buffer: Buffer
  filename: string
  size: number
}

const MIME_FROM_EXT: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  pdf: 'application/pdf',
}

/** Récupère une ressource HTTP avec timeout, sans casser le run si ça échoue. */
export async function fetchBinary(url: string, timeoutMs = 25_000): Promise<FetchedAsset | null> {
  try {
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), timeoutMs)
    const res = await fetch(url, { signal: ctrl.signal })
    clearTimeout(t)
    if (!res.ok) return null
    const buf = Buffer.from(await res.arrayBuffer())
    const pathname = pathnameFromUrl(url)
    const filename = decodeURIComponent(pathname.split('/').pop() || 'asset')
    const ext = (filename.split('.').pop() || '').toLowerCase()
    const mimetype = res.headers.get('content-type')?.split(';')[0]?.trim() || MIME_FROM_EXT[ext] || 'application/octet-stream'
    return { url, mimetype, buffer: buf, filename, size: buf.length }
  } catch {
    return null
  }
}

/**
 * Upsert d'une entrée `media` Payload.
 * - Cherche par `legacyUrl` = URL source.
 * - Si déjà présent, renvoie l'ID existant (zéro ré-upload).
 * - Sinon, télécharge et crée.
 */
export async function upsertLegacyMedia(
  payload: Awaited<ReturnType<typeof getScriptPayload>>,
  url: string,
  alt: string,
): Promise<{ id: number; created: boolean } | null> {
  const existing = await payload.find({
    collection: 'media',
    where: { legacyUrl: { equals: url } },
    limit: 1,
    overrideAccess: true,
  })
  if (existing.docs[0]) {
    return { id: existing.docs[0].id, created: false }
  }
  const asset = await fetchBinary(url)
  if (!asset) return null
  const created = await payload.create({
    collection: 'media',
    data: { alt, legacyUrl: url },
    file: {
      data: asset.buffer,
      mimetype: asset.mimetype,
      name: asset.filename,
      size: asset.size,
    },
    overrideAccess: true,
  })
  return { id: Number(created.id), created: true }
}
