import { Info, Sparkles } from 'lucide-react'

import { cn } from '@/lib/utils'

type Props = {
  tone?: 'info' | 'pending'
  title?: string
  children?: React.ReactNode
  className?: string
}

/**
 * Note éditoriale discrète (fiche stub, contenu en cours d'enrichissement).
 * Plus sobre qu'un bandeau d'alerte : utile quand on veut signaler sans crier.
 */
export function EditorialNotice({
  tone = 'info',
  title,
  children,
  className,
}: Props) {
  const Icon = tone === 'pending' ? Sparkles : Info
  const styles =
    tone === 'pending'
      ? 'border-warning-500/20 bg-warning-50'
      : 'border-(--color-border) bg-(--color-muted)'

  return (
    <aside
      role="note"
      className={cn(
        'flex items-start gap-3 rounded-md border px-4 py-3 text-sm',
        styles,
        className,
      )}
    >
      <Icon
        className={cn(
          'mt-0.5 size-4 shrink-0',
          tone === 'pending'
            ? 'text-warning-700'
            : 'text-(--color-muted-foreground)',
        )}
        aria-hidden
      />
      <div className="flex-1">
        {title ? (
          <p className="mb-0.5 font-semibold text-(--color-foreground)">{title}</p>
        ) : null}
        <div className="text-(--color-muted-foreground)">{children}</div>
      </div>
    </aside>
  )
}
