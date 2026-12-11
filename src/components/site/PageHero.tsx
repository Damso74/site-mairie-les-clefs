import * as React from 'react'

import { Breadcrumbs, type Crumb } from '@/components/ui/breadcrumbs'
import { cn } from '@/lib/utils'

type Props = {
  title: React.ReactNode
  subtitle?: React.ReactNode
  eyebrow?: React.ReactNode
  breadcrumbs?: Crumb[]
  actions?: React.ReactNode
  align?: 'left' | 'center'
  className?: string
}

export function PageHero({
  title,
  subtitle,
  eyebrow,
  breadcrumbs,
  actions,
  align = 'left',
  className,
}: Props) {
  return (
    <div
      className={cn(
        'border-b border-(--color-border) bg-(--color-card)',
        className,
      )}
    >
      <div className="container-page py-8 md:py-12">
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <Breadcrumbs items={breadcrumbs} className="mb-4" />
        ) : null}
        <div className={cn(align === 'center' && 'text-center')}>
          {eyebrow ? (
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-(--color-primary)">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="text-3xl font-semibold tracking-tight text-neutral-900 md:text-4xl">
            {title}
          </h1>
          {subtitle ? (
            <p
              className={cn(
                'mt-3 text-base text-(--color-muted-foreground) md:text-lg',
                align === 'center' ? 'mx-auto max-w-2xl' : 'max-w-2xl',
              )}
            >
              {subtitle}
            </p>
          ) : null}
          {actions ? (
            <div
              className={cn(
                'mt-5 flex flex-wrap gap-3',
                align === 'center' && 'justify-center',
              )}
            >
              {actions}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
