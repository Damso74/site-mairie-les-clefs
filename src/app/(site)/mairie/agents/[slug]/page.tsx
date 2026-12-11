import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { notFound } from 'next/navigation'

import { ContactBlock } from '@/components/site/ContactBlock'
import { EditorialNotice } from '@/components/site/EditorialNotice'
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
import type { MunicipalStaff } from '@/payload-types'

type Props = { params: Promise<{ slug: string }> }

async function findAgent(slug: string): Promise<MunicipalStaff | null> {
  const payload = await getPayloadInstance()
  const res = await payload.find({
    collection: 'municipal-staff',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
  })
  return (res.docs[0] as MunicipalStaff) ?? null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const agent = await findAgent(slug)
  if (!agent) return { title: 'Agent introuvable' }
  return buildSeoMetadata({
    doc: agent,
    fallbackTitle: `${agent.name}${agent.function ? ' — ' + agent.function : ''}`,
    fallbackDescription: `Agent de la commune des Clefs — ${agent.name}.`,
    fallbackImage: agent.photo,
    canonicalPath: `/mairie/agents/${slug}`,
    openGraphType: 'website',
  })
}

export default async function AgentDetailPage({ params }: Props) {
  const { slug } = await params
  const agent = await findAgent(slug)
  if (!agent) notFound()

  const photo = getMediaUrl(agent.photo)
  const hasRealBio = !isLexicalStub(agent.bio)

  return (
    <>
      <PageHero
        eyebrow={agent.function ?? 'Agent municipal'}
        title={agent.name}
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Mairie', href: '/mairie' },
          { label: 'Agents', href: '/mairie/agents' },
          { label: agent.name },
        ]}
      />
      <Section width="narrow">
        <Card>
          <CardContent className="flex flex-col gap-6 p-5 md:flex-row md:items-start">
            {photo ? (
              <div className="relative size-32 shrink-0 overflow-hidden rounded-lg bg-(--color-muted)">
                <Image src={photo} alt="" fill sizes="128px" className="object-cover" />
              </div>
            ) : (
              <MissingPhotoFallback name={agent.name} size="lg" />
            )}
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-semibold text-neutral-900">
                {agent.name}
              </h2>
              {agent.function ? (
                <p className="mt-1 text-sm text-(--color-muted-foreground)">
                  {agent.function}
                </p>
              ) : null}
              {hasRealBio ? (
                <div className="mt-4">
                  <LexicalRich data={agent.bio} />
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>

        {agent.contact && (agent.contact.phone || agent.contact.email || agent.contact.address || agent.contact.websiteUrl || agent.contact.note) ? (
          <ContactBlock className="mt-6" title="Contact public" contact={agent.contact} />
        ) : null}

        {!photo && !hasRealBio ? (
          <EditorialNotice tone="info" className="mt-6">
            La fiche de cet agent sera complétée prochainement. Pour contacter les services
            de la mairie, rendez-vous sur la page contact.
          </EditorialNotice>
        ) : null}

        <div className="mt-8 text-sm">
          <Link
            href="/mairie/agents"
            className="inline-flex items-center gap-1 text-(--color-primary) hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Retour aux agents
          </Link>
        </div>
        <LegacySourceNote url={agent.legacyUrl} />
      </Section>
    </>
  )
}
