// Next fournit un tableau pour les paramètres répétés. Comme URLSearchParams.get,
// on retient la première valeur, y compris si elle est vide.
export type SearchParam = string | string[] | undefined

export function firstValue(value: SearchParam) {
  return Array.isArray(value) ? value[0] : value
}

export function parsePage(value: SearchParam): number {
  const raw = firstValue(value)
  if (!raw || !/^\d+$/.test(raw)) return 1
  const page = Number(raw)
  return Number.isSafeInteger(page) && page > 0 ? page : 1
}

export type DocumentSearchParams = {
  page?: SearchParam
  year?: SearchParam
  q?: SearchParam
}

export function parseDocumentSearch(params: DocumentSearchParams) {
  const year = firstValue(params.year)
  return {
    page: parsePage(params.page),
    year: year && /^[1-9]\d{3}$/.test(year) ? Number(year) : null,
    q: firstValue(params.q)?.trim() || null,
  }
}

/** Une modification des filtres repart toujours en première page. */
export function documentFilterParams(filters: {
  type?: string | null
  year?: number | null
  q?: string | null
}) {
  const params = new URLSearchParams()
  if (filters.type) params.set('type', filters.type)
  if (filters.year) params.set('year', String(filters.year))
  const q = filters.q?.trim()
  if (q) params.set('q', q)
  return params
}

/** Un ancien lien peut viser une page disparue. La page 1 affiche aussi l'état vide. */
export function isPageOutOfRange(page: number, totalPages: number) {
  return page > 1 && page > totalPages
}
