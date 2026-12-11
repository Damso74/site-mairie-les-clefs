import { User } from 'lucide-react'

import { cn } from '@/lib/utils'

type Props = {
  name: string
  className?: string
  shape?: 'rounded' | 'circle'
  size?: 'sm' | 'md' | 'lg'
}

const SHAPES = {
  rounded: 'rounded-lg',
  circle: 'rounded-full',
}

const SIZES = {
  sm: 'size-12 text-sm',
  md: 'size-16 text-base',
  lg: 'size-32 text-2xl',
}

/**
 * Placeholder pour une photo absente (élu, agent) : initiales sur fond marque clair.
 * Plus lisible qu'une icône seule, plus sobre qu'un "avatar random".
 */
export function MissingPhotoFallback({
  name,
  className,
  shape = 'rounded',
  size = 'md',
}: Props) {
  const initials = getInitials(name)
  return (
    <div
      role="img"
      aria-label={`Photo non disponible — ${name}`}
      className={cn(
        'relative flex shrink-0 items-center justify-center overflow-hidden font-semibold',
        'bg-primary-50 text-primary-700',
        'border border-primary-100',
        SHAPES[shape],
        SIZES[size],
        className,
      )}
    >
      {initials ? (
        <span>{initials}</span>
      ) : (
        <User className="size-1/2 opacity-60" aria-hidden />
      )}
    </div>
  )
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return ''
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}
