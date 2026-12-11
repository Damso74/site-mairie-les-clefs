/**
 * Utilitaires de normalisation + matching tolérant pour l'import legacy.
 *
 * Règle : on compare sur des jeux de "tokens" (accents supprimés, minuscules,
 * séparateurs unifiés), avec un scoring par intersection de tokens.
 */

/** Normalise une chaîne pour comparaison : lower, sans accents, tokens alphanum. */
export function tokenize(s: string): string[] {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter((t) => t.length >= 2)
}

/** Tokens utiles : on jette les mots outils fréquents côté noms / slugs. */
const STOP = new Set([
  'des',
  'les',
  'clefs',
  'lesclefs',
  'mairie',
  'commune',
  'aravis',
  'haute',
  'savoie',
  'france',
  'association',
])

export function tokensForMatch(s: string): Set<string> {
  return new Set(tokenize(s).filter((t) => !STOP.has(t)))
}

/** Score d'intersection tokens (0..1). 1 = tous les tokens communs. */
export function matchScore(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0
  let inter = 0
  for (const t of a) if (b.has(t)) inter++
  return inter / Math.min(a.size, b.size)
}

/**
 * Cherche le meilleur candidat d'une liste pour une cible.
 * Retourne le candidat ET son score.
 * Seuil par défaut : 0.5 (au moins la moitié des tokens en commun).
 */
export function pickBestMatch<T>(
  target: string,
  candidates: readonly T[],
  keyFn: (c: T) => string,
  minScore = 0.5,
): { match: T; score: number } | null {
  const tTokens = tokensForMatch(target)
  let best: { match: T; score: number } | null = null
  for (const c of candidates) {
    const s = matchScore(tTokens, tokensForMatch(keyFn(c)))
    if (s >= minScore && (!best || s > best.score)) {
      best = { match: c, score: s }
    }
  }
  return best
}
