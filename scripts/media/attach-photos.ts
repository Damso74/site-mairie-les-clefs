/**
 * Rattache les photos déjà importées dans la collection `media` aux
 * collections/globals qui savent les afficher (procedures.image, news.heroImage,
 * home-page.hero.image, elus.photo, etc.).
 *
 * Lecture de `scripts/media/attach-map.json` qui contient une liste de
 * directives explicites. Ce fichier est maintenu à la main par le rédacteur
 * ou l'agent qui prépare l'import — on ne devine pas la cible à partir du
 * slug pour éviter les mauvaises surprises.
 *
 * Format :
 * {
 *   "attachments": [
 *     {
 *       "mediaSlug": "salle-des-fetes-exterieur",   // base du filename dans media
 *       "target": {
 *         "kind": "procedure",                       // procedure | page | news | home-hero | elu | agent | asso | setting-logo
 *         "slug": "location-salle-fetes",            // slug du doc cible (absent pour home-hero / setting-logo)
 *         "field": "image"                           // champ à mettre à jour
 *       },
 *       "overwrite": false                           // défaut false : on ne remplace pas une image déjà saisie
 *     }
 *   ]
 * }
 *
 * NON DESTRUCTIF : par défaut, si le champ cible est déjà rempli, on saute.
 * `overwrite: true` permet de forcer le remplacement (utile pour corriger une
 * attribution erronée).
 */
import fs from 'node:fs'
import path from 'node:path'

import { getScriptPayload } from '../lib/payloadScript'

type AttachTargetKind =
  | 'procedure'
  | 'page'
  | 'page-gallery'
  | 'news'
  | 'home-hero'
  | 'setting-logo'
  | 'elu'
  | 'agent'
  | 'asso'

type Attachment = {
  mediaSlug: string
  target: {
    kind: AttachTargetKind
    slug?: string
    /** Non utilisé pour `page-gallery` (on append à `gallery`). */
    field?: string
    /** Légende optionnelle, uniquement pour `page-gallery`. */
    caption?: string | null
  }
  overwrite?: boolean
}

