import { DocumentFilterBar } from '@/components/site/DocumentFilterBar'
import { DocumentListSection } from '@/components/site/DocumentListSection'
import {
  FilterPendingOverlay,
  FilterTransitionProvider,
} from '@/components/site/FilterTransition'
import { PageHero } from '@/components/site/PageHero'
import { Section } from '@/components/ui/section'
import {
  DOCUMENT_TYPE_LABELS,
  DOCUMENT_TYPE_ORDER,
  findDocumentYears,
  findDocuments,
  isDocumentType,
  type DocumentType,
} from '@/lib/documents'
import { getPayloadInstance } from '@/lib/payload'

type Props = { searchParams: Promise<{ page?: string; type?: string; year?: string; q?: string }> }

async function countByType() {
  const payload = await getPayloadInstance()
  const entries = await Promise.all(
    DOCUMENT_TYPE_ORDER.map(async (type) => {
      const r = await payload.count({
        collection: 'documents',
        where: {
          and: [
            { _status: { equals: 'published' } },
            { documentType: { equals: type } },
          ],
        },
      })
      return [type, r.totalDocs] as const
    }),
  )
  const all = await payload.count({
    collection: 'documents',
    where: { _status: { equals: 'published' } },
  })
  const counts: Partial<Record<DocumentType | 'all', number>> = { all: all.totalDocs }
  for (const [type, c] of entries) counts[type] = c
  return counts
}

export default async function DocumentsPage({ searchParams }: Props) {
  const { page: p, type: t, year: y, q } = await searchParams
  const pageNum = Math.max(1, parseInt(p || '1', 10) || 1)
  const type = isDocumentType(t) ? t : null
  const yearNum = y ? parseInt(y, 10) : null
  const year = Number.isFinite(yearNum) ? (yearNum as number) : null
  const qTrim = q?.trim() || null

  const [res, counts, years] = await Promise.all([
    findDocuments({ type, year, q: qTrim, page: pageNum, limit: year || qTrim ? 100 : 500 }),
    countByType(),
    findDocumentYears(type),
  ])

  const typeLabel = type ? DOCUMENT_TYPE_LABELS[type] : null
  const subtitle = typeLabel
    ? `Catégorie : ${typeLabel.toLowerCase()}.`
    : 'Arrêtés, délibérations, brochures et documents officiels.'

  const queryParts: string[] = []
  if (type) queryParts.push(`type=${type}`)
  if (year) queryParts.push(`year=${year}`)
  if (qTrim) queryParts.push(`q=${encodeURIComponent(qTrim)}`)
  const queryString = queryParts.length ? queryParts.join('&') : undefined

  return (
    <>
      <PageHero
        eyebrow="Ressources"
        title="Documents"
        subtitle={subtitle}
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Documents' },
        ]}
      />
      <Section>
        <FilterTransitionProvider>
          <DocumentFilterBar
            action="/documents"
            active={{ type, year, q: qTrim }}
            typeCounts={counts}
            years={years}
            searchPlaceholder="Rechercher un document…"
          />
          <FilterPendingOverlay>
            <DocumentListSection
              docs={res.docs}
              total={res.totalDocs}
              page={pageNum}
              totalPages={res.totalPages}
              hasPrev={res.hasPrevPage}
              hasNext={res.hasNextPage}
              basePath="/documents"
              queryString={queryString}
              groupYears={!year && !qTrim}
              emptyTitle={
                qTrim ? 'Aucun document correspondant' : 'Aucun document dans cette catégorie'
              }
              emptyDescription={
                qTrim
                  ? 'Essayez avec d’autres mots-clés ou retirez les filtres.'
                  : 'Essayez un autre type ou retirez le filtre année.'
              }
            />
          </FilterPendingOverlay>
        </FilterTransitionProvider>
      </Section>
    </>
  )
}
