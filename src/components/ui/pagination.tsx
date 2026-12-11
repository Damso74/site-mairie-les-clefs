import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { cn } from '@/lib/utils'

type Props = {
  basePath: string
  current: number
  totalPages: number
  hasPrev: boolean
  hasNext: boolean
  className?: string
}

function pageHref(basePath: string, page: number) {
  if (page <= 1) return basePath
  const sep = basePath.includes('?') ? '&' : '?'
  return `${basePath}${sep}page=${page}`
}

export function Pagination({
  basePath,
  current,
  totalPages,
  hasPrev,
  hasNext,
  className,
}: Props) {
  if (totalPages <= 1) return null
  return (
    <nav
      aria-label="Pagination"
      className={cn('flex items-center justify-between gap-3 text-sm', className)}
    >
      <div className="text-(--color-muted-foreground)">
        Page {current} sur {totalPages}
      </div>
      <div className="flex items-center gap-2">
        {hasPrev ? (
          <Link
            href={pageHref(basePath, current - 1)}
            className="inline-flex items-center gap-1 rounded-md border border-(--color-border) bg-(--color-card) px-3 py-1.5 hover:bg-(--color-muted)"
          >
            <ChevronLeft className="size-4" aria-hidden />
            Précédent
          </Link>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-md border border-(--color-border) px-3 py-1.5 text-neutral-400">
            <ChevronLeft className="size-4" aria-hidden />
            Précédent
          </span>
        )}
        {hasNext ? (
          <Link
            href={pageHref(basePath, current + 1)}
            className="inline-flex items-center gap-1 rounded-md border border-(--color-border) bg-(--color-card) px-3 py-1.5 hover:bg-(--color-muted)"
          >
            Suivant
            <ChevronRight className="size-4" aria-hidden />
          </Link>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-md border border-(--color-border) px-3 py-1.5 text-neutral-400">
            Suivant
            <ChevronRight className="size-4" aria-hidden />
          </span>
        )}
      </div>
    </nav>
  )
}
