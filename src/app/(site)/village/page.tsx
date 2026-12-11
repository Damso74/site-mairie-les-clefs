import type { LucideIcon } from 'lucide-react'
import { Images, Landmark, ScrollText } from 'lucide-react'

import { ContentGrid } from '@/components/site/ContentGrid'
import { HubCard } from '@/components/site/HubCard'
import { PageHero } from '@/components/site/PageHero'
import { Section, SectionHeader } from '@/components/ui/section'

type HubSection = {
  href: string
  title: string
  description: string
  Icon: LucideIcon
}

const SECTIONS: HubSection[] = [
  {
    href: '/village/histoire',
    title: 'Histoire des Clefs',
    description:
      "Ancien chef-lieu de mandement féodal, la commune des Clefs et ses hameaux, des monuments aux chapelles rurales.",
    Icon: ScrollText,
  },
  {
    href: '/village/blason',
    title: 'Le blason des Clefs',
    description:
      "De gueules à la croix d'or chargée de cinq étoiles d'azur — petite histoire du blason héraldique.",
    Icon: Landmark,
  },
  {
    href: '/village/en-images',
    title: 'Les Clefs en images',
    description: 'Paysages, hameaux et patrimoine bâti de la commune.',
    Icon: Images,
  },
]

export default function VillageIndexPage() {
  return (
    <>
      <PageHero
        eyebrow="La commune"
        title="Le village"
        subtitle="À la rencontre des Clertains — histoire, blason et patrimoine des Clefs."
        breadcrumbs={[{ label: 'Accueil', href: '/' }, { label: 'Le village' }]}
      />
      <Section>
        <SectionHeader title="Découvrir Les Clefs" />
        <ContentGrid cols={3}>
          {SECTIONS.map((s) => (
            <li key={s.href}>
              <HubCard
                href={s.href}
                title={s.title}
                description={s.description}
                Icon={s.Icon}
              />
            </li>
          ))}
        </ContentGrid>
      </Section>
    </>
  )
}
