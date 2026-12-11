import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { notFound } from 'next/navigation'

import { EditorialNotice } from '@/components/site/EditorialNotice'
import { LegacySourceNote } from '@/components/site/LegacySourceNote'
import { LexicalRich } from '@/components/site/LexicalRich'
import { PageHero } from '@/components/site/PageHero'
import { Section } from '@/components/ui/section'
import { isLexicalStub } from '@/lib/lexical'
import { getPayloadInstance } from '@/lib/payload'
import { buildSeoMetadata } from '@/lib/seo-metadata'
import type { Commission } from '@/payload-types'

type Props = { params: Promise<{ slug: string }> }

async function findCommission(slug: string): Promise<Commission | null> {
  const payload = await getPayloadInstance()
  const res = await payload.find({
    collection: 'commissions',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
  })
  return (res.docs[0] as Commission) ?? null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const commission = await findCommission(slug)
  if (!commission) return { title: 'Commission introuvable' }
  return buildSeoMetadata({
    doc: commission,
    fallbackTitle: commission.title,
    fallbackDescription:
      commission.summary ??
      `Commission municipale de la commune des Clefs — ${commission.title}.`,
    canonicalPath: `/mairie/commissions/${slug}`,
    openGraphType: 'website',
  })
}

export default async function CommissionDetailPage({ params }: Props) {
  const { slug } = await params
  const commission = await findCommission(slug)
  if (!commission) notFound()

  const hasRealDescription = !isLexicalStub(commission.description)

  return (
    <>
      <PageHero
        eyebrow="Commission"
        title={commission.title}
        subtitle={commission.summary ?? undefined}
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Mairie', href: '/mairie' },
          { label: 'Commissions', href: '/mairie/commissions' },
          { label: commission.title },
        ]}
      />
      <Section width="narrow">
        {hasRealDescription ? (
          <LexicalRich data={commission.description} />
        ) : (
          <EditorialNotice tone="info">
            Le détail des missions de cette commission sera publié prochainement.
          </EditorialNotice>
        )}
        <div className="mt-10 text-sm">
          <Link
            href="/mairie/commissions"
            className="inline-flex items-center gap-1 text-(--color-primary) hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Toutes les commissions
          </Link>
        </div>
        <LegacySourceNote url={commission.legacyUrl} />
      </Section>
    </>
  )
}
