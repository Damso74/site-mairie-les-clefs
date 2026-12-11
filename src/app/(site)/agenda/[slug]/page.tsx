import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, CalendarDays, MapPin } from 'lucide-react'
import { notFound } from 'next/navigation'

import { AttachmentList } from '@/components/site/AttachmentList'
import { EditorialNotice } from '@/components/site/EditorialNotice'
import { BreadcrumbJsonLd, EventJsonLd } from '@/components/site/JsonLd'
import { LegacySourceNote } from '@/components/site/LegacySourceNote'
import { LexicalRich } from '@/components/site/LexicalRich'
import { PageHero } from '@/components/site/PageHero'
import { Section } from '@/components/ui/section'
import { formatDateLong, formatDateTime } from '@/lib/dates'
import { isLexicalStub } from '@/lib/lexical'
import { getPayloadInstance } from '@/lib/payload'
import { buildSeoMetadata } from '@/lib/seo-metadata'
import type { Event as EventDoc } from '@/payload-types'

type Props = { params: Promise<{ slug: string }> }

async function findEvent(slug: string): Promise<EventDoc | null> {
  const payload = await getPayloadInstance()
  const res = await payload.find({
    collection: 'events',
    where: {
      and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }],
    },
    limit: 1,
    depth: 1,
  })
  return (res.docs[0] as EventDoc) ?? null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const event = await findEvent(slug)
  if (!event) return { title: 'Événement introuvable' }
  return buildSeoMetadata({
    doc: event,
    fallbackTitle: event.title,
    fallbackDescription: `Événement à ${event.location ?? 'Les Clefs'} — ${event.title}.`,
    canonicalPath: `/agenda/${slug}`,
    openGraphType: 'article',
    publishedAt: event.start ?? null,
  })
}

export async function generateStaticParams() {
  try {
    const payload = await getPayloadInstance()
    const res = await payload.find({
      collection: 'events',
      where: {
        and: [
          { _status: { equals: 'published' } },
          { sourceKind: { not_equals: 'legacy_hub' } },
        ],
      },
      limit: 500,
      pagination: false,
      depth: 0,
    })
    return res.docs.map((d) => ({ slug: (d as { slug: string }).slug }))
  } catch {
    return []
  }
}

export default async function EventDetailPage({ params }: Props) {
  const { slug } = await params
  const event = await findEvent(slug)
  if (!event) notFound()

  const start = formatDateTime(event.start) ?? formatDateLong(event.start)
  const end = formatDateTime(event.end) ?? formatDateLong(event.end)
  const hasRealContent = !isLexicalStub(event.content)

  const breadcrumbs = [
    { label: 'Accueil', href: '/' },
    { label: 'Agenda', href: '/agenda' },
    { label: event.title },
  ]

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbs} />
      <EventJsonLd
        name={event.title}
        slug={event.slug}
        startDate={event.start}
        endDate={event.end}
        location={event.location}
        description={typeof event.content === 'object' && event.content ? event.title : null}
      />
      <PageHero
        eyebrow="Agenda"
        title={event.title}
        breadcrumbs={breadcrumbs}
      />
      <Section width="narrow">
        <div className="mb-6 flex flex-wrap items-center gap-4 text-sm text-(--color-muted-foreground)">
          {start ? (
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-4" aria-hidden />
              {start}
              {end ? <> — {end}</> : null}
            </span>
          ) : null}
          {event.location ? (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4" aria-hidden />
              {event.location}
            </span>
          ) : null}
        </div>

        {hasRealContent ? (
          <LexicalRich data={event.content} />
        ) : (
          <EditorialNotice tone="info">
            Les détails de cet événement seront précisés prochainement. Pour toute question,
            contactez la mairie.
          </EditorialNotice>
        )}

        {event.attachments && event.attachments.length > 0 ? (
          <AttachmentList className="mt-8" items={event.attachments} />
        ) : null}

        <div className="mt-10 text-sm">
          <Link
            href="/agenda"
            className="inline-flex items-center gap-1 text-(--color-primary) hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Retour à l’agenda
          </Link>
        </div>
        <LegacySourceNote url={event.legacyUrl} />
      </Section>
    </>
  )
}
