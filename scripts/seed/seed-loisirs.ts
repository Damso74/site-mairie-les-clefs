/**
 * Configure la page « Loisirs » (slug: loisirs) selon l'architecture cible :
 *
 *   URL : /loisirs (au même niveau que /associations, /demarches) — voir
 *   aussi `scripts/redirects/seed-loisirs-redirects.ts` pour les 301.
 *
 *   Structure :
 *     1. Intro courte (paragraphe).
 *     2. Sections thématiques (champ `sections`) : Tennis, Pétanque,
 *        Barbecue & pique-nique (CTA Google Maps), Aire de jeux. Chaque
 *        section porte son propre texte ET ses photos — rendues à droite
 *        du texte via <PageSections> (zig-zag).
 *     3. Contenu riche (champ `content`) : balades / vie associative /
 *        tourisme (les blocs sans photos dédiées).
 *     4. Galerie globale : photos résiduelles uniquement (place du village
 *        etc.). Le gros des photos est désormais dans les sections.
 *
 * NON DESTRUCTIF :
 *   - Le seed considère que la page a une structure *stable* : il écrit la
 *     vérité. Si tu as édité à la main les sections, relance avec --force
 *     (sinon le seed détecte les sections existantes et s'abstient).
 *   - Idempotent : relancé sans changement de code, il ne touche rien.
 */
import { htmlToLexical } from '../lib/htmlToLexical'
import { getScriptPayload } from '../lib/payloadScript'

const SLUG = 'loisirs'
const TITLE = 'Loisirs'
const SUMMARY =
  'Tennis, pétanque, barbecue au pont romain, aire de jeux, sentiers de randonnée et vie associative aux Clefs.'
const PUBLIC_PATH = '/loisirs'

const INTRO_HTML =
  '<p>Les Clefs, commune des Aravis en Haute-Savoie, offre un cadre naturel préservé entre le Fier et le massif de la Tournette. Tu trouveras ici les <strong>équipements sportifs et de loisirs communaux</strong>, ainsi que les balades, le patrimoine et la vie associative.</p>'

/**
 * Contenu rendu APRÈS les sections (infos transverses : patrimoine, vie
 * associative, tourisme). Les équipements (tennis/pétanque/barbecue/aire
 * de jeux) sont désormais dans les sections structurées.
 */
const CONTENT_HTML = [
  '<h2>Patrimoine et balades</h2>',
  '<ul>',
  '<li>Sentiers de randonnée balisés accessibles depuis le chef-lieu et les hameaux.</li>',
  "<li>Patrimoine historique : le <a href=\"/village/pont-romain\">pont romain</a>, le Four du Cropt, les anciens hameaux.</li>",
  '<li>Points de vue sur la chaîne des Aravis et le Mont Sulens.</li>',
  '</ul>',

  '<h2>Vie associative</h2>',
  "<p>De nombreuses <a href=\"/associations\">associations</a> animent la commune toute l'année : sport, culture, patrimoine, loisirs. Elles sont les principales organisatrices des rendez-vous du village.</p>",

  '<h2>Informations touristiques</h2>',
  "<p>La commune fait partie de la <a href=\"https://ccdesvalleesdethones.fr/\">Communauté de communes des Vallées de Thônes</a> et de l'office de tourisme intercommunal, qui centralisent les activités saisonnières et les informations pratiques pour les visiteurs.</p>",
].join('')

type SectionImageSpec = { filename: string; caption: string }
type SectionSpec = {
  title: string
  anchor: string
  bodyHtml: string
  imageFilenames: SectionImageSpec[]
  ctaLabel?: string
  ctaHref?: string
}

/** Google Maps — lien court partagé par la mairie pour le barbecue / aire de pique-nique. */
const BARBECUE_MAPS_URL = 'https://share.google/HngLud1U508D1DOxP'

