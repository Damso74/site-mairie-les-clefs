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

export default async function ConseilsListPage({ searchParams }: Props) {
  const { page, year, q } = parseDocumentSearch(await searchParams)
  const filters = { year, q }

  const [res, years] = await Promise.all([
    findDocuments({
      type: 'conseil_municipal',
      ...filters,
      page,
      limit: year || q ? 100 : 500,
    }),
    findDocumentYears('conseil_municipal'),
  ])

  return (
    <>
      <PageHero
        eyebrow="Mairie"
        title="Conseils municipaux"
        subtitle="Comptes rendus, délibérations et convocations."
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Mairie', href: '/mairie' },
          { label: 'Conseils municipaux' },
        ]}
      />
      <Section>
        <PageIntro>
          Retrouvez ici l’ensemble des documents relatifs aux séances du conseil municipal :
          ordre du jour, délibérations et comptes rendus.
        </PageIntro>
        <FilterTransitionProvider>
          <DocumentFilterBar
            action="/mairie/conseils-municipaux"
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
              basePath="/mairie/conseils-municipaux"
              queryString={documentFilterParams(filters).toString()}
              groupYears={!year && !q}
              emptyTitle={
                q ? 'Aucun document correspondant' : 'Aucun document de conseil publié'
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