async function main() {
  const mapPath = path.resolve('scripts/media/attach-map.json')
  if (!fs.existsSync(mapPath)) {
    console.error(`[attach-photos] Fichier introuvable : ${mapPath}`)
    console.error('Crée ce fichier selon le format décrit dans le script.')
    process.exit(1)
    return
  }

  const { attachments } = JSON.parse(fs.readFileSync(mapPath, 'utf-8')) as {
    attachments: Attachment[]
  }

  const payload = await getScriptPayload()

  let attached = 0
  let skipped = 0
  let failed = 0

  for (const att of attachments) {
    const mediaFilenamePrefix = att.mediaSlug

    const mediaRes = await payload.find({
      collection: 'media',
      where: {
        or: [
          { filename: { equals: `${mediaFilenamePrefix}.jpg` } },
          { filename: { like: `${mediaFilenamePrefix}.%` } },
        ],
      },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const media = mediaRes.docs[0]
    if (!media) {
      console.warn(`✗ ${att.mediaSlug} → ${att.target.kind}/${att.target.slug} : media introuvable`)
      failed++
      continue
    }
    const mediaId = Number(media.id)

    try {
      const result = await applyAttachment(payload, mediaId, att)
      if (result === 'attached') {
        const what = att.target.kind === 'page-gallery' ? 'gallery' : (att.target.field ?? '(champ)')
        console.log(
          `✓ ${att.mediaSlug} (media #${mediaId}) → ${att.target.kind}/${att.target.slug ?? '(global)'} : ${what} mis à jour`,
        )
        attached++
      } else {
        console.log(
          `→ ${att.mediaSlug} → ${att.target.kind}/${att.target.slug ?? '(global)'} : conservé (${result})`,
        )
        skipped++
      }
    } catch (e) {
      console.warn(
        `✗ ${att.mediaSlug} → ${att.target.kind}/${att.target.slug ?? '(global)'} : ${(e as Error).message}`,
      )
      failed++
    }
  }

  console.log('\n=== ATTACH PHOTOS — SYNTHÈSE ===')
  console.log(`  Rattachées : ${attached}`)
  console.log(`  Conservées : ${skipped}`)
  console.log(`  Échecs     : ${failed}`)
  process.exit(0)
}

async function applyAttachment(
  payload: Awaited<ReturnType<typeof getScriptPayload>>,
  mediaId: number,
  att: Attachment,
): Promise<'attached' | 'existing-conserved' | 'no-change'> {
  const { target, overwrite = false } = att

  if (target.kind === 'home-hero') {
    const home = await payload.findGlobal({ slug: 'home-page', depth: 0, overrideAccess: true })
    const current = (home as unknown as { hero?: { image?: unknown } }).hero?.image
    if (currentMediaId(current) === mediaId) return 'existing-conserved'
    if (currentHasMedia(current) && !overwrite) return 'existing-conserved'
    await payload.updateGlobal({
      slug: 'home-page',
      data: { hero: { ...((home as unknown as { hero?: Record<string, unknown> }).hero ?? {}), image: mediaId } } as never,
      overrideAccess: true,
    })
    return 'attached'
  }

  if (target.kind === 'setting-logo') {
    const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: true })
    const current = (settings as unknown as { logo?: unknown }).logo
    if (currentMediaId(current) === mediaId) return 'existing-conserved'
    if (currentHasMedia(current) && !overwrite) return 'existing-conserved'
    await payload.updateGlobal({
      slug: 'site-settings',
      data: { logo: mediaId } as never,
      overrideAccess: true,
    })
    return 'attached'
  }

  if (target.kind === 'page-gallery') {
    if (!target.slug) throw new Error('slug manquant pour page-gallery')
    const found = await payload.find({
      collection: 'pages',
      where: { slug: { equals: target.slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const doc = found.docs[0] as unknown as {
      id: number
      gallery?: { image?: unknown; caption?: string | null; id?: string | null }[] | null
    } | undefined
    if (!doc) throw new Error(`pages/${target.slug} introuvable`)
    const gallery = Array.isArray(doc.gallery) ? doc.gallery : []
    // Idempotence : si ce média est déjà dans la galerie, on ne double pas
    const alreadyIn = gallery.some((entry) => {
      const img = entry.image
      if (typeof img === 'number') return img === mediaId
      if (img && typeof img === 'object' && 'id' in img) {
        return Number((img as { id: unknown }).id) === mediaId
      }
      return false
    })
    if (alreadyIn) return 'existing-conserved'
    const nextGallery = [
      ...gallery.map((entry) => ({
        image:
          typeof entry.image === 'number'
            ? entry.image
            : entry.image && typeof entry.image === 'object' && 'id' in entry.image
              ? Number((entry.image as { id: unknown }).id)
              : entry.image,
        caption: entry.caption ?? null,
      })),
      { image: mediaId, caption: target.caption ?? null },
    ]
    await payload.update({
      collection: 'pages',
      id: doc.id,
      data: { gallery: nextGallery } as never,
      overrideAccess: true,
    })
    return 'attached'
  }

  if (!target.field) {
    throw new Error(`field manquant pour cible ${target.kind}`)
  }
  const collectionSlug = collectionFromKind(target.kind)
  if (!target.slug) {
    throw new Error(`slug manquant pour cible ${target.kind}`)
  }
  const found = await payload.find({
    collection: collectionSlug,
    where: { slug: { equals: target.slug } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const doc = found.docs[0]
  if (!doc) throw new Error(`${collectionSlug}/${target.slug} introuvable`)
  const currentField = (doc as unknown as Record<string, unknown>)[target.field]
  if (currentMediaId(currentField) === mediaId) return 'existing-conserved'
  if (currentHasMedia(currentField) && !overwrite) return 'existing-conserved'

  await payload.update({
    collection: collectionSlug,
    id: (doc as { id: number }).id,
    data: { [target.field]: mediaId } as never,
    overrideAccess: true,
  })
  return 'attached'
}

function collectionFromKind(
  kind: Exclude<AttachTargetKind, 'home-hero' | 'setting-logo' | 'page-gallery'>,
):
  | 'procedures'
  | 'pages'
  | 'news'
  | 'elected-officials'
  | 'municipal-staff'
  | 'associations' {
  switch (kind) {
    case 'procedure':
      return 'procedures'
    case 'page':
      return 'pages'
    case 'news':
      return 'news'
    case 'elu':
      return 'elected-officials'
    case 'agent':
      return 'municipal-staff'
    case 'asso':
      return 'associations'
  }
}

function currentHasMedia(value: unknown): boolean {
  if (!value) return false
  if (typeof value === 'number') return true
  if (typeof value === 'object' && value !== null && 'id' in value) return true
  return false
}

/** Extrait l'ID numérique si la valeur est un media référencé, sinon null. */
function currentMediaId(value: unknown): number | null {
  if (typeof value === 'number') return value
  if (value && typeof value === 'object' && 'id' in value) {
    const raw = (value as { id: unknown }).id
    const n = Number(raw)
    return Number.isFinite(n) ? n : null
  }
  return null
}

main().catch((e) => {
  console.error('[attach-photos] ERREUR :', e)
  process.exit(1)
})
