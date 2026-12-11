import { Building2, Mountain, TreePine } from 'lucide-react'

import { cn } from '@/lib/utils'

/**
 * Fallback visuel sobre quand `home-page.hero.image` est absent.
 * Dégradé marque + petite composition iconographique institutionnelle.
 * Aucune image binaire nécessaire.
 */
export function HeroFallback({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'relative aspect-[4/3] w-full overflow-hidden rounded-lg shadow-sm',
        'bg-gradient-to-br from-primary-700 via-primary-600 to-primary-400',
        className,
      )}
    >
      <div className="absolute inset-0 opacity-20">
        <Mountain
          className="absolute bottom-8 left-6 size-40 text-white"
          strokeWidth={1}
        />
        <TreePine
          className="absolute bottom-10 right-12 size-24 text-white"
          strokeWidth={1}
        />
        <TreePine
          className="absolute bottom-6 right-28 size-20 text-white/80"
          strokeWidth={1}
        />
      </div>
      <div className="absolute right-6 top-6 flex items-center gap-2 rounded-md bg-white/15 px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-white backdrop-blur-sm">
        <Building2 className="size-3.5" aria-hidden />
        Les Clefs
      </div>
    </div>
  )
}
