import { CommissionCard } from '@/components/site/CommissionCard'
import { ContentGrid } from '@/components/site/ContentGrid'
import { PageHero } from '@/components/site/PageHero'
import { PageIntro } from '@/components/site/PageIntro'
import { EmptyState } from '@/components/ui/empty-state'
import { Section } from '@/components/ui/section'
import { getPayloadInstance } from '@/lib/payload'

export default async function CommissionsListPage() {
  const payload = await getPayloadInstance()
  const res = await payload.find({
    collection: 'commissions',
    sort: ['order', 'title'],
    limit: 100,
    depth: 1,
  })

  return (
    <>
      <PageHero
        eyebrow="Mairie"
        title="Commissions"
        subtitle="Les commissions thématiques du conseil municipal."
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Mairie', href: '/mairie' },
          { label: 'Commissions' },
        ]}
      />
      <Section>
        <PageIntro>
          Les commissions rassemblent des élus autour de thématiques spécifiques pour préparer
          les décisions du conseil municipal.
        </PageIntro>
        {res.totalDocs === 0 ? (
          <EmptyState
            title="Aucune commission"
            description="Lancez `npm run import:people` ou ajoutez des entrées dans « commissions »."
          />
        ) : (
          <ContentGrid cols={2}>
            {res.docs.map((c) => (
              <li key={c.id}>
                <CommissionCard title={c.title} slug={c.slug} summary={c.summary} />
              </li>
            ))}
          </ContentGrid>
        )}
      </Section>
    </>
  )
}
