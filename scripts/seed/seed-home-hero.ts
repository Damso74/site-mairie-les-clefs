/**
 * Rédige le hero éditorial de la page d'accueil :
 *   - `home-page.hero.heading`   : titre principal incarné
 *   - `home-page.hero.subheading`: sous-titre court, orienté visiteur + démarches
 *   - `home-page.hero.image`     : vue aérienne du chef-lieu (média existant
 *                                  dans la collection `media`, slug
 *                                  `village-vue-drone-ete-rapprochee`).
 *
 * Idempotent : écrase systématiquement les trois champs. Par défaut, si une
 * image est déjà rattachée au hero, on la conserve (convention non destructive
 * du repo) — passer `--force-image` pour la remplacer par la vue drone.
 *
 * Lancement :
 *   npm run seed:home-hero
 *
 *   # Pour forcer le remplacement de l'image actuelle par HERO_MEDIA_SLUG :
 *   # NB : sur Windows, npm consomme `--force-image` (warning "Unknown cli config").
 *   #      Passer par `npx tsx` directement.
 *   npx cross-env NODE_OPTIONS=--no-deprecation tsx scripts/seed/seed-home-hero.ts --force-image
 */
import { getScriptPayload } from '../lib/payloadScript'

const HERO_HEADING = 'Les Clefs, village des Aravis'

const HERO_SUBHEADING =
  'Entre Annecy et la vallée de Thônes, retrouvez ici vos démarches, l’actualité de la commune et la vie du village.'

const HERO_MEDIA_SLUG = 'village-vue-drone-ete-panorama'

type HomeHero = {
  heading?: string | null
  subheading?: string | null
  image?: number | { id: number | string } | null
}

type HomeGlobalShape = {
  id: number | string
  title?: string | null
  hero?: HomeHero | null
}

function parseArgs(): { forceImage: boolean } {
  const argv = process.argv.slice(2)
  return { forceImage: argv.includes('--force-image') }
}

function currentMediaId(value: unknown): number | null {
  if (typeof value === 'number') return value
  if (value && typeof value === 'object' && 'id' in value) {
    const raw = (value as { id: unknown }).id
    const n = Number(raw)
    return Number.isFinite(n) ? n : null
  }
  return null
}

async function findMediaBySlug(
  payload: Awaited<ReturnType<typeof getScriptPayload>>,
  slug: string,
): Promise<number | null> {
  // 1. Match exact via legacyUrl `local-file://<slug>` (fiable : pas d'effet de bord
  //    sur les filenames dé-dupliqués par Payload en cas de collision, ex. suffixe `-1`).
  const byLegacy = await payload.find({
    collection: 'media',
    where: { legacyUrl: { equals: `local-file://${slug}` } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  if (byLegacy.docs[0]) return Number((byLegacy.docs[0] as { id: number | string }).id)

  // 2. Fallback : match sur filename (compatible avec les médias importés via
  //    `import-photos.ts` qui n'utilise pas le schéma local-file://).
  const byFilename = await payload.find({
    collection: 'media',
    where: {
      or: [
        { filename: { equals: `${slug}.jpg` } },
        { filename: { like: `${slug}.%` } },
        { filename: { like: `${slug}-%` } },
      ],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const doc = byFilename.docs[0]
  return doc ? Number((doc as { id: number | string }).id) : null
}

async function main() {
  const { forceImage } = parseArgs()
  const payload = await getScriptPayload()

  const home = (await payload.findGlobal({
    slug: 'home-page',
    depth: 0,
    overrideAccess: true,
  })) as unknown as HomeGlobalShape

  const existingHero: HomeHero = home.hero ?? {}
  const existingImageId = currentMediaId(existingHero.image)

  const mediaId = await findMediaBySlug(payload, HERO_MEDIA_SLUG)
  if (!mediaId) {
    console.warn(
      `[seed-home-hero] Média « ${HERO_MEDIA_SLUG} » introuvable dans la collection media.`,
    )
    console.warn(
      "  → Le texte sera quand même mis à jour ; l'image est laissée telle quelle.",
    )
  }

  let nextImageId: number | null | undefined = undefined
  if (mediaId) {
    if (!existingImageId) {
      nextImageId = mediaId
    } else if (existingImageId === mediaId) {
      nextImageId = mediaId
    } else if (forceImage) {
      nextImageId = mediaId
    } else {
      nextImageId = existingImageId
    }
  }

  const nextHero: Record<string, unknown> = {
    ...existingHero,
    heading: HERO_HEADING,
    subheading: HERO_SUBHEADING,
  }
  if (typeof nextImageId !== 'undefined' && nextImageId !== null) {
    nextHero.image = nextImageId
  }

  await payload.updateGlobal({
    slug: 'home-page',
    data: { hero: nextHero } as never,
    overrideAccess: true,
  })

  console.log('\n=== seed-home-hero — SYNTHÈSE ===')
  console.log(`  heading    : « ${HERO_HEADING} »`)
  console.log(`  subheading : ${HERO_SUBHEADING.slice(0, 70)}…`)
  if (mediaId) {
    if (!existingImageId) {
      console.log(`  image      : attachée (media #${mediaId} « ${HERO_MEDIA_SLUG} »)`)
    } else if (existingImageId === mediaId) {
      console.log(`  image      : déjà ${HERO_MEDIA_SLUG} (media #${mediaId}) — inchangée`)
    } else if (forceImage) {
      console.log(
        `  image      : remplacée (media #${existingImageId} → #${mediaId} « ${HERO_MEDIA_SLUG} »)`,
      )
    } else {
      console.log(
        `  image      : conservée (media #${existingImageId}) — utiliser --force-image pour basculer sur ${HERO_MEDIA_SLUG}`,
      )
    }
  } else {
    console.log('  image      : laissée inchangée (média cible introuvable)')
  }

  process.exit(0)
}

main().catch((e) => {
  console.error('[seed-home-hero] ERREUR :', e)
  process.exit(1)
})
