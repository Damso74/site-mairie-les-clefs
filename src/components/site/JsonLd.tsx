/**
 * Composants JSON-LD pour SEO :
 *   - OrganizationJsonLd : schéma GovernmentOrganization de la mairie
 *     (affichage Knowledge Graph Google, résultats administrations locales).
 *   - BreadcrumbJsonLd : schéma BreadcrumbList pour afficher le chemin dans
 *     les résultats Google au lieu de l'URL brute.
 *   - EventJsonLd : schéma Event pour les fiches d'agenda.
 *
 * Le rendu se fait via un `<script type="application/ld+json">`. Le contenu
 * est sérialisé côté serveur, donc indexable par Google dès la 1ʳᵉ fetch.
 */
import { getPayloadInstance } from '@/lib/payload'
import { absoluteUrl, SITE } from '@/lib/site'
import type { SiteSetting } from '@/payload-types'

function Script({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify suffit : le navigateur lit application/ld+json comme
      // du JSON pur, pas de risque XSS tant que le contenu vient de Payload.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}

/** Schéma racine : mairie = GovernmentOrganization localisée. */
export async function OrganizationJsonLd() {
  let settings: SiteSetting | null = null
  try {
    const payload = await getPayloadInstance()
    settings = (await payload.findGlobal({ slug: 'site-settings' })) as SiteSetting
  } catch {
    // pas de DB = fallback sur SITE.*, pas bloquant
  }

  const addressLines = (settings?.address ?? '3223 rue des Clefs\n74230 Les Clefs')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
  const zipCity = addressLines[addressLines.length - 1] ?? '74230 Les Clefs'
  const postalMatch = zipCity.match(/^(\d{5})\s+(.+)$/)
  const postalCode = postalMatch?.[1] ?? '74230'
  const city = postalMatch?.[2] ?? 'Les Clefs'
  const street = addressLines.slice(0, -1).join(', ') || addressLines[0] || ''

  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'GovernmentOrganization',
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    inLanguage: 'fr-FR',
    areaServed: {
      '@type': 'City',
      name: 'Les Clefs',
      containedInPlace: {
        '@type': 'AdministrativeArea',
        name: 'Haute-Savoie',
      },
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: street,
      postalCode,
      addressLocality: city,
      addressCountry: 'FR',
    },
  }

  if (settings?.phone) {
    data.telephone = settings.phone
    data.contactPoint = {
      '@type': 'ContactPoint',
      telephone: settings.phone,
      contactType: 'customer service',
      areaServed: 'FR',
      availableLanguage: ['French'],
      ...(settings.email ? { email: settings.email } : {}),
    }
  }
  if (settings?.email) data.email = settings.email

  return <Script data={data} />
}

export type BreadcrumbItem = { label: string; href?: string }

/** Fil d'Ariane JSON-LD : affichage "Accueil › Démarches › Passeport" sur Google. */
export function BreadcrumbJsonLd({ items }: { items: BreadcrumbItem[] }) {
  if (!items.length) return null
  const data = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.label,
      ...(item.href ? { item: absoluteUrl(item.href) } : {}),
    })),
  }
  return <Script data={data} />
}

export type EventJsonLdProps = {
  name: string
  slug: string
  startDate: string
  endDate?: string | null
  location?: string | null
  description?: string | null
}

/** Événement d'agenda : Google peut afficher date + lieu dans les résultats. */
export function EventJsonLd({
  name,
  slug,
  startDate,
  endDate,
  location,
  description,
}: EventJsonLdProps) {
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name,
    startDate,
    url: absoluteUrl(`/agenda/${slug}`),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    organizer: {
      '@type': 'GovernmentOrganization',
      name: SITE.name,
      url: SITE.url,
    },
  }
  if (endDate) data.endDate = endDate
  if (description) data.description = description
  if (location) {
    data.location = {
      '@type': 'Place',
      name: location,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Les Clefs',
        postalCode: '74230',
        addressCountry: 'FR',
      },
    }
  }
  return <Script data={data} />
}
