/**
 * Restructure la page « Le blason des Clefs » (slug: blason-des-clefs).
 *
 * La version importée depuis le legacy est un mur de texte (2700+ car., 0 titre,
 * 0 liste, 0 lien). On la remplace par une version structurée en H2/H3, citation
 * et listes — sans altérer le fond, uniquement la forme.
 *
 * Texte source : https://mairiedesclefs.fr/page/blason-des-clefs
 * (rédaction originale : Evelyne POYET-MOREUL)
 *
 * NON DESTRUCTIF par défaut :
 *  - on ne réécrit que si le contenu actuel est encore le mur de texte legacy
 *    (détecté par longueur et absence de structure).
 *  - `--force` permet de réécrire même si un rédacteur a déjà retouché, pour
 *    les cas où on veut redéployer volontairement le patron.
 *  - le `summary` n'est écrit que s'il est vide, pour ne pas piétiner un
 *    résumé rédigé par un humain.
 */
import { htmlToLexical } from '../lib/htmlToLexical'
import { getScriptPayload } from '../lib/payloadScript'

const SLUG = 'blason-des-clefs'
const TITLE = 'Le blason des Clefs'

/** Résumé court affiché en sous-titre du PageHero. */
const SUMMARY =
  "« De gueules à la croix d'or chargée de cinq étoiles d'azur » — petite histoire du blason et de la devise héraldique des Clefs."

/**
 * Patron HTML → Lexical. Découpage :
 *   H2 Origine et devise héraldique
 *   H2 De « les Clets » aux « Clefs »
 *   H2 Une famille noble du comté de Genève
 *   H2 Symbolique des cinq étoiles d'azur  (+ liste d'hypothèses)
 *   H3 Signature
 *
 * Le fond rédactionnel reprend fidèlement le texte de Mme POYET-MOREUL.
 */
const CONTENT_HTML = [
  '<h2>Origine et devise héraldique</h2>',
  "<p><em>De gueules à la croix d'or chargée de cinq étoiles d'azur.</em></p>",
  "<p>En héraldique — discipline qui a pour objet la connaissance et l'étude des armoiries — <strong>de gueules</strong> signifie la couleur rouge, l'un des émaux classiques. Le blason des Clefs se lit donc&nbsp;: fond rouge orné d'une croix d'or dans laquelle brillent cinq étoiles bleu azur.</p>",

  '<h2>De « les Clets » aux « Clefs »</h2>',
  "<p>Ce blason est depuis l'origine celui des <strong>seigneurs des Clets</strong>, qui s'orthographiait aussi « les Clés » ou « les Clées », famille noble du comté de Genève.</p>",
  "<p>Le nom « les Clets » vient du latin <em>cletarium</em> au XIIIᵉ siècle, puis <em>cletis</em> au XIVᵉ, signifiant <strong>claie</strong> ou <strong>barrière</strong>. Il devient haie, treillage servant de clôture en langage gaulois. L'orthographe « les Clefs » est une déformation oublieuse de son sens d'origine.</p>",

  '<h2>Une famille noble du comté de Genève</h2>',
  "<p>L'histoire du village commence avec l'apparition du nom de <strong>Pierre des Clés en 1161</strong>. <strong>Guillaume de la Tour des Clés</strong> est connu des historiens pour son départ en croisade au côté de Philippe Auguste.</p>",
  "<p>Jusqu'au début du XIVᵉ siècle, le seigneur des Clets traite d'égal à égal avec le comte de Genève. Mais tandis que ce dernier assure de plus en plus fermement sa suzeraineté, le pouvoir du seigneur des Clets s'effrite devant les revendications de Thônes&nbsp;: il doit accepter qu'un marché concurrence, le samedi, celui encore florissant des Clets. Puis une succession d'héritages disperse le patrimoine des seigneurs et morcelle leur prépondérance.</p>",
  "<p>Une branche de la famille reste dans l'un des trois anciens castels érigés sur le roc des Clets&nbsp;; une autre s'installe à Manigod, une troisième à Serraval, une dernière à Thônes. Les coseigneurs de la Val des Clets pestent contre l'émancipation de Thônes, mais attirés par son essor, finissent par s'y installer définitivement. Une partie de la famille garde néanmoins comme symbole et armes personnelles <strong>le blason dont héritera notre village</strong>, et qu'il utilise toujours aujourd'hui.</p>",

  "<h2>Symbolique des cinq étoiles d'azur</h2>",
  "<p>Si <em>de gueules à la croix d'or</em> fait référence aux armes de la Maison de Savoie, comment expliquer les cinq étoiles d'azur&nbsp;? Trois hypothèses circulent&nbsp;:</p>",
  '<ul>',
  "<li><strong>Les cinq vallées</strong>&nbsp;: la tradition orale soutient que le seigneur des Clets avait juridiction sur les cinq vallées de la région. L'hypothèse vacille lorsqu'on sait que son domaine s'étendait en réalité jusqu'à Ugine et Talloires.</li>",
  "<li><strong>Les cinq enfants du seigneur</strong>&nbsp;: un père plaçant tous ses espoirs dans ses cinq rejetons.</li>",
  "<li><strong>Les cinq hameaux</strong>&nbsp;: chacun encore aujourd'hui groupé autour de sa chapelle. C'est peut-être l'hypothèse qui relie le plus étroitement le blason à l'histoire vivante du village.</li>",
  '</ul>',
  "<p>L'imagination a les pleins pouvoirs, mais les cinq chapelles pourraient bien être, à travers le blason, ce qui ancre le plus durablement Les Clefs dans son histoire.</p>",

  '<h3>Rédaction</h3>',
  '<p><em>Evelyne POYET-MOREUL</em></p>',
].join('')

