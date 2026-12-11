import type { Metadata } from 'next'

import { ContentGrid } from '@/components/site/ContentGrid'
import { PageHero } from '@/components/site/PageHero'
import { ProcedureCard } from '@/components/site/ProcedureCard'
import { EmptyState } from '@/components/ui/empty-state'
import { Section } from '@/components/ui/section'
import { getPayloadInstance } from '@/lib/payload'
import { categoryForSlug } from '@/lib/procedures'
import type { Procedure } from '@/payload-types'

export const metadata: Metadata = {
  title: 'Enfance & scolarité — Mairie des Clefs',
  description:
    'Toutes les démarches liées à la vie scolaire et à la petite enfance : école, périscolaire, restaurant scolaire, transport scolaire.',
}

export default async function EnfanceScolaritePage() {
  const payload = await getPayloadInstance()
  const res = await payload.find({
    collection: 'procedures',
    where: { _status: { equals: 'published' } },
    sort: 'title',
    limit: 500,
    pagination: false,
  })

  const items = (res.docs as Procedure[]).filter(
    (p) => categoryForSlug(p.slug).key === 'enfance-jeunesse',
  )

  return (
    <>
      <PageHero
        eyebrow="Démarches"
        title="Enfance & scolarité"
        subtitle="École, périscolaire, restaurant scolaire, transport scolaire — toutes les démarches liées à la vie des enfants sur la commune."
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Démarches', href: '/demarches' },
          { label: 'Enfance & scolarité' },
        ]}
      />
      <Section>
        {items.length === 0 ? (
          <EmptyState
            title="Aucune démarche publiée"
            description="Les démarches enfance et scolarité seront bientôt disponibles."
          />
        ) : (
          <>
            <p className="mb-8 text-sm text-(--color-muted-foreground)">
              {items.length} démarche{items.length > 1 ? 's' : ''} disponible
              {items.length > 1 ? 's' : ''} dans cette rubrique.
            </p>
            <ContentGrid cols={3}>
              {items.map((doc) => (
                <li key={doc.id}>
                  <ProcedureCard
                    title={doc.title}
                    slug={doc.slug}
                    summary={doc.summary}
                    migrationStub={doc.migrationStub}
                    showCategory={false}
                  />
                </li>
              ))}
            </ContentGrid>
          </>
        )}
      </Section>
    </>
  )
}
