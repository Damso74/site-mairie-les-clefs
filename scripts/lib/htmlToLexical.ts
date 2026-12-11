/**
 * Convertisseur HTML → état Lexical (format Payload/@payloadcms/richtext-lexical).
 *
 * Supporte : <p>, <br>, <h2>-<h4>, <ul>/<ol>/<li>, <strong>/<b>, <em>/<i>, <a href>.
 * Le reste (images, tableaux, etc.) est ignoré du rendu mais les images sont
 * renvoyées séparément pour pouvoir être traitées par l'appelant.
 */
import type { Page } from '@/payload-types'

type RichStub = NonNullable<Page['content']>

type LexicalNode = Record<string, unknown>

const FORMAT_BOLD = 1
const FORMAT_ITALIC = 2

function textNode(text: string, format = 0): LexicalNode {
  return {
    type: 'text',
    detail: 0,
    format,
    mode: 'normal',
    style: '',
    text,
    version: 1,
  }
}

function linkNode(url: string, children: LexicalNode[]): LexicalNode {
  return {
    type: 'link',
    indent: 0,
    version: 3,
    format: '',
    direction: 'ltr',
    children,
    fields: {
      url,
      newTab: false,
      linkType: 'custom',
    },
  }
}

function listItemNode(children: LexicalNode[]): LexicalNode {
  return {
    type: 'listitem',
    indent: 0,
    format: '',
    version: 1,
    direction: 'ltr',
    children,
    value: 1,
  }
}

function listNode(items: LexicalNode[], tag: 'bullet' | 'number'): LexicalNode {
  return {
    type: 'list',
    indent: 0,
    format: '',
    version: 1,
    direction: 'ltr',
    listType: tag === 'bullet' ? 'bullet' : 'number',
    start: 1,
    tag: tag === 'bullet' ? 'ul' : 'ol',
    children: items,
  }
}

function paragraphNode(children: LexicalNode[]): LexicalNode {
  return {
    type: 'paragraph',
    indent: 0,
    format: '',
    version: 1,
    direction: 'ltr',
    children: children.length ? children : [textNode('')],
  }
}

function headingNode(tag: 'h2' | 'h3' | 'h4', children: LexicalNode[]): LexicalNode {
  return {
    type: 'heading',
    tag,
    indent: 0,
    format: '',
    version: 1,
    direction: 'ltr',
    children: children.length ? children : [textNode('')],
  }
}

/**
 * Parseur très simple et tolérant. Cherche les balises clés, ignore le reste.
 * Pas un vrai parser DOM — mais suffisant pour un site WordPress-like legacy.
 */
export function htmlToLexical(html: string): RichStub {
  const children: LexicalNode[] = []
  // Normalisation légère : on retire scripts/styles et on compacte.
  let src = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/\r/g, '')

  // Découpe en blocs au niveau paragraphe / liste / titre.
  const BLOCK_RE = /<(p|h2|h3|h4|ul|ol)([^>]*)>([\s\S]*?)<\/\1>/gi
  let m: RegExpExecArray | null
  while ((m = BLOCK_RE.exec(src)) !== null) {
    const tag = m[1].toLowerCase() as 'p' | 'h2' | 'h3' | 'h4' | 'ul' | 'ol'
    const inner = m[3]
    if (tag === 'p') {
      const c = parseInline(inner)
      if (c.length && hasNonEmptyText(c)) children.push(paragraphNode(c))
    } else if (tag === 'h2' || tag === 'h3' || tag === 'h4') {
      children.push(headingNode(tag, parseInline(inner)))
    } else {
      const items: LexicalNode[] = []
      const LI_RE = /<li[^>]*>([\s\S]*?)<\/li>/gi
      let li: RegExpExecArray | null
      while ((li = LI_RE.exec(inner)) !== null) {
        items.push(listItemNode(parseInline(li[1])))
      }
      if (items.length) {
        children.push(listNode(items, tag === 'ul' ? 'bullet' : 'number'))
      }
    }
  }

  // Si aucun bloc trouvé, fallback : un seul paragraphe avec le texte brut.
  if (children.length === 0) {
    const text = src.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
    if (text) children.push(paragraphNode([textNode(text)]))
  }

  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children,
    },
  } as RichStub
}

