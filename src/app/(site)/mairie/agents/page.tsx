import { ContentGrid } from '@/components/site/ContentGrid'
import { PageHero } from '@/components/site/PageHero'
import { PageIntro } from '@/components/site/PageIntro'
import { StaffCard } from '@/components/site/StaffCard'
import { EmptyState } from '@/components/ui/empty-state'
import { Section } from '@/components/ui/section'
import { getPayloadInstance } from '@/lib/payload'

export default async function AgentsListPage() {
  const payload = await getPayloadInstance()
  const res = await payload.find({
    collection: 'municipal-staff',
    sort: ['order', 'name'],
    limit: 200,
    depth: 1,
  })

  return (
    <>
      <PageHero
        eyebrow="Mairie"
        title="Agents municipaux"
        subtitle="Les services au quotidien de la commune."
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Mairie', href: '/mairie' },
          { label: 'Agents' },
        ]}
      />
      <Section>
        <PageIntro>
          Les agents municipaux assurent le fonctionnement des services publics locaux :
          accueil, voirie, scolaire, technique, administration.
        </PageIntro>
        {res.totalDocs === 0 ? (
          <EmptyState
            title="Aucun agent publié"
            description="Lancez `npm run import:people` ou ajoutez des fiches dans la collection « municipal-staff »."
          />
        ) : (
          <ContentGrid cols={3}>
            {res.docs.map((a) => (
              <li key={a.id}>
                <StaffCard
                  name={a.name}
                  href={`/mairie/agents/${a.slug}`}
                  function_={a.function}
                  photo={a.photo}
                />
              </li>
            ))}
          </ContentGrid>
        )}
      </Section>
    </>
  )
}
