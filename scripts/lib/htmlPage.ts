/**
 * Parseur générique pour les pages legacy (page, démarche, association, commission).
 *
 * Structure typique du site legacy :
 *   <section>
 *     <div class='container'>
 *       <div class='row'>
 *         <div class='col-md-12 text-center'>
 *           <h1>Titre<span>Sous-titre catégorie</span></h1>
 *         </div>
 *       </div>
 *       <div class='row'>
 *         <div class='col-md-12'> ... contenu principal ... </div>
 *         -- ou --
 *         <div class='col-md-8'> ... contenu ... </div>
 *         <aside class='col-md-4'> ... sidebar contact ... </aside>
 *       </div>
 *     </div>
 *   </section>
 */

export type ParsedPage = {
  title?: string
  subtitle?: string
  bodyHtml?: string
  asideHtml?: string
  summary?: string
}

const STRIP_PREFIX =
  /^Mairie des Clefs\s*-\s*Commune[^-]+-\s*[^-]+-\s*(?:Nouvelle|Démarche|Commission|Association|Page)?\s*-?\s*/i

function cleanTitle(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, ' ')
    .replace(STRIP_PREFIX, '')
    .replace(/&[a-z]+;/g, (m) => decodeEntity(m))
    .replace(/\s+/g, ' ')
    .trim()
}

function decodeEntity(s: string): string {
  const map: Record<string, string> = {
    '&nbsp;': ' ',
    '&amp;': '&',
    '&quot;': '"',
    '&eacute;': 'é',
    '&egrave;': 'è',
    '&ecirc;': 'ê',
    '&euml;': 'ë',
    '&agrave;': 'à',
    '&acirc;': 'â',
    '&auml;': 'ä',
    '&ocirc;': 'ô',
    '&ouml;': 'ö',
    '&ucirc;': 'û',
    '&uuml;': 'ü',
    '&ccedil;': 'ç',
    '&Eacute;': 'É',
    '&Egrave;': 'È',
    '&Ocirc;': 'Ô',
    '&rsquo;': '’',
    '&lsquo;': '‘',
    '&laquo;': '«',
    '&raquo;': '»',
    '&times;': '×',
    '&hellip;': '…',
    '&ndash;': '–',
    '&mdash;': '—',
  }
  return map[s] ?? s
}

export function decodeHtmlEntities(s: string): string {
  return s.replace(/&[a-zA-Z]+;/g, (m) => decodeEntity(m))
}

function metaContent(html: string, key: string): string | undefined {
  const isName = key === 'description' || key === 'keywords'
  const re = isName
    ? new RegExp(`<meta\\s+name=['"]${key}['"][^>]*content=['"]([^'"]+)['"]`, 'i')
    : new RegExp(`<meta[^>]+property=['"]${key}['"][^>]*content=['"]([^'"]+)['"]`, 'i')
  const m = html.match(re)
  return m?.[1]?.trim()
}

/** Extrait un <h1>…</h1> et son éventuel <span> intérieur (sous-titre / catégorie). */
function extractHeading(html: string): { title?: string; subtitle?: string } {
  const m = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)
  if (!m) return {}
  const inner = m[1]
  const spanMatch = inner.match(/<span[^>]*>([\s\S]*?)<\/span>/i)
  const subtitle = spanMatch ? cleanTitle(spanMatch[1]) : undefined
  const titleRaw = spanMatch ? inner.replace(spanMatch[0], '') : inner
  return {
    title: cleanTitle(titleRaw),
    subtitle: subtitle && subtitle !== 'undefined' ? subtitle : undefined,
  }
}

/**
 * Renvoie le contenu principal : premier `<div class='...col-md-8...'>` ou
 * `<div class='...col-md-12...'>` qui contient au moins un <p>, rencontré
 * APRÈS le h1 de la page.
 */
function extractMainBody(html: string): { body?: string; aside?: string } {
  const afterH1 = sliceAfterH1(html)
  // col-md-8 prioritaire (page avec sidebar), sinon col-md-12.
  let body = findDivContent(afterH1, /col-md-8(?![0-9])/i)
  if (!body) body = findDivContent(afterH1, /col-md-12(?![0-9])/i)
  const aside = findAsideContent(afterH1)
  return { body, aside }
}

