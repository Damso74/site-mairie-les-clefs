import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

type Item = {
  label: string
  value: ReactNode
  icon?: ReactNode
}

/** Liste de métadonnées (clé / valeur) cohérente — utilisée sur les fiches détail. */
export function MetaList({
  items,
  className,
}: {
  items: Item[]
  className?: string
}) {
  const visible = items.filter((i) => i.value != null && i.value !== '')
  if (visible.length === 0) return null
  return (
    <dl
      className={cn(
        'grid gap-3 text-sm sm:grid-cols-2',
        className,
      )}
    >
      {visible.map((it) => (
        <div key={it.label} className="flex items-start gap-2">
          {it.icon ? (
            <span className="mt-0.5 text-(--color-muted-foreground)">{it.icon}</span>
          ) : null}
          <div className="min-w-0">
            <dt className="text-xs font-medium uppercase tracking-wider text-(--color-muted-foreground)">
              {it.label}
            </dt>
            <dd className="mt-0.5 break-words text-(--color-foreground)">{it.value}</dd>
          </div>
        </div>
      ))}
    </dl>
  )
}
