/**
 * Retire de la galerie de la page `loisirs` les 3 photos dédiées au pont
 * romain qui ont désormais leur propre page (/village/pont-romain) :
 *   - pont-romain-vue-ensemble (passée en heroImage de pont-romain)
 *   - pont-romain-table-picnic-02
 *   - pont-romain-table-picnic-03
 *
 * On garde `barbecue-pont-romain` dans les deux galeries : il reste un
 * équipement de loisirs de plein air, même si le pont est à côté.
 *
 * Idempotent : si les entrées ne sont plus là, aucun update n'est effectué.
 */
import { getScriptPayload } from '../lib/payloadScript'

const PAGE_SLUG = 'loisirs'
const FILENAMES_TO_REMOVE = [
  'pont-romain-vue-ensemble',
  'pont-romain-table-picnic-02',
  'pont-romain-table-picnic-03',
]

type GalleryEntry = {
  image?: unknown
  caption?: string | null
  id?: string | null
}

function filenameBase(media: unknown): string | null {
  if (!media || typeof media !== 'object') return null
  const m = media as { filename?: string }
  if (typeof m.filename !== 'string') return null
  return m.filename.replace(/\.[a-z0-9]+$/i, '')
}

async function main() {
  const payload = await getScriptPayload()

  const res = await payload.find({
    collection: 'pages',
    where: { slug: { equals: PAGE_SLUG } },
    limit: 1,
    depth: 1,
    overrideAccess: true,
  })
  const doc = res.docs[0] as unknown as { id: number; gallery?: GalleryEntry[] | null } | undefined
  if (!doc) {
    console.error(`[cleanup-loisirs-gallery] Page ${PAGE_SLUG} introuvable.`)
    process.exit(1)
    return
  }

  const gallery = Array.isArray(doc.gallery) ? doc.gallery : []
  if (gallery.length === 0) {
    console.log(`[cleanup-loisirs-gallery] Galerie vide, rien à faire.`)
    process.exit(0)
    return
  }

  const removed: string[] = []
  const kept: GalleryEntry[] = []

  for (const entry of gallery) {
    const base = filenameBase(entry.image)
    if (base && FILENAMES_TO_REMOVE.includes(base)) {
      removed.push(base)
      continue
    }
    kept.push({
      image:
        typeof entry.image === 'number'
          ? entry.image
          : entry.image && typeof entry.image === 'object' && 'id' in entry.image
            ? Number((entry.image as { id: unknown }).id)
            : entry.image,
      caption: entry.caption ?? null,
    })
  }

  if (removed.length === 0) {
    console.log(`[cleanup-loisirs-gallery] Aucune entrée à retirer (déjà propre).`)
    process.exit(0)
    return
  }

  await payload.update({
    collection: 'pages',
    id: doc.id,
    data: { gallery: kept } as never,
    overrideAccess: true,
  })

  console.log(
    `✓ loisirs : ${removed.length} entrée(s) retirée(s) → ${removed.join(', ')} ; ${kept.length} conservée(s).`,
  )
  process.exit(0)
}

main().catch((e) => {
  console.error('[cleanup-loisirs-gallery] ERREUR :', e)
  process.exit(1)
})
