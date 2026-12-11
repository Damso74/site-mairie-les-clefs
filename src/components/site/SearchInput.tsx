'use client'

import { Loader2, Search, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState, useTransition } from 'react'

import type { DocumentType } from '@/lib/documents'
import { useFilterTransition } from '@/components/site/FilterTransition'

type Props = {
  /** URL cible (chemin de la page). */
  action: string
  /** Filtres actifs actuels (pour préserver `type` / `year` lors de la recherche). */
  active: { type?: DocumentType | null; year?: number | null; q?: string | null }
  /** Placeholder affiché dans le champ. */
  placeholder?: string
  /** Délai de debounce en ms avant navigation. */
  debounceMs?: number
}

/**
 * Champ de recherche « live » avec debounce.
 *
 * Feedback visuel :
 * - `isTyping` (avant debounce) → bordure primaire subtile + aria-busy.
 * - `isPending` (transition serveur en cours) → spinner à droite.
 * - Bouton « × » quand une valeur est saisie.
 *
 * Raccourcis :
 * - Enter → navigation immédiate.
 * - Escape → efface la recherche.
 */
export function SearchInput({
  action,
  active,
  placeholder = 'Rechercher…',
  debounceMs = 250,
}: Props) {
  const router = useRouter()
  const initialQ = active.q ?? ''
  const [value, setValue] = useState(initialQ)
  const [localPending, localStart] = useTransition()
  const shared = useFilterTransition()
  const isPending = shared?.isPending ?? localPending
  const startTransition = shared?.startTransition ?? localStart
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastNavigatedRef = useRef(initialQ)

  useEffect(() => {
    lastNavigatedRef.current = active.q ?? ''
    setValue(active.q ?? '')
  }, [active.q])

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  const navigate = (q: string) => {
    const trimmed = q.trim()
    if (trimmed === lastNavigatedRef.current) return
    lastNavigatedRef.current = trimmed

    const params = new URLSearchParams()
    if (active.type) params.set('type', active.type)
    if (active.year) params.set('year', String(active.year))
    if (trimmed) params.set('q', trimmed)
    const qs = params.toString()
    startTransition(() => {
      router.push(qs ? `${action}?${qs}` : action)
    })
  }

  const handleChange = (next: string) => {
    setValue(next)
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => navigate(next), debounceMs)
  }

  const clear = () => {
    setValue('')
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    navigate('')
  }

  const isTyping = useMemo(
    () => value.trim() !== lastNavigatedRef.current,
    [value],
  )
  const isBusy = isTyping || isPending

  return (
    <div
      className={
        'relative flex min-w-0 flex-1 basis-full items-center sm:basis-auto sm:min-w-80'
      }
    >
      <Search
        className="pointer-events-none absolute left-3 size-4 text-(--color-muted-foreground)"
        aria-hidden
        strokeWidth={1.75}
      />
      <label htmlFor="doc-filter-q" className="sr-only">
        Rechercher
      </label>
      <input
        id="doc-filter-q"
        type="search"
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            if (timeoutRef.current) clearTimeout(timeoutRef.current)
            navigate(value)
          }
          if (e.key === 'Escape' && value) {
            e.preventDefault()
            clear()
          }
        }}
        placeholder={placeholder}
        autoComplete="off"
        aria-busy={isBusy}
        className={[
          'h-10 w-full rounded-md border bg-(--color-card) pl-9 pr-9 text-sm text-(--color-foreground) shadow-xs placeholder:text-(--color-muted-foreground) transition-colors',
          'hover:border-neutral-300',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-ring)',
          isBusy
            ? 'border-primary-300 focus-visible:border-primary-400'
            : 'border-(--color-border) focus-visible:border-primary-400',
        ].join(' ')}
      />
      <div className="pointer-events-none absolute right-2 flex items-center gap-1">
        {isTyping && !isPending ? (
          <span
            aria-hidden
            className="block size-1.5 animate-pulse rounded-full bg-primary-400"
          />
        ) : null}
        {isPending ? (
          <Loader2
            className="size-4 animate-spin text-primary-500"
            aria-hidden
          />
        ) : null}
        {value ? (
          <button
            type="button"
            onClick={clear}
            aria-label="Effacer la recherche"
            className="pointer-events-auto inline-flex size-6 items-center justify-center rounded text-(--color-muted-foreground) transition-colors hover:bg-(--color-muted) hover:text-(--color-foreground) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-ring)"
          >
            <X className="size-3.5" aria-hidden />
          </button>
        ) : null}
      </div>

      <span className="sr-only" role="status" aria-live="polite">
        {isPending ? 'Recherche en cours…' : ''}
      </span>
    </div>
  )
}
