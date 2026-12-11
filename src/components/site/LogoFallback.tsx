import { Users } from 'lucide-react'

import { cn } from '@/lib/utils'

type Props = {
  name: string
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

const SIZES = {
  sm: 'size-10 text-xs',
  md: 'size-14 text-sm',
  lg: 'size-16 text-base',
}

/** Placeholder pour un logo d'association absent : initiales + icône. */
export function LogoFallback({ name, className, size = 'md' }: Props) {
  const initials = (name.match(/\b[\wÀ-ÿ]/g) || [])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div
      role="img"
      aria-label={`Logo non disponible — ${name}`}
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-md border font-semibold',
        'border-(--color-border) bg-(--color-muted) text-(--color-muted-foreground)',
        SIZES[size],
        className,
      )}
    >
      {initials ? (
        <span>{initials}</span>
      ) : (
        <Users className="size-1/2" aria-hidden />
      )}
    </div>
  )
}
