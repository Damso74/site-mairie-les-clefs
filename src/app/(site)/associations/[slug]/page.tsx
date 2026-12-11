import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { notFound } from 'next/navigation'

import { ContactBlock } from '@/components/site/ContactBlock'
import { EditorialNotice } from '@/components/site/EditorialNotice'
import { BreadcrumbJsonLd } from '@/components/site/JsonLd'
import { LegacySourceNote } from '@/components/site/LegacySourceNote'
import { LexicalRich } from '@/components/site/LexicalRich'
import { LogoFallback } from '@/components/site/LogoFallback'
import { PageHero } from '@/components/site/PageHero'
import { Section } from '@/components/ui/section'
import { isLexicalStub } from '@/lib/lexical'
import { getMediaUrl } from '@/lib/media'
import { getPayloadInstance } from '@/lib/payload'
import { buildSeoMetadata } from '@/lib/seo-metadata'
import type { Association } from '@/payload-types'

type Props = { params: Promise<{ slug: string }> }

async function findAssociation(slug: string): Promise<Association | null> {
  const payload = await getPayloadInstance()
  const res = await payload.find({
    collection: 'associations',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
  })
  return (res.docs[0] as Association) ?? null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const a = await findAssociation(slug)
  if (!a) return { title: 'Association introuvable' }
  return buildSeoMetadata({
    doc: a,
    fallbackTitle: a.title,
    fallbackDescription: `${a.title} — association de la commune des Clefs.`,
    fallbackImage: a.logo,
    canonicalPath: `/associations/${slug}`,
    openGraphType: 'website',
  })
}

export async function generateStaticParams() {
  try {
    const payload = await getPayloadInstance()
    const res = await payload.find({
      collection: 'associations',
      limit: 200,
      pagination: false,
      depth: 0,
    })
    return res.docs.map((d) => ({ slug: (d as { slug: string }).slug }))
  } catch {
    return []
  }
}

export default async function AssociationDetailPage({ params }: Props) {
  const { slug } = await params
  const a = await findAssociation(slug)
  if (!a) notFound()
  const logo = getMediaUrl(a.logo)
  const hasRealDescription = !isLexicalStub(a.description)
  const breadcrumbs = [
    { label: 'Accueil', href: '/' },
    { label: 'Associations', href: '/associations' },
    { label: a.title },
  ]

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbs} />
      <PageHero
        eyebrow="Association"
        title={a.title}
        breadcrumbs={breadcrumbs}
      />
      <Section width="narrow">
        <div className="mb-6 flex items-center gap-4">
          {logo ? (
            <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-md border border-(--color-border) bg-(--color-card)">
              <Image src={logo} alt="" width={64} height={64} className="object-contain" />
            </div>
          ) : (
            <LogoFallback name={a.title} size="lg" />
          )}
          <h2 className="text-xl font-semibold text-neutral-900">{a.title}</h2>
        </div>

        {hasRealDescription ? (
          <LexicalRich data={a.description} />
        ) : (
          <EditorialNotice tone="info">
            Les informations détaillées sur cette association seront publiées prochainement.
            Pour toute demande, contactez la mairie.
          </EditorialNotice>
        )}

        {a.contact && (a.contact.phone || a.contact.email || a.contact.address || a.contact.websiteUrl || a.contact.note) ? (
          <ContactBlock className="mt-8" title="Contact" contact={a.contact} />
        ) : null}

        <div className="mt-10 flex flex-col gap-3 border-t border-(--color-border) pt-6 text-sm">
          <Link
            href="/associations"
            className="inline-flex items-center gap-1 text-(--color-primary) hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Toutes les associations
          </Link>
          <LegacySourceNote url={a.legacyUrl} />
        </div>
      </Section>
    </>
  )
}
