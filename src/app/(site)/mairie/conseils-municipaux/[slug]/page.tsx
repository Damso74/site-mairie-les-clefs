import Link from 'next/link'
import { ArrowLeft, Download, ExternalLink } from 'lucide-react'
import { notFound } from 'next/navigation'

import { DocumentMeta } from '@/components/site/DocumentMeta'
import { LegacySourceNote } from '@/components/site/LegacySourceNote'
import { LexicalRich } from '@/components/site/LexicalRich'
import { PageHero } from '@/components/site/PageHero'
import { Card, CardContent } from '@/components/ui/card'
import { Section } from '@/components/ui/section'
import { findDocumentBySlug } from '@/lib/documents'
import { getMediaUrl } from '@/lib/media'

type Props = { params: Promise<{ slug: string }> }

export default async function ConseilDetailPage({ params }: Props) {
  const { slug } = await params
  const doc = await findDocumentBySlug(slug)
  if (!doc) notFound()

  const fileUrl = getMediaUrl(doc.file)

  return (
    <>
      <PageHero
        eyebrow="Conseil municipal"
        title={doc.title}
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Mairie', href: '/mairie' },
          { label: 'Conseils municipaux', href: '/mairie/conseils-municipaux' },
          { label: doc.title },
        ]}
      />
      <Section width="narrow">
        <Card>
          <CardContent className="flex flex-col gap-4 p-5">
            <DocumentMeta
              documentType={doc.documentType}
              sourceYear={doc.sourceYear}
              publishedAt={doc.publishedAt}
            />
            {doc.summary ? <LexicalRich data={doc.summary} /> : null}
            <div className="flex flex-wrap gap-3 text-sm">
              {fileUrl ? (
                <a
                  href={fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-(--color-primary) hover:underline"
                >
                  <Download className="size-4" aria-hidden />
                  Télécharger le document
                </a>
              ) : doc.legacyUrl ? (
                <a
                  href={doc.legacyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-(--color-primary) hover:underline"
                >
                  <ExternalLink className="size-4" aria-hidden />
                  Lien d’origine
                </a>
              ) : (
                <span className="text-(--color-muted-foreground)">
                  Fichier non disponible
                </span>
              )}
            </div>
            {doc.importNote ? (
              <p className="text-xs italic text-(--color-muted-foreground)">{doc.importNote}</p>
            ) : null}
          </CardContent>
        </Card>
        <div className="mt-8 text-sm">
          <Link
            href="/mairie/conseils-municipaux"
            className="inline-flex items-center gap-1 text-(--color-primary) hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Tous les conseils
          </Link>
        </div>
        <LegacySourceNote url={doc.legacyUrl} />
      </Section>
    </>
  )
}