type PageLike = {
  id: number
  slug: string
  title: string
  summary?: string | null
  content?: unknown
}

/** Détection stricte du mur de texte legacy : pas de titres, pas de listes, ≥ 1800 car. */
function isLegacyWallOfText(content: unknown): boolean {
  if (!content || typeof content !== 'object') return true
  let chars = 0
  let structured = 0
  const walk = (n: unknown): void => {
    if (!n) return
    if (Array.isArray(n)) {
      for (const x of n) walk(x)
      return
    }
    if (typeof n !== 'object') return
    const rec = n as Record<string, unknown>
    const type = rec.type
    if (type === 'heading' || type === 'list') structured++
    if (typeof rec.text === 'string') chars += rec.text.length
    if (rec.children) walk(rec.children)
    if (rec.root) walk(rec.root)
  }
  walk(content)
  return chars >= 1800 && structured === 0
}

async function main() {
  const force = process.argv.includes('--force')
  const payload = await getScriptPayload()

  const found = await payload.find({
    collection: 'pages',
    where: { slug: { equals: SLUG } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const doc = found.docs[0] as unknown as PageLike | undefined
  if (!doc) {
    console.error(`[seed-blason] Page ${SLUG} introuvable.`)
    process.exit(1)
    return
  }

  const actions: string[] = []
  const updates: Record<string, unknown> = { _status: 'published' }

  const isLegacy = isLegacyWallOfText(doc.content)
  if (isLegacy || force) {
    updates.content = htmlToLexical(CONTENT_HTML)
    actions.push(force && !isLegacy ? 'content réécrit (forcé)' : 'content restructuré')
  } else {
    actions.push('content conservé (déjà structuré)')
  }

  if (!doc.summary || !doc.summary.trim()) {
    updates.summary = SUMMARY
    actions.push('summary ajouté')
  } else {
    actions.push('summary conservé')
  }

  if (!doc.title || doc.title.trim() !== TITLE) {
    updates.title = TITLE
    actions.push('titre normalisé')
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
  console.error('[seed-blason] ERREUR :', e)
  process.exit(1)
})
