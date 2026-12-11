import Link from 'next/link'
import { Mail, MapPin, Phone } from 'lucide-react'

import { getPayloadInstance } from '@/lib/payload'
import type { Footer as FooterGlobal, SiteSetting } from '@/payload-types'

function defaultColumns(): NonNullable<FooterGlobal['columns']> {
  return [
    {
      title: 'Mairie',
      links: [
        { label: 'Élus', href: '/mairie/elus' },
        { label: 'Démarches', href: '/demarches' },
      ],
    },
    {
      title: 'Infos',
      links: [
        { label: 'Actualités', href: '/actualites' },
        { label: 'Documents', href: '/documents' },
        { label: 'Associations', href: '/associations' },
      ],
    },
  ]
}

export async function SiteFooter() {
  const payload = await getPayloadInstance()
  let footer: FooterGlobal | null = null
  let settings: SiteSetting | null = null
  try {
    footer = (await payload.findGlobal({ slug: 'footer' })) as FooterGlobal
    settings = (await payload.findGlobal({ slug: 'site-settings' })) as SiteSetting
  } catch {
    /* fallback */
  }
  const columns = footer?.columns?.length ? footer.columns : defaultColumns()
  const legalLinks = footer?.legalLinks ?? []
  const copyright =
    footer?.copyright || `© ${new Date().getFullYear()} Mairie des Clefs`

  return (
    <footer className="mt-16 border-t border-(--color-border) bg-(--color-card)">
      <div className="container-page py-10">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <p className="text-base font-semibold text-neutral-900">
              Mairie des Clefs
            </p>
            <ul className="mt-3 space-y-2 text-sm text-(--color-muted-foreground)">
              {settings?.address ? (
                <li className="flex items-start gap-2">
                  <MapPin
                    className="mt-0.5 size-4 shrink-0 text-(--color-muted-foreground)"
                    aria-hidden
                  />
                  <span className="whitespace-pre-line">{settings.address}</span>
                </li>
              ) : null}
              {settings?.phone ? (
                <li className="flex items-start gap-2">
                  <Phone
                    className="mt-0.5 size-4 shrink-0 text-(--color-muted-foreground)"
                    aria-hidden
                  />
                  <a
                    className="hover:text-(--color-foreground)"
                    href={`tel:${settings.phone.replace(/\s/g, '')}`}
                  >
                    {settings.phone}
                  </a>
                </li>
              ) : null}
              {settings?.email ? (
                <li className="flex items-start gap-2">
                  <Mail
                    className="mt-0.5 size-4 shrink-0 text-(--color-muted-foreground)"
                    aria-hidden
                  />
                  <a
                    className="hover:text-(--color-foreground) break-all"
                    href={`mailto:${settings.email}`}
                  >
                    {settings.email}
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
          {columns.map((col, i) => (
            <div key={i}>
              <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-(--color-muted-foreground)">
                {col.title}
              </p>
              <ul className="space-y-2 text-sm">
                {col.links?.map((link, j) => (
                  <li key={j}>
                    <Link
                      href={link.href}
                      className="text-(--color-foreground) hover:text-(--color-primary) hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-(--color-border)">
        <div className="container-page flex flex-col-reverse items-start justify-between gap-3 py-4 text-xs text-(--color-muted-foreground) md:flex-row md:items-center">
          <p>{copyright}</p>
          {legalLinks.length > 0 ? (
            <ul className="flex flex-wrap gap-4">
              {legalLinks.map((l, i) => (
                <li key={i}>
                  <Link href={l.href} className="hover:text-(--color-foreground) hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </footer>
  )
}