function sliceAfterH1(html: string): string {
  const idx = html.search(/<h1[^>]*>/i)
  if (idx === -1) return html
  // on repart à la fin du h1 fermant
  const endH1 = html.indexOf('</h1>', idx)
  return endH1 === -1 ? html.slice(idx) : html.slice(endH1 + 5)
}

function findDivContent(html: string, classRe: RegExp): string | undefined {
  // On cherche successivement chaque <div class='… col-md-X …'> et on renvoie
  // le premier dont le contenu n'est pas uniquement un breadcrumb.
  const openRe = new RegExp(`<div[^>]+class=['"][^'"]*${classRe.source}[^'"]*['"][^>]*>`, 'gi')
  let m: RegExpExecArray | null
  while ((m = openRe.exec(html)) !== null) {
    const start = m.index + m[0].length
    const body = readBalanced(html, start, 'div')
    if (!body) continue
    // Skip si c'est un breadcrumb ou juste un <ol class="breadcrumb">
    const clean = body.replace(/\s+/g, ' ').trim()
    if (/^<ol\s+class=['"][^'"]*breadcrumb[^'"]*['"]/i.test(clean)) continue
    // Skip si < 60 chars de texte utile (en retirant les tags).
    const text = clean.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
    if (text.length < 40) continue
    return body
  }
  return undefined
}

function findAsideContent(html: string): string | undefined {
  const m = html.match(/<aside[^>]*>/i)
  if (!m || m.index === undefined) return undefined
  const start = m.index + m[0].length
  return readBalanced(html, start, 'aside')
}

/**
 * Lit le HTML à partir de `start` jusqu'au </tag> fermant de plus haut niveau,
 * en gérant les imbrications <tag>...</tag>.
 */
function readBalanced(html: string, start: number, tag: string): string | undefined {
  const openRe = new RegExp(`<${tag}\\b`, 'gi')
  const closeRe = new RegExp(`</${tag}>`, 'gi')
  openRe.lastIndex = start
  closeRe.lastIndex = start
  let depth = 1
  let i = start
  while (i < html.length) {
    openRe.lastIndex = i
    closeRe.lastIndex = i
    const open = openRe.exec(html)
    const close = closeRe.exec(html)
    if (!close) return undefined
    if (open && open.index < close.index) {
      depth++
      i = open.index + open[0].length
    } else {
      depth--
      if (depth === 0) return html.slice(start, close.index)
      i = close.index + close[0].length
    }
  }
  return undefined
}

/** Nettoyage superficiel d'un fragment HTML (vire wrappers bootstrap). */
function cleanFragment(html: string): string {
  return html
    .replace(/<\/?(div|section|article|header|aside|nav)[^>]*>/gi, '')
    .replace(/\s+(class|style|width|height|align|border)=['"][^'"]*['"]/gi, '')
    .replace(/<i[^>]*class=[^>]*><\/i>/gi, '') // retire icônes font-awesome vides
    .replace(/\s+/g, ' ')
    .trim()
}

/** Première phrase, max ~200 chars, pour servir de summary/excerpt. */
function toSummary(bodyHtml: string): string {
  const text = decodeHtmlEntities(bodyHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())
  if (!text) return ''
  const m = text.match(/^(.{30,220}?[.!?])(\s|$)/)
  return (m?.[1] ?? text.slice(0, 200)).trim()
}

export function parseLegacyPageHtml(html: string): ParsedPage {
  const heading = extractHeading(html)
  const { body, aside } = extractMainBody(html)
  const bodyClean = body ? decodeHtmlEntities(cleanFragment(body)) : undefined
  const asideClean = aside ? decodeHtmlEntities(cleanFragment(aside)) : undefined
  const titleFromOg = cleanTitle(metaContent(html, 'og:title') ?? '')
  const title = heading.title && heading.title.length > 2 ? heading.title : titleFromOg || undefined
  return {
    title,
    subtitle: heading.subtitle,
    bodyHtml: bodyClean,
    asideHtml: asideClean,
    summary: bodyClean ? toSummary(bodyClean) : undefined,
  }
}
