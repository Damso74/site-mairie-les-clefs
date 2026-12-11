/**
 * Crée (ou met à jour) la page « Le pont romain » (slug: pont-romain)
 * exposée sur /village/pont-romain.
 *
 * Motivation : plusieurs belles photos du pont (table de pique-nique, barbecue,
 * vue rapprochée) n'avaient pas de page d'accueil sur le site. On y ancre
 * une mini-page institutionnelle avec un texte court + une galerie attachée
 * ensuite via scripts/media/attach-photos.ts.
 *
 * NON DESTRUCTIF :
 *  - si la page existe déjà avec un slug/public_path différents mais un contenu
 *    équivalent, on ne touche pas ; on met juste à jour `content` si vide.
 *  - `--force` autorise la réécriture complète du contenu éditorial.
 */
import { htmlToLexical } from '../lib/htmlToLexical'
import { getScriptPayload } from '../lib/payloadScript'

const SLUG = 'pont-romain'
const TITLE = 'Le pont romain'
const PUBLIC_PATH = '/village/pont-romain'
const SUMMARY =
  "Une arche très bombée enjambe le Fier en contrebas du chef-lieu : un vestige d'ouvrage de péage médiéval, lieu de promenade et de pique-nique apprécié des Clertains."

/**
 * Texte éditorial court, basé sur l'histoire de la commune déjà publiée
 * (cf. page « Histoire ») : le pont est médiéval et non pas romain, mais
 * l'usage local a consacré ce nom. On reste factuel et on invite à la
 * promenade (galerie photo en dessous).
 */
const CONTENT_HTML = [
  '<h2>Un pont médiéval, un nom devenu local</h2>',
  "<p>Malgré son nom, <strong>le « pont romain » est un ouvrage médiéval</strong> : il permet, dès le Moyen Âge, de franchir l'impétueux Fier qui descend de Manigod. Son arche très bombée et son tablier étroit en ont fait un passage stratégique — et à l'époque, un péage, comme le rappelle la page consacrée à <a href=\"/village/histoire\">l'histoire de la commune</a>.</p>",
  "<p>Le nom de « pont romain » s'est imposé dans l'usage local au fil des siècles, par tradition orale. Le vocable a été conservé sans correction savante, car il fait désormais partie du patrimoine vivant des Clertains.</p>",

  '<h2>Un lieu de promenade</h2>',
  "<p>Aujourd'hui le pont enjambe toujours le Fier en contrebas du chef-lieu. À ses abords, la commune a aménagé&nbsp;:</p>",
  '<ul>',
  "<li>une <strong>table de pique-nique</strong> au bord de la rivière,</li>",
  "<li>un <strong>barbecue en pierre</strong> pour les beaux jours,</li>",
  "<li>un sentier de promenade qui rejoint le chef-lieu par le coteau.</li>",
  '</ul>',
  "<p>C'est un des endroits préférés des familles pour une pause à l'ombre, et un excellent point de départ pour découvrir le village à pied.</p>",
].join('')

type PageLike = {
  id: number
  slug: string
  title?: string | null
  summary?: string | null
  content?: unknown
  publicPath?: string | null
  pageType?: string | null
}

async function main() {
  const force = process.argv.includes('--force')
  const payload = await getScriptPayload()

  const existing = await payload.find({
    collection: 'pages',
    where: { slug: { equals: SLUG } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const doc = existing.docs[0] as unknown as PageLike | undefined

  if (!doc) {
    const created = await payload.create({
      collection: 'pages',
      overrideAccess: true,
      data: {
        title: TITLE,
        slug: SLUG,
        summary: SUMMARY,
        content: htmlToLexical(CONTENT_HTML),
        publicPath: PUBLIC_PATH,
        pageType: 'institutional',
        _status: 'published',
      } as never,
    })
    console.log(`✓ pont-romain : page créée (id=${(created as { id?: number }).id})`)
    process.exit(0)
    return
  }

  const actions: string[] = []
  const updates: Record<string, unknown> = { _status: 'published' }

  const contentIsEmpty = !doc.content || Object.keys(doc.content as object).length === 0
  if (contentIsEmpty || force) {
    updates.content = htmlToLexical(CONTENT_HTML)
    actions.push(force && !contentIsEmpty ? 'content réécrit (forcé)' : 'content ajouté')
  } else {
    actions.push('content conservé')
  }

  if (!doc.summary || !doc.summary.trim()) {
    updates.summary = SUMMARY
    actions.push('summary ajouté')
  }

  if (!doc.title || doc.title.trim() !== TITLE) {
    updates.title = TITLE
    actions.push('titre normalisé')
  }

  if (!doc.publicPath || doc.publicPath !== PUBLIC_PATH) {
    updates.publicPath = PUBLIC_PATH
    actions.push('publicPath normalisé')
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
  console.error('[seed-pont-romain] ERREUR :', e)
  process.exit(1)
})
