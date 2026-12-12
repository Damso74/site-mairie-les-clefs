import { ChevronDown } from 'lucide-react'

import { cn } from '@/lib/utils'
import { DOCUMENT_TYPE_LABELS, DOCUMENT_TYPE_ORDER, type DocumentType } from '@/lib/documents'
import { documentYearOptions } from '@/lib/listing-params'
import { NavigateOnChange } from '@/components/site/NavigateOnChange'

type Props = {
  /** URL cible pour la navigation (GET). */
  action: string
  /** Filtres appliqués aux résultats. */
  active: { type?: DocumentType | null; year?: number | null; q?: string | null }
  /** Années disponibles avec compteur (optionnel — n'affiche le select année que si fourni). */
  years?: Array<{ year: number; count: number }>
  /** Compteurs par type (optionnel — n'affiche le select type que si fourni). */
  typeCounts?: Partial<Record<DocumentType | 'all', number>>
  /** Placeholder du champ de recherche. */
  searchPlaceholder?: string
  /** Afficher le lien de réinitialisation si un filtre est actif. */
  showReset?: boolean
  className?: string
}

/** Les options sont calculées côté serveur, la navigation est commune aux trois champs. */
export function DocumentFilterBar({
  action,
  active,
  years,
  typeCounts,
  searchPlaceholder = 'Rechercher…',
  showReset = true,
  className,
}: Props) {
  const yearOptions = years && documentYearOptions(years, active.year)

  return (
    <NavigateOnChange
      action={action}
      active={active}
      placeholder={searchPlaceholder}
      showReset={showReset}
      className={cn('mb-6 flex flex-wrap items-center gap-2 sm:gap-3', className)}
    >
      {typeCounts ? (
        <div className="relative">
          <select
            name="type"
            aria-label="Type de document"
            defaultValue={active.type ?? ''}
            className={selectClass}
          >
            <option value="">Tous les types {formatCount(typeCounts.all)}</option>
            {DOCUMENT_TYPE_ORDER.map((t) => (
              <option key={t} value={t}>
                {DOCUMENT_TYPE_LABELS[t]} {formatCount(typeCounts[t])}
              </option>
            ))}
          </select>
          <ChevronDown className={chevronClass} aria-hidden />
        </div>
      ) : null}

      {yearOptions && yearOptions.length > 0 ? (
        <div className="relative">
          <select
            name="year"
            aria-label="Année"
            defaultValue={active.year ?? ''}
            className={selectClass}
          >
            <option value="">Toutes les années</option>
            {yearOptions.map((y) => (
              <option key={y.year} value={y.year}>
                {y.year} ({y.count})
              </option>
            ))}
          </select>
          <ChevronDown className={chevronClass} aria-hidden />
        </div>
      ) : null}
    </NavigateOnChange>
  )
}

const selectClass =
  'h-10 w-full min-w-44 appearance-none rounded-md border border-(--color-border) bg-(--color-card) pl-3 pr-9 text-sm text-(--color-foreground) shadow-xs cursor-pointer transition-colors hover:border-neutral-300 focus-visible:outline-none focus-visible:border-(--color-primary-400) focus-visible:ring-2 focus-visible:ring-(--color-ring)'

const chevronClass =
  'pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-(--color-muted-foreground)'

function formatCount(n: number | undefined): string {
  return typeof n === 'number' ? `(${n})` : ''
}
