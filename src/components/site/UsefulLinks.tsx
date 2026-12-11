import { ArrowUpRight, Link2 } from 'lucide-react'

import { cn } from '@/lib/utils'

export type UsefulLink = {
  label?: string | null
  url?: string | null
  description?: string | null
  partner?: string | null
  id?: string | null
}

type Props = {
  links: UsefulLink[]
  title?: string
  className?: string
}

function isExternal(url: string): boolean {
  return /^https?:\/\//i.test(url)
}

/** Liste de liens utiles externes (prise de rendez-vous, sites partenaires). */
export function UsefulLinks({
  links,
  title = 'Liens et services utiles',
  className,
}: Props) {
  const valid = links.filter((l) => (l.label ?? '').trim() && (l.url ?? '').trim())
  if (valid.length === 0) return null

  return (
    <section
      className={cn(
        'overflow-hidden rounded-lg border border-(--color-border) bg-(--color-card)',
        className,
      )}
      aria-labelledby="useful-links-title"
    >
      <header className="flex items-start gap-3 border-b border-(--color-border) bg-(--color-muted) px-5 py-4">
        <span
          aria-hidden
          className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-primary-50 text-primary-700"
        >
          <Link2 className="size-4" />
        </span>
        <h3
          id="useful-links-title"
          className="text-base font-semibold text-neutral-900"
        >
          {title}
        </h3>
      </header>

      <ul className="divide-y divide-(--color-border)">
        {valid.map((link, i) => {
          const url = link.url!
          const external = isExternal(url)
          return (
            <li key={link.id ?? i}>
              <a
                href={url}
                target={external ? '_blank' : undefined}
                rel={external ? 'noreferrer' : undefined}
                className="group flex items-start gap-3 px-5 py-4 transition-colors hover:bg-(--color-muted)"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-(--color-foreground) group-hover:text-(--color-primary)">
                      {link.label}
                    </span>
                    {link.partner ? (
                      <span className="truncate text-xs text-(--color-muted-foreground)">
                        — {link.partner}
                      </span>
                    ) : null}
                  </div>
                  {link.description ? (
                    <p className="mt-0.5 text-sm text-(--color-muted-foreground)">
                      {link.description}
                    </p>
                  ) : null}
                  {external ? (
                    <p className="mt-1 truncate text-xs text-(--color-muted-foreground)">
                      {url}
                    </p>
                  ) : null}
                </div>
                <ArrowUpRight
                  className="mt-0.5 size-4 shrink-0 text-(--color-muted-foreground) transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-(--color-primary)"
                  aria-hidden
                />
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