/** Parse le contenu d'un bloc inline (<p>, <li>, <h2>) : gère <strong>, <em>, <a>, <br>. */
function parseInline(html: string): LexicalNode[] {
  // Remplace <br> par un split point.
  const parts = html.split(/<br\s*\/?>/i)
  const out: LexicalNode[] = []
  parts.forEach((part, idx) => {
    if (idx > 0) out.push(textNode('\n'))
    walk(part, 0, out)
  })
  return out
}

function walk(html: string, baseFormat: number, out: LexicalNode[]) {
  // Itérateur simple : on cherche la prochaine balise connue.
  const RE = /<(strong|b|em|i|a)([^>]*)>([\s\S]*?)<\/\1>/i
  let rest = html
  while (true) {
    const m = rest.match(RE)
    if (!m || m.index === undefined) {
      if (rest) {
        const t = collapseText(rest)
        if (t) out.push(textNode(t, baseFormat))
      }
      return
    }
    const before = rest.slice(0, m.index)
    if (before) {
      const t = collapseText(before)
      if (t) out.push(textNode(t, baseFormat))
    }
    const tag = m[1].toLowerCase()
    const inner = m[3]
    if (tag === 'a') {
      const hrefRaw = m[2].match(/href=['"]([^'"]+)['"]/i)?.[1]
      const href = sanitizeHref(hrefRaw)
      const inner2: LexicalNode[] = []
      walk(inner, baseFormat, inner2)
      if (inner2.length) {
        if (href) {
          out.push(linkNode(href, inner2))
        } else {
          // Lien invalide → on conserve juste le texte pour ne pas perdre le contenu.
          for (const n of inner2) out.push(n)
        }
      }
    } else {
      const add = tag === 'strong' || tag === 'b' ? FORMAT_BOLD : FORMAT_ITALIC
      walk(inner, baseFormat | add, out)
    }
    rest = rest.slice(m.index + m[0].length)
  }
}

/**
 * Version de nettoyage des segments texte adjacents à des balises inline :
 * supprime les balises résiduelles et compacte les espaces, mais **conserve
 * un espace de bord** s'il existe, pour ne pas coller un texte à un `<strong>`
 * adjacent. Les segments 100 % whitespace sont normalisés à un seul espace.
 */
function collapseText(s: string): string {
  const stripped = s.replace(/<[^>]+>/g, ' ')
  if (!stripped.trim()) return /\s/.test(stripped) ? ' ' : ''
  const hasLead = /^\s/.test(stripped)
  const hasTrail = /\s$/.test(stripped)
  const core = stripped.replace(/\s+/g, ' ').trim()
  return `${hasLead ? ' ' : ''}${core}${hasTrail ? ' ' : ''}`
}

/** Retourne une URL utilisable ou null si invalide pour Lexical. */
function sanitizeHref(raw: string | undefined): string | null {
  if (!raw) return null
  const h = raw.trim()
  if (!h || h.startsWith('#')) return null
  // mailto:<truc> avec au moins un @ valide
  if (h.toLowerCase().startsWith('mailto:')) {
    const addr = h.slice(7).trim()
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addr) ? `mailto:${addr}` : null
  }
  // tel:<truc> : retire encodages / espaces ; garde seulement chiffres et +
  if (h.toLowerCase().startsWith('tel:')) {
    const digits = h.slice(4).replace(/[%20\s().\-]/g, '').replace(/%20/gi, '')
    const clean = digits.replace(/[^\d+]/g, '')
    return clean.length >= 6 ? `tel:${clean}` : null
  }
  if (/^https?:\/\//i.test(h)) return h
  if (h.startsWith('/')) return h
  // URLs relatives legacy (../page/foo)
  if (h.startsWith('../') || h.startsWith('./')) {
    try {
      return new URL(h, 'https://www.mairiedesclefs.fr/nouvelle/').toString()
    } catch {
      return null
    }
  }
  return null
}

function hasNonEmptyText(nodes: LexicalNode[]): boolean {
  for (const n of nodes) {
    if (typeof n.text === 'string' && n.text.trim()) return true
    if (Array.isArray(n.children) && hasNonEmptyText(n.children as LexicalNode[])) return true
  }
  return false
}
