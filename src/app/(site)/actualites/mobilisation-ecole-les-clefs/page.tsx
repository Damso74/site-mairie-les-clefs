import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

import { EcoleMobilisationBloc } from '@/components/site/EcoleMobilisationBloc'
import { BreadcrumbJsonLd } from '@/components/site/JsonLd'
import { PageHero } from '@/components/site/PageHero'
import { Section } from '@/components/ui/section'

const TITLE = 'Non à la fermeture d’une classe à l’école des Clefs'
const DESCRIPTION =
  'La commune soutient les parents d’élèves et la FCPE pour préserver les quatre classes actuelles de l’école à la rentrée de septembre 2026.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/actualites/mobilisation-ecole-les-clefs' },
  openGraph: {
    type: 'article',
    title: TITLE,
    description: DESCRIPTION,
    url: '/actualites/mobilisation-ecole-les-clefs',
  },
}

export default function MobilisationEcolePage() {
  const breadcrumbs = [
    { label: 'Accueil', href: '/' },
    { label: 'Actualités', href: '/actualites' },
    { label: 'Mobilisation école' },
  ]

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbs} />
      <PageHero
        eyebrow="Mobilisation"
        title={TITLE}
        subtitle={DESCRIPTION}
        breadcrumbs={breadcrumbs}
      />

      <EcoleMobilisationBloc hideHeader />

      <Section width="narrow">
        <div className="flex flex-col gap-3 border-t border-(--color-border) pt-6 text-sm">
          <Link
            href="/actualites"
            className="inline-flex items-center gap-1 text-(--color-primary) hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Toutes les actualités
          </Link>
        </div>
      </Section>
    </>
  )
}
