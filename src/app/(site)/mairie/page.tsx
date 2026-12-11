import type { LucideIcon } from 'lucide-react'
import {
  FileSignature,
  FileText,
  Gavel,
  LandPlot,
  Users,
  UserSquare2,
} from 'lucide-react'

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
    href: '/mairie/elus',
    title: 'Élus',
    description: 'Maire, adjoints et conseillers municipaux.',
    Icon: UserSquare2,
  },
  {
    href: '/mairie/agents',
    title: 'Agents municipaux',
    description: 'Les services et l’équipe de la commune.',
    Icon: Users,
  },
  {
    href: '/mairie/commissions',
    title: 'Commissions',
    description: 'Les commissions thématiques du conseil.',
    Icon: FileSignature,
  },
  {
    href: '/mairie/conseils-municipaux',
    title: 'Conseils municipaux',
    description: 'Comptes rendus et délibérations.',
    Icon: FileText,
  },
  {
    href: '/mairie/arretes',
    title: 'Arrêtés',
    description: 'Arrêtés du maire par année.',
    Icon: Gavel,
  },
  {
    href: '/mairie/urbanisme',
    title: 'Urbanisme',
    description: 'Certificats, déclarations et permis d’urbanisme.',
    Icon: LandPlot,
  },
]

export default function MairieIndexPage() {
  return (
    <>
      <PageHero
        eyebrow="La commune"
        title="Mairie"
        subtitle="Organisation, élus, services et publications officielles."
        breadcrumbs={[{ label: 'Accueil', href: '/' }, { label: 'Mairie' }]}
      />
      <Section>
        <SectionHeader title="Explorer la mairie" />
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
