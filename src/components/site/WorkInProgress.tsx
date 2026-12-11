import { Hammer } from 'lucide-react'

import { PageHero } from '@/components/site/PageHero'
import { EmptyState } from '@/components/ui/empty-state'
import { Section } from '@/components/ui/section'
import type { Crumb } from '@/components/ui/breadcrumbs'

type Props = {
  title: string
  eyebrow?: string
  breadcrumbs?: Crumb[]
}

export function WorkInProgress({ title, eyebrow, breadcrumbs }: Props) {
  return (
    <>
      <PageHero
        eyebrow={eyebrow ?? 'En cours'}
        title={title}
        breadcrumbs={breadcrumbs}
      />
      <Section width="narrow">
        <EmptyState
          icon={<Hammer className="size-8" aria-hidden />}
          title="Section en cours d’aménagement"
          description="Cette page sera bientôt enrichie avec les contenus de la commune."
        />
      </Section>
    </>
  )
}
