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

/**
 * Route dédiée /loisirs — expose la page « Loisirs » à l'URL racine (au
 * même niveau que /associations, /demarches, /contact). Elle charge la
 * même page Payload (slug: loisirs) que /p/loisirs, mais avec une URL plus
 * mémorable, un eyebrow spécifique et un canonical propre.
 *
 * Les sections (Tennis, Pétanque, Barbecue, Aire de jeux) sont rendues via
 * <PageSections> qui alterne texte/photos en zig-zag. La galerie finale
 * reste disponible pour les photos non rattachées à une section (place,
 * panneaux, etc.).
 */

const PAGE_SLUG = 'loisirs'

async function findLoisirsPage(): Promise<PageDoc | null> {
  const payload = await getPayloadInstance()
  const res = await payload.find({
    collection: 'pages',
    where: {
      and: [{ slug: { equals: PAGE_SLUG } }, { _status: { equals: 'published' } }],
    },
    limit: 1,
    depth: 1,
  })
  return (res.docs[0] as PageDoc) ?? null
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await findLoisirsPage()
  if (!page) return { title: 'Loisirs — Mairie des Clefs' }
  return buildSeoMetadata({
    doc: page,
    fallbackTitle: page.title,
    fallbackDescription: page.summary ?? undefined,
    canonicalPath: '/loisirs',
    openGraphType: 'website',
  })
}

export default async function LoisirsPage() {
  const page = await findLoisirsPage()
  if (!page) notFound()

  const heroImg = getMediaUrl(page.heroImage)
  const heroAlt = getMediaAlt(page.heroImage)

  return (
    <>
      <PageHero
        eyebrow="Loisirs"
        title={page.title}
        subtitle={page.summary ?? undefined}
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Le village', href: '/village' },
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
          <PageGallery className="mt-12" items={page.gallery} />
        ) : null}
      </Section>
    </>
  )
}
