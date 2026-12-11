import type { Metadata } from 'next'
import Link from 'next/link'
import { Mail, Phone } from 'lucide-react'

import { ContactCard } from '@/components/site/ContactCard'
import { PageHero } from '@/components/site/PageHero'
import { PageIntro } from '@/components/site/PageIntro'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Section } from '@/components/ui/section'
import { getPayloadInstance } from '@/lib/payload'
import type { SiteSetting } from '@/payload-types'

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Coordonnées, horaires d’accueil et moyens de joindre la mairie des Clefs.',
}

export default async function ContactPage() {
  const payload = await getPayloadInstance()
  let settings: SiteSetting | null = null
  try {
    settings = (await payload.findGlobal({ slug: 'site-settings' })) as SiteSetting
  } catch {
    /* fallback */
  }

  const hasContent = !!(
    settings?.address ||
    settings?.phone ||
    settings?.email ||
    settings?.openingHours
  )

  return (
    <>
      <PageHero
        eyebrow="Mairie"
        title="Contact — Mairie des Clefs"
        subtitle="Coordonnées, horaires et accueil du public."
        breadcrumbs={[{ label: 'Accueil', href: '/' }, { label: 'Contact' }]}
        actions={
          <div className="flex flex-wrap gap-2">
            {settings?.phone ? (
              <Button asChild variant="secondary" size="sm">
                <a href={`tel:${settings.phone.replace(/\s/g, '')}`}>
                  <Phone className="size-4" aria-hidden />
                  Appeler
                </a>
              </Button>
            ) : null}
            {settings?.email ? (
              <Button asChild variant="secondary" size="sm">
                <a href={`mailto:${settings.email}`}>
                  <Mail className="size-4" aria-hidden />
                  Écrire
                </a>
              </Button>
            ) : null}
          </div>
        }
      />
      <Section width="narrow">
        <PageIntro>
          Pour toute demande administrative, privilégiez l’accueil pendant les horaires
          d’ouverture. Pour les situations urgentes, contactez-nous par téléphone.
        </PageIntro>
        {hasContent ? (
          <ContactCard
            address={settings?.address}
            phone={settings?.phone}
            email={settings?.email}
            openingHours={settings?.openingHours}
          />
        ) : (
          <EmptyState
            title="Coordonnées à compléter"
            description="Renseignez le global « site-settings » dans l’admin Payload."
            actions={
              <Button asChild variant="secondary">
                <Link href="/admin/globals/site-settings">Ouvrir dans l’admin</Link>
              </Button>
            }
          />
        )}
      </Section>
    </>
  )
}
