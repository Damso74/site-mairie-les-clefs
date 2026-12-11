import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'

import { LexicalRich } from '@/components/site/LexicalRich'
import { PageGallery } from '@/components/site/PageGallery'
import { PageHero } from '@/components/site/PageHero'
import { PageSections } from '@/components/site/PageSections'
import { PricingTable } from '@/components/site/PricingTable'
import { Section } from '@/components/ui/section'
import { getMediaAlt, getMediaUrl } from '@/lib/media'
import { getPayloadInstance } from '@/lib/payload'
import { buildSeoMetadata } from '@/lib/seo-metadata'
import type { Page as PageDoc } from '@/payload-types'

type Props = { params: Promise<{ slug: string }> }

async function findPage(slug: string): Promise<PageDoc | null> {
  const payload = await getPayloadInstance()
  const res = await payload.find({
    collection: 'pages',
    where: {
      and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }],
    },
    limit: 1,
    depth: 1,
  })
  return (res.docs[0] as PageDoc) ?? null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const page = await findPage(slug)
  if (!page) return { title: 'Page introuvable' }
  return buildSeoMetadata({
    doc: page,
    fallbackTitle: page.title,
    fallbackDescription: page.summary ?? undefined,
    canonicalPath: `/p/${slug}`,
    openGraphType: 'website',
  })
}

/** Pages institutionnelles non rattachées à un chemin dédié. */
export default async function GenericPageBySlug({ params }: Props) {
  const { slug } = await params
  const page = await findPage(slug)
  if (!page) notFound()

  const heroImg = getMediaUrl(page.heroImage)
  const heroAlt = getMediaAlt(page.heroImage)

  return (
    <>
      <PageHero
        eyebrow="Page"
        title={page.title}
        subtitle={page.summary ?? undefined}
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: page.title },
        ]}
      />
      <Section width="narrow">
        {heroImg ? (
          <div className="relative mb-8 aspect-video w-full overflow-hidden rounded-lg shadow-sm">
            <Image
              src={heroImg}
              alt={heroAlt}
              fill
              priority
              sizes="(min-width: 768px) 760px, 100vw"
              className="object-cover"
            />
          </div>
        ) : null}
        {page.content ? <LexicalRich data={page.content} /> : null}
        {page.sections && page.sections.length > 0 ? (
          <PageSections className="mt-10" sections={page.sections} />
        ) : null}
        {page.pricing && page.pricing.length > 0 ? (
          <PricingTable
            className="mt-8"
            title={page.pricingTitle}
            note={page.pricingNote}
            reference={page.pricingReference}
            rows={page.pricing}
          />
        ) : null}
        {page.gallery && page.gallery.length > 0 ? (
          <PageGallery className="mt-10" items={page.gallery} />
        ) : null}
        {page.migrationNote ? (
          <p className="mt-8 text-xs italic text-(--color-muted-foreground)">
            Note import&nbsp;: {page.migrationNote}
          </p>
        ) : null}
      </Section>
    </>
  )
}
