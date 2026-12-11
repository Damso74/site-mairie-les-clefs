/**
 * Read-only : pour chaque média, indique où il est utilisé + ses dimensions/poids.
 * Utile pour repérer les images trop lourdes ou mal dimensionnées.
 */
import { getScriptPayload } from '../lib/payloadScript'
import type {
  Association,
  ElectedOfficial,
  HomePage,
  Media,
  MunicipalStaff,
  News,
  SiteSetting,
  Document as DocumentDoc,
} from '../../src/payload-types'

function mediaId(v: unknown): number | null {
  if (typeof v === 'number') return v
  if (v && typeof v === 'object' && 'id' in v && typeof (v as { id: unknown }).id === 'number') {
    return (v as { id: number }).id
  }
  return null
}

async function main() {
  const payload = await getScriptPayload()

  const mediaRes = await payload.find({
    collection: 'media',
    limit: 10000,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  const all = mediaRes.docs as Media[]
  const images = all.filter((m) => (m.mimeType ?? '').startsWith('image/'))

  const usage = new Map<number, string[]>()
  const add = (id: number | null, where: string) => {
    if (id == null) return
    const a = usage.get(id) ?? []
    a.push(where)
    usage.set(id, a)
  }

  const home = (await payload.findGlobal({ slug: 'home-page' })) as HomePage
  add(mediaId(home.hero?.image), 'home-page.hero')

  const settings = (await payload.findGlobal({ slug: 'site-settings' })) as SiteSetting
  add(mediaId(settings.logo), 'site-settings.logo')

  for (const e of (
    await payload.find({ collection: 'elected-officials', limit: 500, depth: 0, pagination: false, overrideAccess: true })
  ).docs as ElectedOfficial[]) {
    add(mediaId(e.photo), `elu:${e.slug}`)
  }
  for (const a of (
    await payload.find({ collection: 'municipal-staff', limit: 500, depth: 0, pagination: false, overrideAccess: true })
  ).docs as MunicipalStaff[]) {
    add(mediaId(a.photo), `agent:${a.slug}`)
  }
  for (const a of (
    await payload.find({ collection: 'associations', limit: 500, depth: 0, pagination: false, overrideAccess: true })
  ).docs as Association[]) {
    add(mediaId(a.logo), `asso:${a.slug}`)
  }
  for (const n of (
    await payload.find({ collection: 'news', limit: 5000, depth: 0, pagination: false, overrideAccess: true })
  ).docs as News[]) {
    add(mediaId(n.heroImage), `news:${n.slug}`)
  }
  for (const d of (
    await payload.find({ collection: 'documents', limit: 10000, depth: 0, pagination: false, overrideAccess: true })
  ).docs as DocumentDoc[]) {
    add(mediaId(d.file), `doc:${d.slug}`)
  }

  // Sortie images : filename, KB, WxH, utilisations
  const rows = images
    .map((m) => ({
      id: m.id,
      filename: m.filename ?? '',
      kb: m.filesize ? Math.round(m.filesize / 1024) : null,
      w: m.width ?? null,
      h: m.height ?? null,
      alt: m.alt ?? '',
      usedIn: usage.get(m.id) ?? [],
    }))
    .sort((a, b) => (b.kb ?? 0) - (a.kb ?? 0))

  // Lourdes (> 300 Ko)
  const heavy = rows.filter((r) => (r.kb ?? 0) > 300)
  // Mal dimensionnées (>2000 px largeur ou hauteur)
  const oversize = rows.filter((r) => (r.w ?? 0) > 2000 || (r.h ?? 0) > 2000)
  // Sans `alt`
  const noAlt = rows.filter((r) => !r.alt)

  console.log('\n=== USAGE IMAGES (all) ===')
  for (const r of rows) {
    const dim = r.w && r.h ? `${r.w}x${r.h}` : '—'
    console.log(`- [${r.kb ?? '?'} Ko] [${dim}] ${r.filename} → ${r.usedIn.join(', ') || '(orphan)'}`)
  }

  console.log('\n=== HEAVY (> 300 Ko) ===')
  console.log(JSON.stringify(heavy, null, 2))

  console.log('\n=== OVERSIZE (> 2000 px) ===')
  console.log(JSON.stringify(oversize, null, 2))

  console.log('\n=== NO ALT ===')
  console.log(JSON.stringify(noAlt.map((r) => ({ id: r.id, filename: r.filename })), null, 2))

  process.exit(0)
}

main().catch((e) => {
  console.error('[audit-media-usage] ERREUR:', e)
  process.exit(1)
})
