import { redirect } from 'next/navigation'

import { AssociationCard } from '@/components/site/AssociationCard'
import { ContentGrid } from '@/components/site/ContentGrid'
import { PageHero } from '@/components/site/PageHero'
import { EmptyState } from '@/components/ui/empty-state'
import { Pagination } from '@/components/ui/pagination'
import { Section } from '@/components/ui/section'
import { isPageOutOfRange, parsePage, type SearchParam } from '@/lib/listing-params'
import { getPayloadInstance } from '@/lib/payload'

const PAGE_SIZE = 24

type Props = {
  searchParams: Promise<{ page?: SearchParam }>
}

export default async function AssociationsListPage({ searchParams }: Props) {
  const pageNum = parsePage((await searchParams).page)

  const payload = await getPayloadInstance()
  const res = await payload.find({
    collection: 'associations',
    sort: 'title',
    limit: PAGE_SIZE,
    page: pageNum,
    depth: 1,
  })
  if (isPageOutOfRange(pageNum, res.totalPages)) redirect('/associations')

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
