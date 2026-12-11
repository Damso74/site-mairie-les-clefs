import Image from 'next/image'
import Link from 'next/link'

import { DesktopNav } from '@/components/site/DesktopNav'
import { MobileNav } from '@/components/site/MobileNav'
import { getMediaUrl } from '@/lib/media'
import { getPayloadInstance } from '@/lib/payload'
import type { HeaderNavigation, SiteSetting } from '@/payload-types'

export type NavItem = {
  label: string
  href: string
  external?: boolean
  children?: NavItem[]
}

type RawHeaderItem = NonNullable<HeaderNavigation['items']>[number]
type RawHeaderChild = NonNullable<RawHeaderItem['children']>[number]

function toNavItem(raw: RawHeaderItem | RawHeaderChild): NavItem {
  if (raw.linkType === 'external') {
    return { label: raw.label, href: raw.href ?? '#', external: true }
  }
  return { label: raw.label, href: raw.internalPath ?? '/' }
}

function buildNavItems(nav: HeaderNavigation | null | undefined): NavItem[] {
  if (!nav?.items?.length) return DEFAULT_ITEMS
  const items = [...nav.items]
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((it) => {
      const base = toNavItem(it)
      const children = it.children?.length ? it.children.map(toNavItem) : undefined
      return children ? { ...base, children } : base
    })
  return items.length ? items : DEFAULT_ITEMS
}

const DEFAULT_ITEMS: NavItem[] = [
  { label: 'Accueil', href: '/' },
  {
    label: 'Le village',
    href: '/village',
    children: [
      { label: 'Histoire des Clefs', href: '/village/histoire' },
      { label: 'Le blason', href: '/village/blason' },
      { label: 'Le pont romain', href: '/village/pont-romain' },
      { label: 'Les Clefs en images', href: '/village/en-images' },
    ],
  },
  {
    label: 'Mairie',
    href: '/mairie',
    children: [
      { label: 'Élus', href: '/mairie/elus' },
      { label: 'Commissions', href: '/mairie/commissions' },
      { label: 'Agents municipaux', href: '/mairie/agents' },
      { label: 'Conseils municipaux', href: '/mairie/conseils-municipaux' },
      { label: 'Arrêtés du maire', href: '/mairie/arretes' },
      { label: 'Urbanisme', href: '/mairie/urbanisme' },
    ],
  },
  {
    label: 'Démarches',
    href: '/demarches',
    children: [
      { label: 'Toutes les démarches', href: '/demarches' },
      { label: 'Démarches administratives', href: '/p/demarches-administratives' },
      { label: 'Enfance & scolarité', href: '/demarches/enfance-scolarite' },
      { label: 'Urbanisme', href: '/mairie/urbanisme' },
    ],
  },
  {
    label: 'Vie locale',
    href: '/associations',
    children: [
      { label: 'Associations', href: '/associations' },
      { label: 'Loisirs', href: '/p/loisirs' },
      { label: 'Liens & numéros utiles', href: '/p/liens-numeros-utiles' },
    ],
  },
  {
    label: 'Actualités',
    href: '/actualites',
    children: [
      { label: 'Toutes les actualités', href: '/actualites' },
      { label: 'Agenda', href: '/agenda' },
    ],
  },
  { label: 'Documents', href: '/documents' },
  { label: 'Contact', href: '/contact' },
]

export async function SiteHeader() {
  const payload = await getPayloadInstance()
  let nav: HeaderNavigation | null = null
  let settings: SiteSetting | null = null
  try {
    nav = (await payload.findGlobal({ slug: 'header-navigation' })) as HeaderNavigation
    settings = (await payload.findGlobal({ slug: 'site-settings', depth: 1 })) as SiteSetting
  } catch {
    /* ignore — fallback values */
  }
  const items = buildNavItems(nav)
  const logoUrl = getMediaUrl(settings?.logo)

  return (
    <header className="sticky top-0 z-30 border-b border-(--color-border) bg-(--color-card)/95 backdrop-blur supports-[backdrop-filter]:bg-(--color-card)/80">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          aria-label="Mairie des Clefs — retour à l'accueil"
          className="flex items-center gap-2 rounded-sm font-semibold text-(--color-foreground) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
        >
          {logoUrl ? (
            <span className="relative inline-flex size-9 shrink-0 items-center justify-center overflow-hidden">
              <Image
                src={logoUrl}
                alt=""
                fill
                sizes="36px"
                className="object-contain"
                priority
              />
            </span>
          ) : (
            <span
              aria-hidden
              className="inline-flex size-8 items-center justify-center rounded-md bg-(--color-primary) text-(--color-primary-foreground) text-xs font-bold tracking-tight"
            >
              MC
            </span>
          )}
          <span className="text-base md:text-lg">Mairie des Clefs</span>
        </Link>

        <DesktopNav items={items} />

        <MobileNav items={items} />
      </div>
    </header>
  )
}
