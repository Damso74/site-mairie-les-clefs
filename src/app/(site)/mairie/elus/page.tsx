import { ContentGrid } from '@/components/site/ContentGrid'
import { PageHero } from '@/components/site/PageHero'
import { PersonCard } from '@/components/site/PersonCard'
import { EmptyState } from '@/components/ui/empty-state'
import { Section } from '@/components/ui/section'
import { getPayloadInstance } from '@/lib/payload'

export default async function ElusListPage() {
  const payload = await getPayloadInstance()
  const res = await payload.find({
    collection: 'elected-officials',
    sort: 'order',
    limit: 200,
    depth: 1,
  })

  return (
    <>
      <PageHero
        eyebrow="Mairie"
        title="Élus"
        subtitle="L’équipe municipale au service des habitants."
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Mairie', href: '/mairie' },
          { label: 'Élus' },
        ]}
      />
      <Section>
        {res.totalDocs === 0 ? (
          <EmptyState
            title="Aucun élu enregistré"
            description="Renseignez la collection « elected-officials » ou lancez import-people."
          />
        ) : (
          <ContentGrid cols={3}>
            {res.docs.map((elu) => (
              <li key={elu.id}>
                <PersonCard
                  name={elu.name}
                  href={`/mairie/elus/${elu.slug}`}
                  role={elu.role}
                  photo={elu.photo}
                />
              </li>
            ))}
          </ContentGrid>
        )}
      </Section>
    </>
  )
}
