import type { Metadata } from 'next'

import { PageHero } from '@/components/site/PageHero'
import { Section } from '@/components/ui/section'
import { getPayloadInstance } from '@/lib/payload'
import { SITE_INDEXABLE } from '@/lib/site'
import type { SiteSetting } from '@/payload-types'

export const metadata: Metadata = {
  title: 'Mentions légales',
  description:
    'Mentions légales du site officiel de la mairie des Clefs : éditeur, directeur de la publication, hébergement et informations RGPD.',
  robots: { index: SITE_INDEXABLE, follow: SITE_INDEXABLE },
}

const DEFAULT_ADDRESS = '3223 rue des Clefs\n74230 Les Clefs'
const DEFAULT_PHONE = '+33 (0)4 50 02 95 01'
const DEFAULT_EMAIL = 'mairie@lesclefs.fr'
const DEFAULT_COMMUNE = 'Les Clefs'

export default async function MentionsLegalesPage() {
  let settings: SiteSetting | null = null
  try {
    const payload = await getPayloadInstance()
    settings = (await payload.findGlobal({ slug: 'site-settings' })) as SiteSetting
  } catch {
    /* fallback sur les valeurs officielles si le global est indisponible */
  }

  const communeName = settings?.communeName || DEFAULT_COMMUNE
  const address = settings?.address || DEFAULT_ADDRESS
  const phone = settings?.phone || DEFAULT_PHONE
  const email = settings?.email || DEFAULT_EMAIL

  const addressLines = address.split(/\r?\n/).filter(Boolean)
  const lastUpdated = new Date().toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
  })

  return (
    <>
      <PageHero
        eyebrow="Informations légales"
        title="Mentions légales"
        subtitle="Informations relatives à l’éditeur, à l’hébergement et à l’utilisation de ce site."
        breadcrumbs={[
          { label: 'Accueil', href: '/' },
          { label: 'Mentions légales' },
        ]}
      />
      <Section width="narrow">
        <div className="prose-cms">
          <p>
            Conformément aux dispositions des articles 6-III et 19 de la loi n° 2004-575
            du 21 juin 2004 pour la confiance dans l’économie numérique (LCEN), il est
            précisé aux utilisateurs du site l’identité des différents intervenants dans
            le cadre de sa réalisation et de son suivi.
          </p>

          <h2>Éditeur du site</h2>
          <p>
            Le présent site est édité par la <strong>Mairie de {communeName}</strong>,
            collectivité territoriale.
          </p>
          <address className="not-italic">
            {addressLines.map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
            <span className="block">
              Téléphone : <a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a>
            </span>
            <span className="block">
              Courriel : <a href={`mailto:${email}`}>{email}</a>
            </span>
          </address>

          <h2>Directeur de la publication</h2>
          <p>
            Le directeur de la publication est Monsieur le Maire de la commune de{' '}
            {communeName}, en sa qualité de représentant légal de la collectivité.
          </p>

          <h2>Hébergement</h2>
          <p>Le site est hébergé par&nbsp;:</p>
          <p>
            <strong>Vercel Inc.</strong>
            <br />
            340 S Lemon Ave #4133, Walnut, CA 91789, États-Unis
            <br />
            Site&nbsp;:{' '}
            <a
              href="https://vercel.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              https://vercel.com
            </a>
          </p>

          <h2>Propriété intellectuelle</h2>
          <p>
            L’ensemble des contenus publiés sur ce site (textes, photographies,
            illustrations, logos, vidéos, documents téléchargeables) est, sauf mention
            contraire, la propriété exclusive de la commune de {communeName} ou de ses
            partenaires. Toute reproduction, représentation, diffusion ou
            rediffusion, totale ou partielle, est interdite sans autorisation
            préalable et écrite de la mairie, conformément au Code de la propriété
            intellectuelle.
          </p>
          <p>
            Les éléments mis à disposition au titre de données publiques (arrêtés,
            comptes rendus de conseils municipaux, documents d’urbanisme) demeurent
            librement consultables dans les conditions prévues par la réglementation
            en vigueur.
          </p>

          <h2>Liens hypertextes</h2>
          <p>
            Le site peut contenir des liens vers des sites tiers. La mairie de{' '}
            {communeName} n’exerce aucun contrôle sur ces sites et décline toute
            responsabilité quant à leur contenu, leur politique de confidentialité ou
            leur disponibilité.
          </p>

          <h2>Données personnelles</h2>
          <p>
            Conformément au règlement (UE) 2016/679 du 27 avril 2016 (RGPD) et à la loi
            « Informatique et Libertés » du 6 janvier 1978 modifiée, vous disposez d’un
            droit d’accès, de rectification, d’effacement, de limitation, d’opposition
            et de portabilité sur les données personnelles vous concernant.
          </p>
          <p>
            Les données collectées via les formulaires du site sont utilisées
            uniquement pour répondre à votre demande et ne font l’objet d’aucune
            communication à des tiers à des fins commerciales.
          </p>
          <p>
            Pour exercer vos droits, vous pouvez écrire à la mairie à l’adresse
            postale mentionnée ci-dessus ou par courriel à{' '}
            <a href={`mailto:${email}`}>{email}</a>. Vous avez également la possibilité
            d’introduire une réclamation auprès de la Commission nationale de
            l’informatique et des libertés (CNIL) —{' '}
            <a
              href="https://www.cnil.fr"
              target="_blank"
              rel="noopener noreferrer"
            >
              www.cnil.fr
            </a>
            .
          </p>

          <h2>Cookies</h2>
          <p>
            Ce site utilise uniquement des cookies techniques strictement nécessaires
            à son bon fonctionnement. Aucun cookie publicitaire ni traceur de
            mesure d’audience non exempté ne sont déposés sans votre consentement.
          </p>

          <h2>Accessibilité</h2>
          <p>
            La mairie de {communeName} s’engage à rendre son site internet accessible
            conformément à l’article 47 de la loi n° 2005-102 du 11 février 2005. Si
            vous rencontrez un défaut d’accessibilité vous empêchant d’accéder à un
            contenu ou à une fonctionnalité, vous pouvez nous le signaler par
            courriel à <a href={`mailto:${email}`}>{email}</a>.
          </p>

          <h2>Crédits</h2>
          <p>
            Conception et développement&nbsp;: commune de {communeName}. Ce site
            s’appuie sur des technologies libres (Next.js, Payload CMS, Tailwind CSS)
            et sur les contenus fournis par les services municipaux.
          </p>

          <p className="text-sm text-(--color-muted-foreground)">
            Dernière mise à jour&nbsp;: {lastUpdated}.
          </p>
        </div>
      </Section>
    </>
  )
}
