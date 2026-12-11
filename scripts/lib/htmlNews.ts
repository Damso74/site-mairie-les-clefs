/**
 * Parseur HTML des pages `/nouvelle/...` du site legacy.
 *
 * Retourne titre propre, image de couverture (og:image) et body HTML simplifié
 * (uniquement les sections éditoriales, sans menu/footer/wrappers).
 */

export type ParsedNews = {
  title?: string
  heroImageUrl?: string
  eventRange?: string
  bodyHtml?: string
  excerpt?: string
}

const STRIP_PREFIX = /^Mairie des Clefs\s*-\s*Commune[^-]+-\s*[^-]+-\s*Nouvelle\s*-\s*/i

function cleanTitle(raw: string): string {
  return raw.replace(STRIP_PREFIX, '').replace(/\s+/g, ' ').trim()
}

function metaContent(html: string, key: 'og:title' | 'og:image' | 'description'): string | undefined {
  // og:*  → property="…"   ;   description → name="…"
  const re =
    key === 'description'
      ? /<meta\s+name=['"]description['"][^>]*content=['"]([^'"]+)['"]/i
      : new RegExp(`<meta[^>]+property=['"]${key}['"][^>]*content=['"]([^'"]+)['"]`, 'i')
  const m = html.match(re)
  return m?.[1]?.trim()
}

/** Extrait tous les blocs <section class='…light-color…'> / <section class='…main-color…'>.  */
function extractContentSections(html: string): string[] {
  const sections: string[] = []
  const re = /<section[^>]*class=['"][^'"]*(?:light-color|main-color)[^'"]*['"][^>]*>([\s\S]*?)<\/section>/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(html)) !== null) {
    sections.push(m[1])
  }
  return sections
}

/** Nettoie un fragment HTML : retire wrappers bootstrap, classes, whitespace excessif. */
function cleanHtmlFragment(raw: string): string {
  return raw
    // retire divs wrappers mais garde le contenu
    .replace(/<\/?div[^>]*>/gi, '')
    // retire classes / attributs hors href/src/alt
    .replace(/\s+(class|style|width|height|align|border)="[^"]*"/gi, '')
    .replace(/\s+(class|style|width|height|align|border)='[^']*'/gi, '')
    // enlève les ../../ des src relatifs (on les résoudra côté client si besoin)
    .replace(/src=(['"])\.\.\/\.\.\//g, 'src=$1/')
    // supprime les balises <img> inline qui pointent vers des fichiers non téléchargés (à reposer manuellement si besoin)
    // → on les conserve sous forme de lien cliquable propre
    .replace(/\s+/g, ' ')
    .trim()
}

/** Convertit les entités HTML françaises courantes en caractères. */
export function decodeEntities(s: string): string {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&eacute;/g, 'é')
    .replace(/&egrave;/g, 'è')
    .replace(/&ecirc;/g, 'ê')
    .replace(/&agrave;/g, 'à')
    .replace(/&acirc;/g, 'â')
    .replace(/&ocirc;/g, 'ô')
    .replace(/&ucirc;/g, 'û')
    .replace(/&ccedil;/g, 'ç')
    .replace(/&Eacute;/g, 'É')
    .replace(/&rsquo;/g, '’')
    .replace(/&lsquo;/g, '‘')
    .replace(/&laquo;/g, '«')
    .replace(/&raquo;/g, '»')
    .replace(/&times;/g, '×')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&hellip;/g, '…')
}

/** Génère un excerpt lisible : première phrase, max ~200 chars. */
function toExcerpt(bodyHtml: string): string {
  const text = decodeEntities(
    bodyHtml
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
  )
  if (!text) return ''
  // Coupe à la 1re ponctuation forte (. ! ?) ou 200 chars.
  const m = text.match(/^(.{30,220}?[.!?])(\s|$)/)
  const short = m?.[1] ?? text.slice(0, 200)
  return short.trim()
}

export function parseLegacyNewsHtml(html: string): ParsedNews {
  const ogTitle = metaContent(html, 'og:title')
  const ogImage = metaContent(html, 'og:image')

  // Dernier section light-color = body éditorial (après le hero et la date).
  const sections = extractContentSections(html).map(cleanHtmlFragment).filter(Boolean)
  // Heuristique : on garde les sections contenant au moins un <p>.
  const editorial = sections.filter((s) => /<p[\s>]/i.test(s))
  const bodyHtml = editorial.length ? editorial[editorial.length - 1] : undefined

  // Date / période events : h2 dans section main-color.
  let eventRange: string | undefined
  for (const s of sections) {
    const m = s.match(/<h2[^>]*>([^<]+)<\/h2>/i)
    if (m && /^Du\s/i.test(m[1])) {
      eventRange = decodeEntities(m[1].trim())
      break
    }
  }

  return {
    title: ogTitle ? cleanTitle(ogTitle) : undefined,
    heroImageUrl: ogImage,
    eventRange,
    bodyHtml: bodyHtml ? decodeEntities(bodyHtml) : undefined,
    excerpt: bodyHtml ? toExcerpt(bodyHtml) : undefined,
  }
}
