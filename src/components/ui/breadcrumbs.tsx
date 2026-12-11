import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

import { cn } from '@/lib/utils'

export type Crumb = { label: string; href?: string }

export function Breadcrumbs({
  items,
  className,
}: {
  items: Crumb[]
  className?: string
}) {
  return (
    <nav aria-label="Fil d’Ariane" className={cn('text-sm', className)}>
      <ol className="flex flex-wrap items-center gap-1 text-(--color-muted-foreground)">
        {items.map((item, i) => {
          const isLast = i === items.length - 1
          return (
            <li key={i} className="flex items-center gap-1">
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="hover:text-(--color-foreground) hover:underline"
                >
                  {item.label}
                </Link>
              ) : (
                <span aria-current={isLast ? 'page' : undefined} className="text-(--color-foreground)">
                  {item.label}
                </span>
              )}
              {!isLast ? <ChevronRight className="size-3.5 opacity-60" aria-hidden /> : null}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
