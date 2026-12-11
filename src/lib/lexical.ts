/**
 * Helpers de lecture côté front pour les champs richText Payload (Lexical).
 *
 * Les scripts d'import posent des "stubs" : un paragraphe unique contenant
 * un texte comme "Fiche importée depuis ..." ou "Stub phase 3 ...".
 * Ces helpers permettent d'ignorer ces stubs au rendu public pour ne pas
 * polluer une fiche avec du texte d'import.
 */

const STUB_PATTERNS = [
  /^stub phase/i,
  /^fiche import[ée]e/i,
  /^commission import[ée]e/i,
  /^association import[ée]e/i,
  /^document import[ée]e? automatiquement/i,
  /^événement import[ée] depuis/i,
  /^hub documentaire/i,
  /^point d'?entr[ée]e agenda/i,
  /^contenu à reprendre depuis le site legacy/i,
]

/**
 * Retourne true si le contenu Lexical est nul, vide ou un stub d'import.
 * Utile pour conditionner un affichage : `hasRealBio = !isLexicalStub(elu.bio)`.
 */
export function isLexicalStub(data: unknown): boolean {
  if (!data || typeof data !== 'object') return true
  const text = extractText(data)
  if (!text) return true
  return STUB_PATTERNS.some((re) => re.test(text))
}

/** Concat brut du texte d'un état Lexical (best-effort, borné à 200 chars). */
function extractText(data: unknown): string {
  try {
    const root = (data as { root?: { children?: unknown[] } }).root
    if (!root?.children) return ''
    const out: string[] = []
    walk(root.children, out)
    return out.join(' ').trim().slice(0, 200)
  } catch {
    return ''
  }
}

function walk(nodes: unknown[], out: string[]) {
  for (const n of nodes) {
    if (!n || typeof n !== 'object') continue
    const node = n as { type?: string; text?: string; children?: unknown[] }
    if (typeof node.text === 'string') out.push(node.text)
    if (Array.isArray(node.children)) walk(node.children, out)
  }
}
