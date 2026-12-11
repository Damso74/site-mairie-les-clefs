import type { Where } from 'payload'

import type { Document } from '@/payload-types'
import { getPayloadInstance } from '@/lib/payload'

export type DocumentType = NonNullable<Document['documentType']>

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  urbanisme: 'Urbanisme',
  arrete_maire: 'Arrêté du maire',
  conseil_municipal: 'Conseil municipal',
  brochure: 'Brochure',
  convocation: 'Convocation',
  autre: 'Autre',
}

export const DOCUMENT_TYPE_ORDER: DocumentType[] = [
  'urbanisme',
  'arrete_maire',
  'conseil_municipal',
  'brochure',
  'convocation',
  'autre',
]

export function isDocumentType(value: unknown): value is DocumentType {
  return (
    typeof value === 'string' &&
    (DOCUMENT_TYPE_ORDER as string[]).includes(value)
  )
}

/** Etiquette lisible pour un type (fallback = valeur brute). */
export function documentTypeLabel(type: string | null | undefined): string | null {
  if (!type) return null
  if (isDocumentType(type)) return DOCUMENT_TYPE_LABELS[type]
  return type
}

type FindOptions = {
  type?: DocumentType | null
  year?: number | null
  /** Recherche plein texte (like, case-insensitive) sur le titre. */
  q?: string | null
  page?: number
  limit?: number
  /** Tri par défaut : année desc puis date desc. */
  sort?: string | string[]
}

/** Listing paginé, trié, filtré par type et/ou année, avec recherche sur le titre. */
export async function findDocuments({
  type,
  year,
  q,
  page = 1,
  limit = 24,
  sort = ['-sourceYear', '-publishedAt', 'title'],
}: FindOptions) {
  const payload = await getPayloadInstance()
  const and: Where[] = [{ _status: { equals: 'published' } }]
  if (type) and.push({ documentType: { equals: type } })
  if (year) and.push({ sourceYear: { equals: year } })
  const qTrim = q?.trim()
  if (qTrim) and.push({ title: { like: qTrim } })

  return payload.find({
    collection: 'documents',
    where: { and },
    sort,
    limit,
    page,
    depth: 1,
  })
}

export async function findDocumentBySlug(slug: string) {
  const payload = await getPayloadInstance()
  const res = await payload.find({
    collection: 'documents',
    where: {
      and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }],
    },
    limit: 1,
    depth: 1,
  })
  return res.docs[0] ?? null
}

/**
 * Liste des années disponibles pour un type donné, avec compteur. Triées desc.
 * Utile pour afficher un filtre rapide par année en haut de la page listing.
 */
export async function findDocumentYears(
  type?: DocumentType | null,
): Promise<Array<{ year: number; count: number }>> {
  const payload = await getPayloadInstance()
  const and: Where[] = [{ _status: { equals: 'published' } }]
  if (type) and.push({ documentType: { equals: type } })

  const res = await payload.find({
    collection: 'documents',
    where: { and },
    limit: 10000,
    pagination: false,
    depth: 0,
    select: { sourceYear: true } as never,
  })
  const counts = new Map<number, number>()
  for (const d of res.docs) {
    const y = (d as unknown as { sourceYear?: number | null }).sourceYear
    if (typeof y === 'number') {
      counts.set(y, (counts.get(y) ?? 0) + 1)
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([year, count]) => ({ year, count }))
}

/** Regroupe un ensemble de documents par `sourceYear`, années desc, docs triés alpha. */
export function groupByYear(
  docs: Document[],
): Array<{ year: number | null; docs: Document[] }> {
  const groups = new Map<number | 'none', Document[]>()
  for (const d of docs) {
    const key = typeof d.sourceYear === 'number' ? d.sourceYear : 'none'
    const arr = groups.get(key) ?? []
    arr.push(d)
    groups.set(key, arr)
  }
  const ordered = [...groups.entries()].sort((a, b) => {
    if (a[0] === 'none') return 1
    if (b[0] === 'none') return -1
    return (b[0] as number) - (a[0] as number)
  })
  return ordered.map(([year, list]) => ({
    year: year === 'none' ? null : (year as number),
    docs: list.sort((a, b) => a.title.localeCompare(b.title, 'fr')),
  }))
}
