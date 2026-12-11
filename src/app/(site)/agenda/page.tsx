import type { Metadata } from 'next'

import { ContentGrid } from '@/components/site/ContentGrid'
import { EventCard } from '@/components/site/EventCard'
import { PageHero } from '@/components/site/PageHero'
import { PageIntro } from '@/components/site/PageIntro'
import { EmptyState } from '@/components/ui/empty-state'
import { Section, SectionHeader } from '@/components/ui/section'
import { getPayloadInstance } from '@/lib/payload'
import type { Event as EventDoc } from '@/payload-types'

export const metadata: Metadata = {
  title: 'Agenda',
  description: 'Les rendez-vous et événements à venir de la commune des Clefs.',
}

export default async function AgendaListPage() {
  const payload = await getPayloadInstance()
  const now = new Date().toISOString()

  const [upcoming, past] = await Promise.all([
    payload.find({
      collection: 'events',
      where: {
        and: [
          { _status: { equals: 'published' } },
          { sourceKind: { not_equals: 'legacy_hub' } },
          { start: { greater_than_equal: now } },
        ],
      },
      sort: 'start',
      limit: 24,
      depth: 1,
    }),
    payload.find({
      collection: 'events',
      where: {
        and: [
          { _status: { equals: 'published' } },
          { sourceKind: { not_equals: 'legacy_hub' } },
          { start: { less_than: now } },
        ],
      },
      sort: '-start',
      limit: 6,
      depth: 1,
    }),
  ])

  const upcomingEvents = upcoming.docs as EventDoc[]
  const pastEvents = past.docs as EventDoc[]

  return (
    <>
      <PageHero
        eyebrow="Vie locale"
        title="Agenda"
        subtitle="Les rendez-vous et événements de la commune."
        breadcrumbs={[{ label: 'Accueil', href: '/' }, { label: 'Agenda' }]}
      />
      <Section>
        <PageIntro>
          Réunions publiques, manifestations culturelles, rendez-vous associatifs : retrouvez
          ici l’agenda de la commune.
        </PageIntro>

        {upcomingEvents.length > 0 ? (
          <>
            <SectionHeader title="À venir" />
            <ContentGrid cols={3}>
              {upcomingEvents.map((e) => (
                <li key={e.id}>
                  <EventCard
                    title={e.title}
                    slug={e.slug}
                    start={e.start}
                    location={e.location}
                  />
                </li>
              ))}
            </ContentGrid>
          </>
        ) : (
          <EmptyState
            title="Aucun événement à venir"
            description="L’agenda sera mis à jour dès qu’un nouvel événement sera programmé."
          />
        )}

        {pastEvents.length > 0 ? (
          <div className="mt-12">
            <SectionHeader
              title="Événements récents"
              description="Derniers rendez-vous déjà passés."
            />
            <ContentGrid cols={3}>
              {pastEvents.map((e) => (
                <li key={e.id}>
                  <EventCard
                    title={e.title}
                    slug={e.slug}
                    start={e.start}
                    location={e.location}
                  />
                </li>
              ))}
            </ContentGrid>
          </div>
        ) : null}
      </Section>
    </>
  )
}