const SECTIONS: SectionSpec[] = [
  {
    title: 'Tennis',
    anchor: 'tennis',
    bodyHtml:
      "<p>Un <strong>terrain de tennis communal</strong> en plein air est installé à proximité du chef-lieu. Il est animé par le <strong>Tennis Club des Clefs</strong>, qui accueille adultes et enfants toute l'année — entraînements, tournois amicaux, activités familiales. Les conditions d'accès et les contacts sont sur la fiche de l'association.</p>",
    imageFilenames: [
      { filename: 'tennis-vue-02', caption: 'Terrain de tennis communal' },
      { filename: 'tennis-vue-03', caption: 'Vue sud du terrain' },
      { filename: 'tennis-table-picnic', caption: 'Table de pique-nique à côté du court' },
    ],
    ctaLabel: 'Voir le Tennis Club des Clefs',
    ctaHref: '/associations/tennis-club-des-clefs',
  },
  {
    title: 'Pétanque',
    anchor: 'petanque',
    bodyHtml:
      "<p>Un <strong>terrain de pétanque</strong> en libre accès est aménagé à quelques pas du parc de l'école. Idéal pour une partie en famille ou entre voisins aux beaux jours — amenez vos boules.</p>",
    imageFilenames: [{ filename: 'terrain-petanque', caption: 'Terrain de pétanque communal' }],
  },
  {
    title: 'Barbecue & aire de pique-nique',
    anchor: 'barbecue',
    bodyHtml:
      "<p>Près du <a href=\"/village/pont-romain\">pont romain</a>, au bord du Fier, la commune a aménagé une <strong>aire de pique-nique</strong> avec tables et un <strong>barbecue public en pierre</strong>. L'un des endroits préférés des familles à la belle saison — pense à ramener tes déchets.</p>",
    imageFilenames: [
      { filename: 'barbecue-pont-romain', caption: 'Barbecue public en pierre' },
    ],
    ctaLabel: 'Ouvrir dans Google Maps',
    ctaHref: BARBECUE_MAPS_URL,
  },
  {
    title: 'Aire de jeux pour enfants',
    anchor: 'aire-de-jeux',
    bodyHtml:
      "<p>Une <strong>aire de jeux pour enfants</strong> est installée sur la place du village, juste à côté de l'école. Jeux en bois adaptés aux plus petits, sous la surveillance d'un parent.</p>",
    imageFilenames: [
      { filename: 'aire-de-jeux-enfants-01', caption: 'Aire de jeux pour enfants' },
      { filename: 'aire-de-jeux-enfants-02', caption: 'Jeux en bois' },
      { filename: 'aire-de-jeux-enfants-03', caption: "Espace détente côté école" },
    ],
  },
]

/**
 * Filenames à CONSERVER dans la galerie globale. Tout le reste est retiré
 * (les photos équipements sont dans les sections maintenant).
 */
const GALLERY_KEEP: Array<{ filename: string; caption: string }> = [
  { filename: 'place-banc-detente', caption: 'Un banc sur la place du village' },
  {
    filename: 'place-panneau-espace-public',
    caption: "Panneau d'information de l'espace public",
  },
]

type GalleryEntry = {
  image?: unknown
  caption?: string | null
  id?: string | null
}

type PageLike = {
  id: number
  slug: string
  title?: string | null
  summary?: string | null
  content?: unknown
  sections?: unknown
  gallery?: GalleryEntry[] | null
  publicPath?: string | null
}

function filenameBase(image: unknown): string | null {
  if (!image || typeof image !== 'object') return null
  const m = image as { filename?: string }
  if (typeof m.filename !== 'string') return null
  return m.filename.replace(/\.[a-z0-9]+$/i, '')
}

function imageId(image: unknown): number | null {
  if (typeof image === 'number') return image
  if (image && typeof image === 'object' && 'id' in image) {
    const raw = (image as { id: unknown }).id
    const n = Number(raw)
    return Number.isFinite(n) ? n : null
  }
  return null
}

/**
 * Détecte si le contenu est celui "legacy" (contient « Équipements
 * sportifs » comme H2) — dans ce cas on peut écraser sans scrupule car
 * c'est celui qu'on a posé au précédent run, devenu obsolète.
 */
function isRewritable(content: unknown): boolean {
  if (!content) return true
  const json = JSON.stringify(content)
  if (json.includes('Équipements sportifs')) return true
  if (json.includes('Tennis</text>')) return true
  return false
}

type MediaLite = { id: number; filename?: string | null }

async function resolveImageIds(
  payload: Awaited<ReturnType<typeof getScriptPayload>>,
  filenamesBase: string[],
): Promise<Map<string, number>> {
  if (filenamesBase.length === 0) return new Map()
  const res = await payload.find({
    collection: 'media',
    where: {
      or: filenamesBase.map((b) => ({ filename: { like: `${b}.` } })),
    },
    limit: 500,
    pagination: false,
    overrideAccess: true,
  })
  const map = new Map<string, number>()
  for (const doc of res.docs as unknown as MediaLite[]) {
    if (!doc.filename) continue
    const base = doc.filename.replace(/\.[a-z0-9]+$/i, '')
    if (!map.has(base)) map.set(base, doc.id)
  }
  return map
}

