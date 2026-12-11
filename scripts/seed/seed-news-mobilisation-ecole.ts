/**
 * Crée / met à jour l'actualité « Mobilisation : non à la fermeture d'une
 * classe à l'école des Clefs » dans la collection Payload `news`.
 *
 * Idempotent :
 *   - upsert par slug (`mobilisation-ecole-les-clefs`),
 *   - l'image principale (miniature YouTube) est téléchargée une seule fois,
 *   - ne jamais écraser le contenu rich text (`content`) s'il a été édité
 *     manuellement après coup ; les champs « structuraux » (titre, chapô,
 *     date, featured, image) sont toujours alignés.
 *
 * L'URL publique de l'actualité `/actualites/mobilisation-ecole-les-clefs`
 * est servie par la page statique `src/app/(site)/actualites/...` (Next.js
 * privilégie les routes statiques sur `[slug]`), ce qui permet d'afficher
 * la vidéo YouTube façade dans la page détail. La fiche Payload sert
 * uniquement de source de données pour la carte sur la page d'accueil.
 */
import { htmlToLexical } from '../lib/htmlToLexical'
import { getScriptPayload } from '../lib/payloadScript'

const SLUG = 'mobilisation-ecole-les-clefs'
const TITLE = 'Non à la fermeture d’une classe à l’école des Clefs'
const PUBLISHED_AT = '2026-04-01T08:00:00.000Z'
const YOUTUBE_ID = 'EGTGqDrZfrk'
const YOUTUBE_THUMBNAIL_URL = `https://i.ytimg.com/vi/${YOUTUBE_ID}/maxresdefault.jpg`
const YOUTUBE_THUMBNAIL_FALLBACK = `https://i.ytimg.com/vi/${YOUTUBE_ID}/hqdefault.jpg`
const PETITION_URL =
  'https://www.change.org/p/non-%C3%A0-la-fermeture-d-une-classe-%C3%A0-l-%C3%A9cole-des-clefs-74230'

const EXCERPT =
  'La commune soutient les parents d’élèves et la FCPE pour préserver les quatre classes actuelles de l’école à la rentrée de septembre 2026. La pétition reste ouverte à la signature.'

/**
 * Actualités à également épingler en « À la une » pour étoffer le bloc de la
 * page d'accueil. Ces slugs existent déjà en base (cf. seed-editorial-home).
 * La conférence Natura 2000 (`84-20260227-natura2000`) est volontairement
 * exclue : datée et moins prioritaire, on la laisse dans l'archive /actualites.
 */
const EXTRA_FEATURED_SLUGS = [
  '26-20260220-broyage-dechets-verts',
  '83-20260211-route-manigod',
  '82-20260204-balades-thermographiques',
]

const CONTENT_HTML = [
  '<p>Une classe pourrait être fermée à l’école des Clefs à la rentrée scolaire de septembre 2026. Parents, grands-parents, anciens élèves et habitants se sont mobilisés pour conserver les quatre classes actuelles et préserver la qualité d’enseignement de nos enfants.</p>',
  '<h2>Conséquences d’une fermeture de classe</h2>',
  '<ul>',
  '<li>Passage de 2 à 3 niveaux par classe.</li>',
  '<li>Augmentation des effectifs par classe, particulièrement pour le CP – CE1 – CE2.</li>',
  '<li>Réduction du temps individualisé par une moindre disponibilité des enseignantes.</li>',
  '<li>Suppression du temps de décharge de direction : moins d’accueil des familles et de prise en compte des problématiques familiales.</li>',
  '<li>Implication plus grande des parents dans l’accompagnement de la scolarité, au détriment de la vie associative du village.</li>',
  '</ul>',
  '<p>Les parents d’élèves, soutenus par la FCPE, se sont rassemblés devant la préfecture le mercredi 1er avril 2026, jour de la décision. La mobilisation se poursuit : la pétition reste ouverte à la signature.</p>',
  '<p><em>Au-delà du simple relevé comptable, pensons aux intérêts et au bien-être de nos enfants, ainsi qu’aux conséquences pour notre village.</em></p>',
  `<p><a href="${PETITION_URL}">Signer la pétition</a> &nbsp;·&nbsp; <a href="/contact">Contacter la mairie</a></p>`,
].join('\n')

