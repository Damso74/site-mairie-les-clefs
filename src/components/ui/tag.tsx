import * as React from 'react'

import { cn } from '@/lib/utils'

/** Tag = libellé de catégorie (visuel plus discret qu'un badge). */
export function Tag({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-sm border border-(--color-border) bg-neutral-50 px-1.5 py-0.5 text-[0.7rem] font-medium uppercase tracking-wide text-(--color-muted-foreground)',
        className,
      )}
      {...props}
    />
  )
}
