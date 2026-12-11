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
import { MissingPhotoFallback } from '@/components/site/MissingPhotoFallback'
import { PageHero } from '@/components/site/PageHero'
import { Card, CardContent } from '@/components/ui/card'
import { Section } from '@/components/ui/section'
import { isLexicalStub } from '@/lib/lexical'
import { getMediaUrl } from '@/lib/media'
import { getPayloadInstance } from '@/lib/payload'
import { buildSeoMetadata } from '@/lib/seo-metadata'
import type { ElectedOfficial } from '@/payload-types'

type Props = { params: Promise<{ slug: string }> }

async function findElu(slug: string): Promise<ElectedOfficial | null> {
  const payload = await getPayloadInstance()
  const res = await payload.find({
    collection: 'elected-officials',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
  })
  return (res.docs[0] as ElectedOfficial) ?? null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const elu = await findElu(slug)
  if (!elu) return { title: 'Élu introuvable' }
  return buildSeoMetadata({
    doc: elu,
    fallbackTitle: `${elu.name}${elu.role ? ' — ' + elu.role : ''}`,
    fallbackDescription: `Présentation de ${elu.name}, ${elu.role ?? 'élu'} de la commune des Clefs.`,
    fallbackImage: elu.photo,
    canonicalPath: `/mairie/elus/${slug}`,
    openGraphType: 'website',
  })
}

export async function generateStaticParams() {
  try {
    const payload = await getPayloadInstance()
    const res = await payload.find({
      collection: 'elected-officials',
      limit: 200,
      pagination: false,
      depth: 0,
    })
    return res.docs.map((d) => ({ slug: (d as { slug: string }).slug }))
  } catch {
    return []
  }
}

export default async function EluDetailPage({ params }: Props) {
  const { slug } = await params
  const elu = await findElu(slug)
  if (!elu) notFound()

  const photo = getMediaUrl(elu.photo)
  const hasRealBio = !isLexicalStub(elu.bio)
  const breadcrumbs = [
    { label: 'Accueil', href: '/' },
    { label: 'Mairie', href: '/mairie' },
    { label: 'Élus', href: '/mairie/elus' },
    { label: elu.name },
  ]

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbs} />
      <PageHero
        eyebrow={elu.role ?? 'Élu'}
        title={elu.name}
        breadcrumbs={breadcrumbs}
      />
      <Section width="narrow">
        <Card>
          <CardContent className="flex flex-col gap-6 p-5 md:flex-row md:items-start">
            {photo ? (
              <div className="relative size-32 shrink-0 overflow-hidden rounded-lg bg-(--color-muted)">
                <Image src={photo} alt="" fill sizes="128px" className="object-cover" />
              </div>
            ) : (
              <MissingPhotoFallback name={elu.name} size="lg" />
            )}
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-semibold text-neutral-900">{elu.name}</h2>
              {elu.role ? (
                <p className="mt-1 text-sm text-(--color-muted-foreground)">{elu.role}</p>
              ) : null}
              {hasRealBio ? (
                <div className="mt-4">
                  <LexicalRich data={elu.bio} />
                </div>
              ) : (
                <p className="mt-4 text-sm text-(--color-muted-foreground)">
                  Biographie à venir. Pour toute question relative à cette fonction,
                  contactez la mairie.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {elu.contact && (elu.contact.phone || elu.contact.email || elu.contact.address || elu.contact.websiteUrl || elu.contact.note) ? (
          <ContactBlock className="mt-6" title="Contact public" contact={elu.contact} />
        ) : null}

        {!photo && !hasRealBio ? (
          <EditorialNotice tone="info" className="mt-6">
            La photo et la biographie de cet élu seront prochainement publiées.
          </EditorialNotice>
        ) : null}

        <div className="mt-8 text-sm">
          <Link
            href="/mairie/elus"
            className="inline-flex items-center gap-1 text-(--color-primary) hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Retour aux élus
          </Link>
        </div>
        <LegacySourceNote url={elu.legacyUrl} />
      </Section>
    </>
  )
}
