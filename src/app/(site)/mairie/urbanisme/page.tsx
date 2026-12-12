import { DocumentFilterBar } from '@/components/site/DocumentFilterBar'
import { DocumentListSection } from '@/components/site/DocumentListSection'
import {
  FilterPendingOverlay,
  FilterTransitionProvider,
} from '@/components/site/FilterTransition'
import { PageHero } from '@/components/site/PageHero'
import { PageIntro } from '@/components/site/PageIntro'
import { Section } from '@/components/ui/section'
import { findDocumentYears, findDocuments } from '@/lib/documents'
import {
  documentFilterParams,
  parseDocumentSearch,
  type DocumentSearchParams,
} from '@/lib/listing-params'

type Props = { searchParams: Promise<DocumentSearchParams> }

export default async function UrbanismePage({ searchParams }: Props) {
  const { page, year, q } = parseDocumentSearch(await searchParams)
  const filters = { year, q }

  const [res, years] = await Promise.all([
    findDocuments({
      type: 'urbanisme',
      ...filters,
      page,
      limit: year || q ? 100 : 500,
    }),
    findDocumentYears('urbanisme'),
  ])

  return (
    <>
      <PageHero
        eyebrow="Mairie"
        title="Urbanisme"
        subtitle="Certificats, déclarations préalables, permis de construire et arrêtés d’urbanisme."
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Mairie', href: '/mairie' },
          { label: 'Urbanisme' },
        ]}
      />
      <Section>
        <PageIntro>
          L’ensemble des documents d’urbanisme publiés par la commune, regroupés par année.
          Utilisez le filtre pour afficher une année précise.
        </PageIntro>
        <FilterTransitionProvider>
          <DocumentFilterBar
            action="/mairie/urbanisme"
            active={filters}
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
              basePath="/mairie/urbanisme"
              queryString={documentFilterParams(filters).toString()}
              groupYears={!year && !q}
              emptyTitle={
                q ? 'Aucun document correspondant' : 'Aucun document d’urbanisme publié'
              }
              emptyDescription={
                q
                  ? 'Essayez avec d’autres mots-clés ou retirez les filtres.'
                  : 'Essayez une autre année.'
              }
            />
          </FilterPendingOverlay>
        </FilterTransitionProvider>
      </Section>
    </>
  )
}
