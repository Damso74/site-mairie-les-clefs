import * as React from 'react'

import { cn } from '@/lib/utils'

type SectionProps = React.HTMLAttributes<HTMLElement> & {
  width?: 'default' | 'narrow' | 'full'
  bleed?: boolean
}

/**
 * Section : conteneur vertical standard avec padding cohérent.
 */
export function Section({
  className,
  width = 'default',
  bleed = false,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(
        'py-8 md:py-10',
        !bleed && (width === 'narrow' ? 'container-narrow' : width === 'full' ? '' : 'container-page'),
        className,
      )}
      {...props}
    />
  )
}

type HeaderProps = React.HTMLAttributes<HTMLDivElement> & {
  title: React.ReactNode
  description?: React.ReactNode
  eyebrow?: React.ReactNode
  actions?: React.ReactNode
  level?: 1 | 2
}

export function SectionHeader({
  title,
  description,
  eyebrow,
  actions,
  level = 2,
  className,
  ...props
}: HeaderProps) {
  const Heading = level === 1 ? 'h1' : 'h2'
  return (
    <div
      className={cn(
        'mb-6 flex flex-col gap-2 md:mb-8 md:flex-row md:items-end md:justify-between md:gap-6',
        className,
      )}
      {...props}
    >
      <div>
        {eyebrow ? (
          <p className="mb-1 text-xs font-medium uppercase tracking-wider text-(--color-muted-foreground)">
            {eyebrow}
          </p>
        ) : null}
        <Heading
          className={cn(
            level === 1 ? 'text-3xl md:text-4xl' : 'text-2xl md:text-3xl',
            'font-semibold tracking-tight text-neutral-900',
          )}
        >
          {title}
        </Heading>
        {description ? (
          <p className="mt-2 max-w-prose text-(--color-muted-foreground)">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}
