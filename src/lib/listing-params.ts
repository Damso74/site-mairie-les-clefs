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

function parseYear(year?: string) {
  return year && /^[1-9]\d{3}$/.test(year) ? Number(year) : null
}

export function parseDocumentSearch(params: DocumentSearchParams) {
  return {
    page: parsePage(params.page),
    year: parseYear(firstValue(params.year)),
    q: firstValue(params.q)?.trim() || null,
  }
}

/** Une année sans résultat reste visible et peut être retirée sans perdre les autres filtres. */
export function documentYearOptions(
  years: Array<{ year: number; count: number }>,
  activeYear?: number | null,
) {
  if (!activeYear || years.some(({ year }) => year === activeYear)) return years
  return [...years, { year: activeYear, count: 0 }].sort((a, b) => b.year - a.year)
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

/** Les sélecteurs affichés et le texte en cours de frappe forment une seule requête. */
export function documentFormParams(fields: FormData, q: string) {
  const type = fields.get('type')
  const year = fields.get('year')
  return documentFilterParams({
    type: typeof type === 'string' ? type : null,
    year: typeof year === 'string' ? parseYear(year) : null,
    q,
  })
}

/** Un ancien lien peut viser une page disparue. La page 1 affiche aussi l'état vide. */
export function isPageOutOfRange(page: number, totalPages: number) {
  return page > 1 && page > totalPages
}
