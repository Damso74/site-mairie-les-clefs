import Link from 'next/link'
import { ChevronDown, RotateCcw } from 'lucide-react'

import { cn } from '@/lib/utils'
import { DOCUMENT_TYPE_LABELS, DOCUMENT_TYPE_ORDER, type DocumentType } from '@/lib/documents'
import { NavigateOnChange } from '@/components/site/NavigateOnChange'
import { SearchInput } from '@/components/site/SearchInput'

type Props = {
  /** URL cible pour la navigation (GET). */
  action: string
  /** Valeurs actives — pour le state des selects et de l'input. */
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

/**
 * Barre unique : recherche live + filtres compacts.
 *
 * - Recherche en debounce (voir SearchInput) : navigation automatique après la frappe.
 * - Les selects naviguent immédiatement au changement et préservent la recherche.
 */
export function DocumentFilterBar({
  action,
  active,
  years,
  typeCounts,
  searchPlaceholder = 'Rechercher…',
  showReset = true,
  className,
}: Props) {
  const hasActiveFilter = !!active.type || !!active.year || !!active.q?.trim()

  return (
    <div
      role="search"
      aria-label="Rechercher et filtrer"
      className={cn('mb-6 flex flex-wrap items-center gap-2 sm:gap-3', className)}
    >
      <SearchInput action={action} active={active} placeholder={searchPlaceholder} />

      {typeCounts ? (
        <div className="relative">
          <NavigateOnChange action={action} paramName="type" active={active}>
            <select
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
          </NavigateOnChange>
          <ChevronDown className={chevronClass} aria-hidden />
        </div>
      ) : null}

      {years && years.length > 0 ? (
        <div className="relative">
          <NavigateOnChange action={action} paramName="year" active={active}>
            <select
              aria-label="Année"
              defaultValue={active.year ?? ''}
              className={selectClass}
            >
              <option value="">Toutes les années</option>
              {years.map((y) => (
                <option key={y.year} value={y.year}>
                  {y.year} ({y.count})
                </option>
              ))}
            </select>
          </NavigateOnChange>
          <ChevronDown className={chevronClass} aria-hidden />
        </div>
      ) : null}

      {showReset && hasActiveFilter ? (
        <Link
          href={action}
          className="inline-flex h-10 items-center gap-1.5 rounded-md px-2 text-sm text-(--color-muted-foreground) transition-colors hover:text-(--color-foreground) hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-ring)"
        >
          <RotateCcw className="size-3.5" aria-hidden />
          Réinitialiser
        </Link>
      ) : null}
    </div>
  )
}

const selectClass =
  'h-10 w-full min-w-44 appearance-none rounded-md border border-(--color-border) bg-(--color-card) pl-3 pr-9 text-sm text-(--color-foreground) shadow-xs cursor-pointer transition-colors hover:border-neutral-300 focus-visible:outline-none focus-visible:border-(--color-primary-400) focus-visible:ring-2 focus-visible:ring-(--color-ring)'

const chevronClass =
  'pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-(--color-muted-foreground)'

function formatCount(n: number | undefined): string {
  return typeof n === 'number' ? `(${n})` : ''
}
