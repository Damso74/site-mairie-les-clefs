/**
 * Audit READ-ONLY de la collection `media`.
 *
 * Objectif : savoir quels médias sont utilisés, lesquels sont orphelins,
 * et quels contenus éditoriaux attendent encore une image — afin de décider
 * si un matching automatique a du sens.
 *
 * Couvre les points de rattachement suivants :
 *   - home-page.hero.image
 *   - site-settings.logo
 *   - elected-officials.photo
 *   - municipal-staff.photo (si le champ existe)
 *   - associations.logo
 *   - news.heroImage
 *   - documents.file
 *   - attachments (champs array avec upload) : not scanné en profondeur pour
 *     rester simple (on repose sur `documents.file` qui est la majorité des
 *     attachements).
 *
 * Produit un JSON + synthèse lisible. NE MODIFIE RIEN.
 */
import { pickBestMatch } from '../lib/match'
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

type Ref = { type: string; id: number; label: string }

function isImage(m: Media): boolean {
  return (m.mimeType ?? '').startsWith('image/')
}

function isPdf(m: Media): boolean {
  return (m.mimeType ?? '').includes('pdf')
}

function mediaId(v: unknown): number | null {
  if (typeof v === 'number') return v
  if (v && typeof v === 'object' && 'id' in v && typeof (v as { id: unknown }).id === 'number') {
    return (v as { id: number }).id
  }
  return null
}

function keyFromFilename(m: Media): string {
  const f = m.filename ?? ''
  return f.replace(/\.[^.]+$/, '')
}

