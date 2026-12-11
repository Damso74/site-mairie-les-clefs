import { AssociationCard } from '@/components/site/AssociationCard'
import { ContentGrid } from '@/components/site/ContentGrid'
import { PageHero } from '@/components/site/PageHero'
import { EmptyState } from '@/components/ui/empty-state'
import { Pagination } from '@/components/ui/pagination'
import { Section } from '@/components/ui/section'
import { getPayloadInstance } from '@/lib/payload'

const PAGE_SIZE = 24

type Props = {
  searchParams: Promise<{ page?: string }>
}

export default async function AssociationsListPage({ searchParams }: Props) {
  const { page: p } = await searchParams
  const pageNum = Math.max(1, parseInt(p || '1', 10) || 1)

  const payload = await getPayloadInstance()
  const res = await payload.find({
    collection: 'associations',
    sort: 'title',
    limit: PAGE_SIZE,
    page: pageNum,
    depth: 1,
  })

  return (
    <>
      <PageHero
        eyebrow="Vie locale"
        title="Associations"
        subtitle="Le tissu associatif de la commune."
        breadcrumbs={[{ label: 'Accueil', href: '/' }, { label: 'Associations' }]}
      />
      <Section>
        {res.totalDocs === 0 ? (
          <EmptyState
            title="Aucune association"
            description="Lancez l’import ou créez des entrées dans « associations »."
          />
        ) : (
          <>
            <ContentGrid cols={3}>
              {res.docs.map((a) => (
                <li key={a.id}>
                  <AssociationCard title={a.title} slug={a.slug} logo={a.logo} />
                </li>
              ))}
            </ContentGrid>
            <Pagination
              basePath="/associations"
              current={pageNum}
              totalPages={res.totalPages}
              hasPrev={res.hasPrevPage}
              hasNext={res.hasNextPage}
              className="mt-8"
            />
          </>
        )}
      </Section>
    </>
  )
}