async function main() {
  const force = process.argv.includes('--force')
  const payload = await getScriptPayload()

  const found = await payload.find({
    collection: 'pages',
    where: { slug: { equals: SLUG } },
    limit: 1,
    depth: 1,
    overrideAccess: true,
  })
  const doc = found.docs[0] as unknown as PageLike | undefined
  if (!doc) {
    console.error(`[seed-loisirs] Page « ${SLUG} » introuvable.`)
    process.exit(1)
    return
  }

  const actions: string[] = []
  const updates: Record<string, unknown> = { _status: 'published' }

  // Résoudre les IDs média (sections + galerie).
  const allFilenames = [
    ...SECTIONS.flatMap((s) => s.imageFilenames.map((i) => i.filename)),
    ...GALLERY_KEEP.map((g) => g.filename),
  ]
  const mediaMap = await resolveImageIds(payload, allFilenames)

  // 1. Content — réécrit si legacy ou force.
  const rewritable = isRewritable(doc.content)
  if (rewritable || force) {
    updates.content = htmlToLexical(INTRO_HTML + CONTENT_HTML)
    actions.push(force && !rewritable ? 'content réécrit (--force)' : 'content réécrit (allégé)')
  } else {
    actions.push('content conservé (édité à la main, pas de --force)')
  }

  // 2. Sections — on écrit toujours (c'est la nouvelle source de vérité).
  //    Si la page en a déjà et que ce n'est pas --force, on respecte l'existant.
  const existingSections = Array.isArray(doc.sections) ? (doc.sections as unknown[]) : []
  if (existingSections.length === 0 || force) {
    const sectionsData = SECTIONS.map((s) => {
      const images = s.imageFilenames
        .map((i) => {
          const id = mediaMap.get(i.filename)
          return id ? { image: id, caption: i.caption } : null
        })
        .filter((i): i is { image: number; caption: string } => i !== null)
      const missing = s.imageFilenames
        .filter((i) => !mediaMap.has(i.filename))
        .map((i) => i.filename)
      if (missing.length > 0) {
        console.warn(
          `[seed-loisirs] ⚠ Section « ${s.title} » : média introuvable pour ${missing.join(', ')}`,
        )
      }
      return {
        title: s.title,
        anchor: s.anchor,
        body: htmlToLexical(s.bodyHtml),
        images,
        ctaLabel: s.ctaLabel ?? null,
        ctaHref: s.ctaHref ?? null,
      }
    })
    updates.sections = sectionsData
    actions.push(`sections posées (${sectionsData.length})`)
  } else {
    actions.push(`sections conservées (${existingSections.length}, pas de --force)`)
  }

  // 3. Galerie — on garde UNIQUEMENT les photos listées dans GALLERY_KEEP.
  //    Le reste est retiré (les photos équipements sont dans les sections).
  const gallery = Array.isArray(doc.gallery) ? doc.gallery : []
  const nextGallery: GalleryEntry[] = []
  const kept: string[] = []
  for (const target of GALLERY_KEEP) {
    const existing = gallery.find((g) => filenameBase(g.image) === target.filename)
    const id = existing ? imageId(existing.image) : mediaMap.get(target.filename)
    if (!id) continue
    nextGallery.push({ image: id, caption: target.caption })
    kept.push(target.filename)
  }
  const currentOrder = gallery
    .map((g) => filenameBase(g.image))
    .filter((v): v is string => Boolean(v))
  const currentCaptions = gallery.map((g) => g.caption ?? null)
  const expectedCaptions = GALLERY_KEEP.filter((g) => kept.includes(g.filename)).map(
    (g) => g.caption,
  )
  const orderChanged = currentOrder.join('|') !== kept.join('|')
  const captionsChanged = currentCaptions.join('|') !== expectedCaptions.join('|')
  if (orderChanged || captionsChanged) {
    updates.gallery = nextGallery
    const removed = gallery.length - kept.length
    actions.push(`galerie nettoyée (${kept.length} gardées, ${Math.max(removed, 0)} retirées)`)
  } else {
    actions.push('galerie conservée (déjà nettoyée)')
  }

  // 4. Summary — on écrase si vide ou legacy ou --force.
  if (!doc.summary || !doc.summary.trim() || force) {
    updates.summary = SUMMARY
    actions.push(doc.summary ? 'summary réécrit' : 'summary ajouté')
  }

  // 5. Title (idempotent).
  if (doc.title !== TITLE) {
    updates.title = TITLE
    actions.push('titre normalisé')
  }

  // 6. publicPath — déplacement vers /loisirs (bascule d'URL).
  if (doc.publicPath !== PUBLIC_PATH) {
    updates.publicPath = PUBLIC_PATH
    actions.push(`publicPath : ${doc.publicPath ?? '(vide)'} → ${PUBLIC_PATH}`)
  }

  await payload.update({
    collection: 'pages',
    id: doc.id,
    data: updates as never,
    overrideAccess: true,
  })

  console.log(`✓ ${SLUG} : ${actions.join(', ')}`)
  process.exit(0)
}

main().catch((e) => {
  console.error('[seed-loisirs] ERREUR :', e)
  process.exit(1)
})
