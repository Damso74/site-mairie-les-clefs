import { ContentGrid } from '@/components/site/ContentGrid'
import { NewsCard } from '@/components/site/NewsCard'
import { PageHero } from '@/components/site/PageHero'
import { EmptyState } from '@/components/ui/empty-state'
import { Pagination } from '@/components/ui/pagination'
import { Section } from '@/components/ui/section'
import { getPayloadInstance } from '@/lib/payload'

const PAGE_SIZE = 9

type Props = {
  searchParams: Promise<{ page?: string }>
}

export default async function ActualitesListPage({ searchParams }: Props) {
  const { page: p } = await searchParams
  const pageNum = Math.max(1, parseInt(p || '1', 10) || 1)

  const payload = await getPayloadInstance()
  const res = await payload.find({
    collection: 'news',
    where: {
      and: [
        { _status: { equals: 'published' } },
        { isCanonical: { equals: true } },
      ],
    },
    sort: '-publishedAt',
    limit: PAGE_SIZE,
    page: pageNum,
    depth: 1,
  })

  return (
    <>
      <PageHero
        eyebrow="La commune en mouvement"
        title="Actualités"
        subtitle="Informations, annonces et événements."
        breadcrumbs={[{ label: 'Accueil', href: '/' }, { label: 'Actualités' }]}
      />
      <Section>
        {res.totalDocs === 0 ? (
          <EmptyState
            title="Aucune actualité publiée"
            description="Lancez l’import des actualités ou créez une entrée."
          />
        ) : (
          <>
            <ContentGrid cols={3}>
              {res.docs.map((item) => (
                <li key={item.id}>
                  <NewsCard
                    title={item.title}
                    slug={item.slug}
                    publishedAt={item.publishedAt}
                    excerpt={item.excerpt}
                    heroImage={item.heroImage}
                  />
                </li>
              ))}
            </ContentGrid>
            <Pagination
              basePath="/actualites"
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
