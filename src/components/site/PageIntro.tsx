import { cn } from '@/lib/utils'

/** Texte d'introduction court, réutilisable en haut des listings. */
export function PageIntro({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  if (!children) return null
  return (
    <p
      className={cn(
        'mb-6 max-w-prose text-sm text-(--color-muted-foreground) md:text-base',
        className,
      )}
    >
      {children}
    </p>
  )
}
