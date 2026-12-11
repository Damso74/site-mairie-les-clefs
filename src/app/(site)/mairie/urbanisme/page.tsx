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

export default async function UrbanismePage({ searchParams }: Props) {
  const { page: p, year: y, q } = await searchParams
  const pageNum = Math.max(1, parseInt(p || '1', 10) || 1)
  const yearNum = y ? parseInt(y, 10) : null
  const year = Number.isFinite(yearNum) ? (yearNum as number) : null
  const qTrim = q?.trim() || null

  const [res, years] = await Promise.all([
    findDocuments({
      type: 'urbanisme',
      year,
      q: qTrim,
      page: pageNum,
      limit: year || qTrim ? 100 : 500,
    }),
    findDocumentYears('urbanisme'),
  ])

  const queryParts: string[] = []
  if (year) queryParts.push(`year=${year}`)
  if (qTrim) queryParts.push(`q=${encodeURIComponent(qTrim)}`)
  const queryString = queryParts.length ? queryParts.join('&') : undefined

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
            active={{ year, q: qTrim }}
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
              basePath="/mairie/urbanisme"
              queryString={queryString}
              groupYears={!year && !qTrim}
              emptyTitle={
                qTrim ? 'Aucun document correspondant' : 'Aucun document d’urbanisme publié'
              }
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
