import * as React from 'react'
import { Inbox } from 'lucide-react'

import { cn } from '@/lib/utils'

type Props = {
  title: string
  description?: React.ReactNode
  icon?: React.ReactNode
  actions?: React.ReactNode
  className?: string
}

export function EmptyState({ title, description, icon, actions, className }: Props) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-(--color-border) bg-(--color-card) px-6 py-10 text-center',
        className,
      )}
    >
      <div className="text-(--color-muted-foreground)">
        {icon ?? <Inbox className="size-8" aria-hidden />}
      </div>
      <h3 className="text-base font-semibold text-(--color-foreground)">{title}</h3>
      {description ? (
        <p className="max-w-md text-sm text-(--color-muted-foreground)">{description}</p>
      ) : null}
      {actions ? <div className="mt-2 flex flex-wrap justify-center gap-2">{actions}</div> : null}
    </div>
  )
}
