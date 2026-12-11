/**
 * Restructure la page « Histoire des Clefs » (slug: histoire, publicPath: /village/histoire).
 *
 * Objectif : conserver fidèlement le texte officiel (rédaction historique
 * communale reprise du site legacy) tout en uniformisant la hiérarchie des
 * titres et en corrigeant les micro-collures typographiques héritées de
 * l'import HTML automatique.
 *
 * Modifications par rapport au contenu actuellement en base :
 *  - ajout d'un H2 d'ouverture « À la rencontre des Clertains »
 *  - promotion des sous-sections en H2 (Monuments / Chapelles / Fours /
 *    Moulins / Maires) pour harmoniser avec le blason
 *  - correction des espaces manquantes sur le paragraphe démographique
 *  - ajout d'une signature discrète « Rédaction historique communale »
 *
 * NON DESTRUCTIF par défaut :
 *  - on ne réécrit que si le contenu actuel correspond à la forme importée
 *    automatiquement (détection structurelle).
 *  - `--force` permet de réécrire dans tous les cas.
 *  - `summary`, `heroImage`, `gallery` et `migrationNote` ne sont jamais
 *    touchés — ils ont été enrichis manuellement ou par d'autres scripts.
 *
 * Source : https://mairiedesclefs.fr/page/histoire (rédaction d'origine
 * conservée côté Mairie des Clefs, reprise intégralement).
 */
import { htmlToLexical } from '../lib/htmlToLexical'
import { getScriptPayload } from '../lib/payloadScript'

const SLUG = 'histoire'
const TITLE = 'Histoire des Clefs'

// NB : htmlToLexical ne décode pas les entités HTML. On utilise donc
// directement le caractère U+00A0 (espace insécable) dans les gabarits
// HTML ci-dessous, plutôt que l'entité HTML équivalente qui s'afficherait
// telle quelle côté site.

/**
 * Contenu HTML → Lexical. Hiérarchie :
 *   H2 À la rencontre des Clertains
 *   H2 Une population mouvante
 *   H2 Quelques monuments
 *   H2 Les chapelles rurales
 *   H2 D'anciens fours banaux
 *   H2 Des moulins
 *   H2 Maires depuis 1860
 *   H3 Rédaction (signature)
 *
 * Le fond rédactionnel reprend fidèlement le texte publié sur le site legacy.
 */
