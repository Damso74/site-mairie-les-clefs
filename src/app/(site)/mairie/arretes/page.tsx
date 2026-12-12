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

export default async function ArretesPage({ searchParams }: Props) {
  const { page, year, q } = parseDocumentSearch(await searchParams)
  const filters = { year, q }

  const [res, years] = await Promise.all([
    findDocuments({
      type: 'arrete_maire',
      ...filters,
      page,
      limit: year || q ? 100 : 500,
    }),
    findDocumentYears('arrete_maire'),
  ])

  return (
    <>
      <PageHero
        eyebrow="Mairie"
        title="Arrêtés du maire"
        subtitle="Publications réglementaires et décisions du maire, classées par année."
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Mairie', href: '/mairie' },
          { label: 'Arrêtés' },
        ]}
      />
      <Section>
        <PageIntro>
          Retrouvez l’ensemble des arrêtés du maire publiés par la commune.
        </PageIntro>
        <FilterTransitionProvider>
          <DocumentFilterBar
            action="/mairie/arretes"
            active={filters}
            years={years}
            searchPlaceholder="Rechercher un arrêté…"
          />
          <FilterPendingOverlay>
            <DocumentListSection
              docs={res.docs}
              total={res.totalDocs}
              page={page}
              totalPages={res.totalPages}
              hasPrev={res.hasPrevPage}
              hasNext={res.hasNextPage}
              basePath="/mairie/arretes"
              queryString={documentFilterParams(filters).toString()}
              groupYears={!year && !q}
              emptyTitle={q ? 'Aucun arrêté correspondant' : 'Aucun arrêté publié'}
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
