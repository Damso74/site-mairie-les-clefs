import Image from 'next/image'
import Link from 'next/link'

import { LexicalRich } from '@/components/site/LexicalRich'
import { getMediaAlt, getMediaUrl } from '@/lib/media'
import { cn } from '@/lib/utils'

/**
 * Rend les « sections thématiques » d'une page (champ `sections` de la
 * collection Pages). Chaque section = titre + texte + photos + bouton CTA
 * optionnel. Les sections alternent gauche/droite (zig-zag) pour casser la
 * monotonie d'une longue liste d'équipements.
 *
 * Utilisé sur /loisirs (Tennis, Pétanque, Barbecue, Aire de jeux). Peut être
 * réutilisé pour d'autres pages à sous-sections visuelles.
 */

export type PageSectionImage = {
  image?: unknown
  caption?: string | null
  id?: string | null
}

export type PageSectionItem = {
  title?: string | null
  anchor?: string | null
  body?: unknown
  images?: PageSectionImage[] | null
  ctaLabel?: string | null
  ctaHref?: string | null
  id?: string | null
}

type Props = {
  sections: PageSectionItem[]
  className?: string
}

function slugify(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined
  const s = raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
  return s || undefined
}

function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href)
}

function renderImages(images: PageSectionImage[], title: string) {
  const usable = images
    .map((img) => ({
      url: getMediaUrl(img.image),
      alt: getMediaAlt(img.image) || title,
      caption: img.caption ?? null,
      key: img.id ?? getMediaUrl(img.image) ?? Math.random().toString(36),
    }))
    .filter((i): i is { url: string; alt: string; caption: string | null; key: string } =>
      Boolean(i.url),
    )
  if (usable.length === 0) return null

  if (usable.length === 1) {
    const p = usable[0]
    return (
      <figure className="flex flex-col gap-2">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md shadow-sm">
          <Image
            src={p.url}
            alt={p.alt}
            fill
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 100vw"
            className="object-cover"
          />
        </div>
        {p.caption ? (
          <figcaption className="text-xs text-(--color-muted-foreground)">
            {p.caption}
          </figcaption>
        ) : null}
      </figure>
    )
  }

  return (
    <ul className="grid grid-cols-2 gap-3">
      {usable.map((p) => (
        <li key={p.key} className="flex flex-col gap-1.5">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md shadow-sm">
            <Image
              src={p.url}
              alt={p.alt}
              fill
              sizes="(min-width: 1024px) 190px, (min-width: 640px) 22vw, 50vw"
              className="object-cover"
            />
          </div>
          {p.caption ? (
            <figcaption className="text-xs leading-snug text-(--color-muted-foreground)">
              {p.caption}
            </figcaption>
          ) : null}
        </li>
      ))}
    </ul>
  )
}

function renderCta(label: string, href: string) {
  const external = isExternal(href)
  const classes =
    'inline-flex items-center gap-1.5 rounded-md border border-(--color-primary) px-3 py-1.5 text-sm font-medium text-(--color-primary) transition hover:bg-(--color-primary) hover:text-white'
  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer noopener" className={classes}>
        {label}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M15 3h6v6" />
          <path d="M10 14 21 3" />
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
        </svg>
      </a>
    )
  }
  return (
    <Link href={href} className={classes}>
      {label}
    </Link>
  )
}

export function PageSections({ sections, className }: Props) {
  const rendered = sections.filter((s) => s.title && s.title.trim())
  if (rendered.length === 0) return null

  return (
    <div className={cn('flex flex-col gap-12', className)}>
      {rendered.map((section, idx) => {
        const title = section.title!.trim()
        const anchor = slugify(section.anchor || title)
        const images = Array.isArray(section.images) ? section.images : []
        const hasCta =
          typeof section.ctaLabel === 'string' &&
          section.ctaLabel.trim() !== '' &&
          typeof section.ctaHref === 'string' &&
          section.ctaHref.trim() !== ''
        const reverse = idx % 2 === 1

        return (
          <section
            key={section.id ?? anchor ?? `section-${idx}`}
            id={anchor}
            className="scroll-mt-24"
            aria-labelledby={anchor ? `${anchor}-title` : undefined}
          >
            <div
              className={cn(
                'grid gap-6 md:grid-cols-5 md:items-start md:gap-10',
                reverse ? 'md:[&>*:first-child]:order-2' : null,
              )}
            >
              <div className="md:col-span-3">
                <h2
                  id={anchor ? `${anchor}-title` : undefined}
                  className="text-2xl font-semibold tracking-tight text-neutral-900"
                >
                  {title}
                </h2>
                {section.body ? (
                  <div className="mt-3">
                    <LexicalRich data={section.body} />
                  </div>
                ) : null}
                {hasCta ? (
                  <div className="mt-5">
                    {renderCta(section.ctaLabel!.trim(), section.ctaHref!.trim())}
                  </div>
                ) : null}
              </div>
              {images.length > 0 ? (
                <div className="md:col-span-2">{renderImages(images, title)}</div>
              ) : null}
            </div>
          </section>
        )
      })}
    </div>
  )
}