type PayloadInstance = Awaited<ReturnType<typeof getScriptPayload>>

async function fetchThumbnail(): Promise<Buffer> {
  for (const url of [YOUTUBE_THUMBNAIL_URL, YOUTUBE_THUMBNAIL_FALLBACK]) {
    const res = await fetch(url)
    if (res.ok) {
      const arr = new Uint8Array(await res.arrayBuffer())
      return Buffer.from(arr)
    }
  }
  throw new Error(`Impossible de télécharger la miniature YouTube pour ${YOUTUBE_ID}`)
}

async function ensureThumbnailMedia(payload: PayloadInstance): Promise<number> {
  const existing = await payload.find({
    collection: 'media',
    where: { legacyUrl: { equals: YOUTUBE_THUMBNAIL_URL } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const existingDoc = existing.docs[0] as { id: number } | undefined
  if (existingDoc) {
    console.log(`  = media miniature déjà présent (#${existingDoc.id})`)
    return existingDoc.id
  }

  const buffer = await fetchThumbnail()
  const created = (await payload.create({
    collection: 'media',
    data: {
      alt: 'Mobilisation pour l’école des Clefs — vidéo des parents d’élèves',
      legacyUrl: YOUTUBE_THUMBNAIL_URL,
    },
    file: {
      data: buffer,
      mimetype: 'image/jpeg',
      name: `mobilisation-ecole-les-clefs.jpg`,
      size: buffer.length,
    },
    overrideAccess: true,
  })) as { id: number }
  console.log(`  + media miniature créé (#${created.id}, ${Math.round(buffer.length / 1024)} Ko)`)
  return created.id
}

async function main() {
  const payload = await getScriptPayload()

  const thumbnailId = await ensureThumbnailMedia(payload)

  const existing = await payload.find({
    collection: 'news',
    where: { slug: { equals: SLUG } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })

  const existingDoc = existing.docs[0] as
    | { id: number; content?: unknown }
    | undefined

  // Ne jamais écraser `content` si une version enrichie manuellement existe déjà.
  const contentPayload = existingDoc?.content ? {} : { content: htmlToLexical(CONTENT_HTML) }

  const baseData = {
    title: TITLE,
    slug: SLUG,
    publishedAt: PUBLISHED_AT,
    excerpt: EXCERPT,
    heroImage: thumbnailId,
    featured: true,
    isCanonical: true,
    _status: 'published',
    ...contentPayload,
  }

  if (existingDoc) {
    await payload.update({
      collection: 'news',
      id: existingDoc.id,
      data: baseData as never,
      overrideAccess: true,
    })
    console.log(`  ✓ news mise à jour : ${SLUG} (#${existingDoc.id})`)
  } else {
    const created = (await payload.create({
      collection: 'news',
      data: baseData as never,
      overrideAccess: true,
    })) as { id: number }
    console.log(`  + news créée : ${SLUG} (#${created.id})`)
  }

  // Épingler les actualités complémentaires (pour sortir Natura 2000 du bloc
  // « à la une » par simple saturation des 4 slots).
  let markedExtra = 0
  for (const extraSlug of EXTRA_FEATURED_SLUGS) {
    const res = await payload.find({
      collection: 'news',
      where: { slug: { equals: extraSlug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const doc = res.docs[0] as { id: number } | undefined
    if (!doc) {
      console.log(`  ? ${extraSlug} : introuvable, ignoré`)
      continue
    }
    await payload.update({
      collection: 'news',
      id: doc.id,
      data: { featured: true } as never,
      overrideAccess: true,
    })
    markedExtra++
    console.log(`  ✓ ${extraSlug} : épinglé « À la une »`)
  }
  console.log(`\n  ${markedExtra} actualité(s) complémentaire(s) épinglée(s).`)

  process.exit(0)
}

main().catch((e) => {
  console.error('[seed-news-mobilisation-ecole] ERREUR :', e)
  process.exit(1)
})
