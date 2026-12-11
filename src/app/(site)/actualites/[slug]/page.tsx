import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, CalendarDays } from 'lucide-react'
import { notFound } from 'next/navigation'

import { AttachmentList } from '@/components/site/AttachmentList'
import { EditorialNotice } from '@/components/site/EditorialNotice'
import { BreadcrumbJsonLd } from '@/components/site/JsonLd'
import { LegacySourceNote } from '@/components/site/LegacySourceNote'
import { LexicalRich } from '@/components/site/LexicalRich'
import { PageHero } from '@/components/site/PageHero'
import { Section } from '@/components/ui/section'
import { formatDateLong } from '@/lib/dates'
import { getMediaUrl } from '@/lib/media'
import { getPayloadInstance } from '@/lib/payload'
import { buildSeoMetadata } from '@/lib/seo-metadata'
import type { News } from '@/payload-types'

type Props = { params: Promise<{ slug: string }> }

async function findNews(slug: string): Promise<News | null> {
  const payload = await getPayloadInstance()
  const res = await payload.find({
    collection: 'news',
    where: {
      and: [
        { slug: { equals: slug } },
        { _status: { equals: 'published' } },
        { isCanonical: { equals: true } },
      ],
    },
    limit: 1,
    depth: 1,
  })
  return (res.docs[0] as News) ?? null
}

/** Heuristique : un `excerpt` de stub est considéré comme non éditorialisé. */
function isStubExcerpt(excerpt?: string | null): boolean {
  if (!excerpt) return true
  return /^Stub phase/i.test(excerpt.trim())
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const item = await findNews(slug)
  if (!item) return { title: 'Actualité introuvable' }
  const excerpt = isStubExcerpt(item.excerpt) ? undefined : (item.excerpt ?? undefined)
  return buildSeoMetadata({
    doc: item,
    fallbackTitle: item.title,
    fallbackDescription: excerpt ?? 'Actualité publiée par la mairie des Clefs.',
    fallbackImage: item.heroImage,
    canonicalPath: `/actualites/${slug}`,
    openGraphType: 'article',
    publishedAt: item.publishedAt,
  })
}

export async function generateStaticParams() {
  try {
    const payload = await getPayloadInstance()
    const res = await payload.find({
      collection: 'news',
      where: {
        and: [
          { _status: { equals: 'published' } },
          { isCanonical: { equals: true } },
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

export default async function ActualiteDetailPage({ params }: Props) {
  const { slug } = await params
  const item = await findNews(slug)
  if (!item) notFound()

  const img = getMediaUrl(item.heroImage)
  const date = formatDateLong(item.publishedAt)
  const hasRealExcerpt = !isStubExcerpt(item.excerpt)
  const hasRealContent = !!item.content

  const breadcrumbs = [
    { label: 'Accueil', href: '/' },
    { label: 'Actualités', href: '/actualites' },
    { label: item.title },
  ]

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbs} />
      <PageHero
        eyebrow={
          date ? (
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" aria-hidden />
              {date}
            </span>
          ) : (
            'Actualité'
          )
        }
        title={item.title}
        subtitle={hasRealExcerpt ? (item.excerpt ?? undefined) : undefined}
        breadcrumbs={breadcrumbs}
      />
      <Section width="narrow">
        {img ? (
          <div className="relative mb-8 aspect-video w-full overflow-hidden rounded-lg shadow-sm">
            <Image
              src={img}
              alt=""
              fill
              priority
              sizes="(min-width: 768px) 760px, 100vw"
              className="object-cover"
            />
          </div>
        ) : null}

        {!hasRealContent && !hasRealExcerpt ? (
          <EditorialNotice tone="pending" title="Article en cours de reprise">
            Cette actualité est disponible sur l’ancien site en attendant que sa version
            enrichie soit publiée ici.
          </EditorialNotice>
        ) : null}

        {hasRealContent ? (
          <div className="mt-4">
            <LexicalRich data={item.content} />
          </div>
        ) : null}

        {item.attachments && item.attachments.length > 0 ? (
          <AttachmentList className="mt-8" items={item.attachments} />
        ) : null}

        <div className="mt-10 flex flex-col gap-3 border-t border-(--color-border) pt-6 text-sm">
          <Link
            href="/actualites"
            className="inline-flex items-center gap-1 text-(--color-primary) hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Toutes les actualités
          </Link>
          <LegacySourceNote url={item.legacyUrl} className="text-xs text-(--color-muted-foreground)" />
        </div>
      </Section>
    </>
  )
}
