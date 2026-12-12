import { Loader2, Search, X } from 'lucide-react'

type Props = {
  value: string
  placeholder: string
  isTyping: boolean
  isPending: boolean
  onChange: (value: string) => void
  onClear: () => void
}

export function SearchInput({ value, placeholder, isTyping, isPending, onChange, onClear }: Props) {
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
        name="q"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && value) {
            e.preventDefault()
            onClear()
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
            onClick={onClear}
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
