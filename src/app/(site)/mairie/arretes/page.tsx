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

type Props = { searchParams: Promise<{ page?: string; year?: string; q?: string }> }

export default async function ArretesPage({ searchParams }: Props) {
  const { page: p, year: y, q } = await searchParams
  const pageNum = Math.max(1, parseInt(p || '1', 10) || 1)
  const yearNum = y ? parseInt(y, 10) : null
  const year = Number.isFinite(yearNum) ? (yearNum as number) : null
  const qTrim = q?.trim() || null

  const [res, years] = await Promise.all([
    findDocuments({
      type: 'arrete_maire',
      year,
      q: qTrim,
      page: pageNum,
      limit: year || qTrim ? 100 : 500,
    }),
    findDocumentYears('arrete_maire'),
  ])

  const queryParts: string[] = []
  if (year) queryParts.push(`year=${year}`)
  if (qTrim) queryParts.push(`q=${encodeURIComponent(qTrim)}`)
  const queryString = queryParts.length ? queryParts.join('&') : undefined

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
            active={{ year, q: qTrim }}
            years={years}
            searchPlaceholder="Rechercher un arrêté…"
          />
          <FilterPendingOverlay>
            <DocumentListSection
              docs={res.docs}
              total={res.totalDocs}
              page={pageNum}
              totalPages={res.totalPages}
              hasPrev={res.hasPrevPage}
              hasNext={res.hasNextPage}
              basePath="/mairie/arretes"
              queryString={queryString}
              groupYears={!year && !qTrim}
              emptyTitle={qTrim ? 'Aucun arrêté correspondant' : 'Aucun arrêté publié'}
              emptyDescription={
                qTrim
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
