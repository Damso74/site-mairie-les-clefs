import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, LifeBuoy } from 'lucide-react'
import { notFound } from 'next/navigation'

import { AttachmentList } from '@/components/site/AttachmentList'
import { ContactBlock } from '@/components/site/ContactBlock'
import { EditorialNotice } from '@/components/site/EditorialNotice'
import { BreadcrumbJsonLd } from '@/components/site/JsonLd'
import { LexicalRich } from '@/components/site/LexicalRich'
import { PageHero } from '@/components/site/PageHero'
import { PricingTable } from '@/components/site/PricingTable'
import { UsefulLinks } from '@/components/site/UsefulLinks'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Section } from '@/components/ui/section'
import { getMediaUrl, getMediaAlt } from '@/lib/media'
import { getPayloadInstance } from '@/lib/payload'
import { buildSeoMetadata } from '@/lib/seo-metadata'
import type { Procedure } from '@/payload-types'

type Props = { params: Promise<{ slug: string }> }

async function findProcedure(slug: string): Promise<Procedure | null> {
  const payload = await getPayloadInstance()
  const res = await payload.find({
    collection: 'procedures',
    where: {
      and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }],
    },
    limit: 1,
    depth: 1,
  })
  return (res.docs[0] as Procedure) ?? null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const doc = await findProcedure(slug)
  if (!doc) return { title: 'Démarche introuvable' }
  return buildSeoMetadata({
    doc,
    fallbackTitle: doc.title,
    fallbackDescription:
      doc.summary ?? `Démarche administrative proposée par la mairie des Clefs — ${doc.title}.`,
    canonicalPath: `/demarches/${slug}`,
    openGraphType: 'article',
  })
}

export async function generateStaticParams() {
  try {
    const payload = await getPayloadInstance()
    const res = await payload.find({
      collection: 'procedures',
      where: { _status: { equals: 'published' } },
      limit: 500,
      pagination: false,
      depth: 0,
    })
    return res.docs.map((d) => ({ slug: (d as { slug: string }).slug }))
  } catch {
    return []
  }
}

export default async function DemarcheDetailPage({ params }: Props) {
  const { slug } = await params
  const doc = await findProcedure(slug)
  if (!doc) notFound()

  const img = getMediaUrl(doc.image)
  const imgAlt = getMediaAlt(doc.image)

  const breadcrumbs = [
    { label: 'Accueil', href: '/' },
    { label: 'Démarches', href: '/demarches' },
    { label: doc.title },
  ]

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbs} />
      <PageHero
        eyebrow="Démarche"
        title={doc.title}
        subtitle={doc.summary ?? undefined}
        breadcrumbs={breadcrumbs}
      />
      <Section width="narrow">
        {img ? (
          <div className="relative mb-8 aspect-video w-full overflow-hidden rounded-lg shadow-sm">
            <Image
              src={img}
              alt={imgAlt}
              fill
              priority
              sizes="(min-width: 768px) 760px, 100vw"
              className="object-cover"
            />
          </div>
        ) : null}

        {doc.migrationStub ? (
          <EditorialNotice
            tone="pending"
            title="Fiche en cours d’enrichissement"
            className="mb-6"
          >
            Cette démarche a été reprise depuis l’ancien site. Pour les détails pratiques,
            privilégiez le contact mairie ci-dessous ou consultez la source d’origine.
          </EditorialNotice>
        ) : null}

        {doc.content ? <LexicalRich data={doc.content} /> : null}

        {doc.attachments && doc.attachments.length > 0 ? (
          <AttachmentList className="mt-8" items={doc.attachments} />
        ) : null}

        {doc.usefulLinks && doc.usefulLinks.length > 0 ? (
          <UsefulLinks className="mt-8" links={doc.usefulLinks} />
        ) : null}

        {doc.pricing && doc.pricing.length > 0 ? (
          <PricingTable
            className="mt-8"
            title={doc.pricingTitle}
            note={doc.pricingNote}
            reference={doc.pricingReference}
            rows={doc.pricing}
          />
        ) : null}

        {doc.contact && (doc.contact.phone || doc.contact.email || doc.contact.address || doc.contact.websiteUrl || doc.contact.note) ? (
          <ContactBlock className="mt-8" title="Contact / précisions" contact={doc.contact} />
        ) : doc.contactHint ? (
          <Card className="mt-8">
            <CardContent className="p-5">
              <p className="mb-2 text-sm font-semibold text-(--color-foreground)">
                Contact / précisions
              </p>
              <p className="whitespace-pre-line text-sm text-(--color-muted-foreground)">
                {doc.contactHint}
              </p>
            </CardContent>
          </Card>
        ) : null}

        <Card className="mt-8 border-primary-200 bg-primary-50">
          <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <LifeBuoy className="size-5 shrink-0 text-primary-700" aria-hidden />
              <div>
                <p className="text-sm font-semibold text-neutral-900">
                  Besoin d’aide&nbsp;?
                </p>
                <p className="text-sm text-(--color-muted-foreground)">
                  L’accueil de la mairie vous oriente et vous accompagne pour toutes vos démarches.
                </p>
              </div>
            </div>
            <Button asChild size="sm">
              <Link href="/contact">Contacter la mairie</Link>
            </Button>
          </CardContent>
        </Card>

        <div className="mt-8 flex flex-col gap-3 border-t border-(--color-border) pt-6 text-sm">
          <Link
            href="/demarches"
            className="inline-flex items-center gap-1 text-(--color-primary) hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Toutes les démarches
          </Link>
        </div>
      </Section>
    </>
  )
}
