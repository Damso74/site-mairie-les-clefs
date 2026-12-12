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
import {
  documentFilterParams,
  firstValue,
  parseDocumentSearch,
  type DocumentSearchParams,
  type SearchParam,
} from '@/lib/listing-params'
import { getPayloadInstance } from '@/lib/payload'

type Props = { searchParams: Promise<DocumentSearchParams & { type?: SearchParam }> }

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
  const params = await searchParams
  const { page, year, q } = parseDocumentSearch(params)
  const t = firstValue(params.type)
  const type = isDocumentType(t) ? t : null
  const filters = { type, year, q }

  const [res, counts, years] = await Promise.all([
    findDocuments({ ...filters, page, limit: year || q ? 100 : 500 }),
    countByType(),
    findDocumentYears(type),
  ])

  const typeLabel = type ? DOCUMENT_TYPE_LABELS[type] : null
  const subtitle = typeLabel
    ? `Catégorie : ${typeLabel.toLowerCase()}.`
    : 'Arrêtés, délibérations, brochures et documents officiels.'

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
            active={filters}
            typeCounts={counts}
            years={years}
            searchPlaceholder="Rechercher un document…"
          />
          <FilterPendingOverlay>
            <DocumentListSection
              docs={res.docs}
              total={res.totalDocs}
              page={page}
              totalPages={res.totalPages}
              hasPrev={res.hasPrevPage}
              hasNext={res.hasNextPage}
              basePath="/documents"
              queryString={documentFilterParams(filters).toString()}
              groupYears={!year && !q}
              emptyTitle={
                q ? 'Aucun document correspondant' : 'Aucun document dans cette catégorie'
              }
              emptyDescription={
                q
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