const CONTENT_HTML = [
  '<h2>À la rencontre des Clertains</h2>',
  "<p>Ancien chef-lieu de mandement féodal à 3 km au sud de Thônes, <strong>Les Clefs</strong> est un nom éponyme de sa famille noble, qui partageait le pouvoir sur les vallées de Thônes avec les comtes de Genève. Ces deux camps ont bâti chacun leur propre château sur un éperon rocheux, entre le Fier et le Pecherel (ou Chamfrey). Devenue chef-lieu d'une commune portant le même nom, elle est désormais notée <strong>Les CLEFS</strong>, accentuant le sens de verrou et évoquant une « claie ».</p>",
  "<p>Ce lieu fut accessible dès le Moyen Âge par un pont d'une arche très bombée franchissant l'impétueux Fier venant de Manigod, frappé alors d'un péage — aujourd'hui dit <em>Pont romain</em>. L'ensemble des terres se répartit sur trois secteurs distincts très pentus : le coteau ouest du plateau de Beauregard avec les Éclettes et les Pohëts ; le versant ouest du mont Sulens avec La Chat, Le Veuillet et La Frasse ; le côté est du massif de la Tournette avec Montisbrand, Belchamp et les Grangettes. Son plus gros hameau, <strong>Le Cropt</strong>, n'a pu choisir : il est installé dans le seul endroit plat entre les deux derniers secteurs. Et tout cela sur 1 700 hectares, dont pas mal de bois et quelques alpages.</p>",

  '<h2>Une population mouvante</h2>',
  "<p>La population, les <em>Clertains</em>, passe de 860 en 1561 à 480 en 1756, pour remonter à 700 en 1800, avec une apogée de 760 en 1848. Elle s'amoindrit ensuite de plus en plus : 600 en 1900, 400 en 1936. On eut à déplorer la mort de 30 poilus en 14-18 sur 520 habitants. L'hémorragie s'arrête en 1975 avec 300 âmes ; l'augmentation redémarre gentiment avec 480 en l'an 2000 pour atteindre environ 600 personnes de nos jours.</p>",
  "<p>Ces fluctuations sont dues à des pestes (1580, 1630), à des départs vers les lieux de colportage d'étoffes et aux itinéraires de ramonage — surtout dans le quart nord-est de la France, sans esprit de retour. À partir de 1860 (rattachement de la Savoie), ce sera plutôt Paris, puis quelques-uns en Algérie (1880), et un gros exode rural vers l'avant-pays annécien plus récemment.</p>",

  '<h2>Quelques monuments</h2>',
  '<ul>',
  "<li>le <strong>château dernier</strong>, côté est du promontoire du chef-lieu, appartenant depuis l'an mil aux nobles des Clets (devenus barons en 1569). Fort endommagé par les siècles, il n'en subsiste en 1730 qu'un corps de bâtiment orienté nord-sud ; il sera remanié totalement sens est-ouest par les notaires Dépommier, puis occupé par Monsieur Lansard. La commune l'a racheté récemment pour l'aménager en appartements.</li>",
  "<li>la <strong>maison forte du Marest</strong>, sur un tertre, est aujourd'hui remplacée par la nouvelle église de 1830. On rappelle que l'ancienne, également dédiée à Saint Nicolas, était dans le cimetière actuel.</li>",
  "<li>le <strong>château « premier »</strong> (dans le temps), aux comtes de Genève puis, dès 1394, de Genevois, est construit quelques années après le précédent, plus au sud de ce même promontoire. Il serait tombé en désuétude avant 1540, avec une tour encore mentionnée en 1730 à l'emplacement de la petite école, au carrefour.</li>",
  "<li>l'<strong>église de style baroque</strong>, inaugurée en 1833, assez imposante, maintes fois restaurée — dont son accès récemment.</li>",
  '</ul>',

  '<h2>Les chapelles rurales</h2>',
  '<p>Elles s\'éparpillent dans de beaux herbages :</p>',
  '<ul>',
  "<li>au <strong>Cropt</strong>, de 1658, pour Notre-Dame de l'Assomption, restaurée vers 1990 ;</li>",
  "<li>aux <strong>Pohëts</strong>, de 1697, édifiée sur une ancienne par les Binvignat, sous le vocable de Saint Claude ;</li>",
  "<li>aux <strong>Envers des Clefs</strong>, sur terrain privé, commandée en 1822 par le chanoine Betemps originaire du hameau, pour honorer Saint François de Sales ;</li>",
  "<li>à <strong>La Frasse</strong>, en 1835, dédiée à la Visitation de la Sainte Vierge, par le chanoine à Chambéry Dépommier, né à cet emplacement ; restaurée après la tempête de 1999 ;</li>",
  "<li>à <strong>Montisbrand</strong>, édifiée en 1899, petite chapelle dite à Sainte Madeleine.</li>",
  '</ul>',

  "<h2>D'anciens fours banaux</h2>",
  "<p>Répartis dans divers hameaux, restent opérationnels ceux du <strong>Cropt</strong>, des <strong>Pohëts</strong> et de <strong>Montisbrand</strong>. D'autres étaient privés : au Péru (Cropt, chez Pichollet), à Novallet (Lachat), aux Éclettes dans une maison et au chef-lieu (chez Cuillery).</p>",

  '<h2>Des moulins</h2>',
  "<p>Ils eurent leur heure de gloire : à <strong>Pecherat</strong> (celui du Comte), à <strong>Fier</strong> (celui des nobles des Clets), au <strong>Cropt</strong> (celui des nobles du Marest). Ils ont été presque tous transformés en scierie dès 1890. Au Cropt, la scie était dans le village, vers chez Monsieur Burgat, avec un réservoir un peu plus en amont.</p>",

  '<h2>Maires depuis 1860</h2>',
  '<ul>',
  '<li>1849 — Aimé SYLVESTRE JACQUEMOUD</li>',
  '<li>1870 — Julien RUFFON</li>',
  '<li>1881 — Victor GAY</li>',
  '<li>1888 — Cyprien GAY (son frère)</li>',
  '<li>1900 — Louis BINVIGNAT</li>',
  '<li>1909 — Éloi CUILLERY</li>',
  '<li>1925 — Joseph CURT</li>',
  '<li>1944 — Raymond MARTIN</li>',
  '<li>1953 — Camille BINVIGNAT</li>',
  '<li>1965 — Louis CUILLERY</li>',
  '<li>1988 — Paul GERFAUX</li>',
  '<li>2001 — Martial LANDAIS</li>',
  '<li>2020 — Sébastien BRIAND</li>',
  '</ul>',

  '<h3>Rédaction</h3>',
  '<p><em>Rédaction historique communale — Mairie des Clefs. Texte repris du site officiel de la commune.</em></p>',
].join('')

type PageLike = {
  id: number
  slug: string
  title: string
  summary?: string | null
  content?: unknown
}

/**
 * Détection heuristique du contenu « import legacy » :
 *   - pas de H2 (le legacy ne sort que des H3)
 *   - ou très peu de structure pour > 2000 caractères
 */
function isImportedShape(content: unknown): boolean {
  if (!content || typeof content !== 'object') return true
  let chars = 0
  let h2 = 0
  let h3 = 0
  let lists = 0
  const walk = (n: unknown): void => {
    if (!n) return
    if (Array.isArray(n)) {
      for (const x of n) walk(x)
      return
    }
    if (typeof n !== 'object') return
    const rec = n as Record<string, unknown>
    if (rec.type === 'heading') {
      if (rec.tag === 'h2') h2++
      else if (rec.tag === 'h3') h3++
    }
    if (rec.type === 'list') lists++
    if (typeof rec.text === 'string') chars += rec.text.length
    if (rec.children) walk(rec.children)
    if (rec.root) walk(rec.root)
  }
  walk(content)
  // Cas typique observé : ~3500 car., 0 H2, quelques H3, peu de listes formelles.
  return h2 === 0 && chars > 1500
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
    console.error(`[seed-histoire] Page ${SLUG} introuvable.`)
    process.exit(1)
    return
  }

  const actions: string[] = []
  const updates: Record<string, unknown> = { _status: 'published' }

  const isImported = isImportedShape(doc.content)
  if (isImported || force) {
    updates.content = htmlToLexical(CONTENT_HTML)
    actions.push(force && !isImported ? 'content réécrit (forcé)' : 'content restructuré')
  } else {
    actions.push('content conservé (déjà structuré)')
  }

  if (!doc.title || doc.title.trim() !== TITLE) {
    updates.title = TITLE
    actions.push('titre normalisé')
  }

  // summary, heroImage, gallery, migrationNote : volontairement non touchés.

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
  console.error('[seed-histoire] ERREUR :', e)
  process.exit(1)
})