async function main() {
  const payload = await getScriptPayload()

  // 1. Charge tous les médias.
  const mediaRes = await payload.find({
    collection: 'media',
    limit: 10000,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  const mediaAll = mediaRes.docs as Media[]
  const images = mediaAll.filter(isImage)
  const pdfs = mediaAll.filter(isPdf)

  // Map des utilisations.
  const usage = new Map<number, Ref[]>()
  const pushUsage = (id: number | null, ref: Ref) => {
    if (id == null) return
    const arr = usage.get(id) ?? []
    arr.push(ref)
    usage.set(id, arr)
  }

  // 2. Home page hero.
  const home = (await payload.findGlobal({ slug: 'home-page' })) as HomePage
  const homeHeroId = mediaId(home.hero?.image)
  pushUsage(homeHeroId, { type: 'home-page.hero', id: home.id, label: 'Accueil — bandeau' })

  // 3. Site settings logo.
  const settings = (await payload.findGlobal({ slug: 'site-settings' })) as SiteSetting
  const logoId = mediaId(settings.logo)
  pushUsage(logoId, { type: 'site-settings.logo', id: settings.id, label: 'Logo / blason' })

  // 4. Élus.
  const elusRes = await payload.find({
    collection: 'elected-officials',
    limit: 500,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  const elus = elusRes.docs as ElectedOfficial[]
  const elusWithoutPhoto: ElectedOfficial[] = []
  for (const e of elus) {
    const pid = mediaId(e.photo)
    if (pid) pushUsage(pid, { type: 'elected-officials.photo', id: e.id, label: e.name })
    else elusWithoutPhoto.push(e)
  }

  // 5. Agents (si le champ photo existe).
  const agentsRes = await payload.find({
    collection: 'municipal-staff',
    limit: 500,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  const agents = agentsRes.docs as MunicipalStaff[]
  const agentsWithoutPhoto: MunicipalStaff[] = []
  for (const a of agents) {
    const pid = mediaId(a.photo)
    if (pid) pushUsage(pid, { type: 'municipal-staff.photo', id: a.id, label: a.name })
    else agentsWithoutPhoto.push(a)
  }

  // 6. Associations.
  const assosRes = await payload.find({
    collection: 'associations',
    limit: 500,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  const assos = assosRes.docs as Association[]
  const assosWithoutLogo: Association[] = []
  for (const a of assos) {
    const lid = mediaId(a.logo)
    if (lid) pushUsage(lid, { type: 'associations.logo', id: a.id, label: a.title })
    else assosWithoutLogo.push(a)
  }

  // 7. News.
  const newsRes = await payload.find({
    collection: 'news',
    limit: 5000,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  const news = newsRes.docs as News[]
  const newsWithoutHero: News[] = []
  for (const n of news) {
    const hid = mediaId(n.heroImage)
    if (hid) pushUsage(hid, { type: 'news.heroImage', id: n.id, label: n.title })
    else newsWithoutHero.push(n)
  }

  // 8. Documents (PDF → file).
  const docsRes = await payload.find({
    collection: 'documents',
    limit: 10000,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  const docs = docsRes.docs as DocumentDoc[]
  for (const d of docs) {
    const fid = mediaId(d.file)
    if (fid) pushUsage(fid, { type: 'documents.file', id: d.id, label: d.title })
  }

  // 9. Orphelins : média présent dans la collection mais non rattaché.
  const orphans = mediaAll.filter((m) => !usage.has(m.id))
  const orphanImages = orphans.filter(isImage)
  const orphanPdfs = orphans.filter(isPdf)

  // 10. Suggestions de matching pour les orphelins images vs contenus sans image.
  //     On matche par nom de fichier vs (nom d'élu / titre d'asso / titre de news).
  const suggestions: Array<{
    mediaId: number
    filename: string
    alt?: string | null
    bestTarget: { kind: string; id: number; label: string; score: number } | null
  }> = []

  for (const m of orphanImages) {
    const key = keyFromFilename(m)
    const candidates: Array<{ kind: string; id: number; label: string }> = [
      ...elusWithoutPhoto.map((e) => ({ kind: 'elected-officials', id: e.id, label: e.name })),
      ...assosWithoutLogo.map((a) => ({ kind: 'associations', id: a.id, label: a.title })),
      ...newsWithoutHero.map((n) => ({ kind: 'news', id: n.id, label: n.title })),
    ]
    const best = pickBestMatch(key, candidates, (c) => c.label, 0.5)
    suggestions.push({
      mediaId: m.id,
      filename: m.filename ?? '(no filename)',
      alt: m.alt ?? null,
      bestTarget: best ? { ...best.match, score: Number(best.score.toFixed(2)) } : null,
    })
  }

  const summary = {
    media: {
      total: mediaAll.length,
      images: images.length,
      pdfs: pdfs.length,
      withAlt: mediaAll.filter((m) => !!m.alt).length,
      withLegacyUrl: mediaAll.filter((m) => !!m.legacyUrl).length,
    },
    used: {
      uniqueUsed: usage.size,
      byType: Array.from(usage.values())
        .flat()
        .reduce<Record<string, number>>((acc, ref) => {
          acc[ref.type] = (acc[ref.type] ?? 0) + 1
          return acc
        }, {}),
    },
    orphans: {
      total: orphans.length,
      images: orphanImages.length,
      pdfs: orphanPdfs.length,
    },
    gaps: {
      homeHero: homeHeroId == null,
      siteLogo: logoId == null,
      elusWithoutPhoto: elusWithoutPhoto.map((e) => ({ id: e.id, slug: e.slug, name: e.name })),
      agentsWithoutPhoto: agentsWithoutPhoto.map((a) => ({ id: a.id, slug: a.slug, name: a.name })),
      assosWithoutLogo: assosWithoutLogo.map((a) => ({ id: a.id, slug: a.slug, title: a.title })),
      newsWithoutHero: newsWithoutHero.length,
    },
    suggestions: suggestions.filter((s) => s.bestTarget !== null),
    orphanImagesNoSuggestion: suggestions
      .filter((s) => s.bestTarget === null)
      .map((s) => ({ id: s.mediaId, filename: s.filename, alt: s.alt })),
  }

  console.log('\n=== AUDIT-MEDIA ===')
  console.log(JSON.stringify(summary, null, 2))
  console.log('=== /AUDIT-MEDIA ===\n')
  process.exit(0)
}

main().catch((e) => {
  console.error('[audit-media] ERREUR:', e)
  process.exit(1)
})
