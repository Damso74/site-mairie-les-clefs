'use client'

import { RotateCcw } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition, type ReactNode } from 'react'

import { useFilterTransition } from '@/components/site/FilterTransition'
import { SearchInput } from '@/components/site/SearchInput'
import type { DocumentType } from '@/lib/documents'
import { documentFilterParams, documentFormParams } from '@/lib/listing-params'

type Props = {
  action: string
  active: { type?: DocumentType | null; year?: number | null; q?: string | null }
  placeholder: string
  showReset: boolean
  className: string
  children: ReactNode
}

/** Un seul délai pour toute la barre. Changer de filtre valide aussi la frappe en cours. */
export function NavigateOnChange({
  action,
  active,
  placeholder,
  showReset,
  className,
  children,
}: Props) {
  const router = useRouter()
  const [localPending, localStart] = useTransition()
  const shared = useFilterTransition()
  const isPending = shared?.isPending ?? localPending
  const startTransition = shared?.startTransition ?? localStart
  const form = useRef<HTMLFormElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const initialQ = active.q ?? ''
  const [query, setQuery] = useState(initialQ)
  const current = documentFilterParams(active).toString()
  const lastRequest = useRef(current)

  function cancelSearch() {
    if (timer.current !== null) clearTimeout(timer.current)
    timer.current = null
  }

  useEffect(() => cancelSearch, [])

  useEffect(() => {
    // Synchroniser aussi les retours dans l’historique sans recréer le champ qui a le focus.
    const type = form.current?.elements.namedItem('type')
    const year = form.current?.elements.namedItem('year')
    if (type instanceof HTMLSelectElement) type.value = active.type ?? ''
    if (year instanceof HTMLSelectElement) year.value = String(active.year ?? '')
  }, [active.type, active.year])

  useEffect(() => {
    // Une réponse intermédiaire ne doit pas écraser une saisie plus récente.
    if (timer.current !== null && lastRequest.current === current) return
    cancelSearch()
    lastRequest.current = current
    setQuery(initialQ)
  }, [current, initialQ])

  function navigate(q: string) {
    cancelSearch()
    if (!form.current) return
    const params = documentFormParams(new FormData(form.current), q).toString()
    if (params === lastRequest.current) return
    lastRequest.current = params
    startTransition(() => router.push(params ? `${action}?${params}` : action))
  }

  return (
    <form
      ref={form}
      role="search"
      aria-label="Rechercher et filtrer"
      action={action}
      method="get"
      className={className}
      onSubmit={(event) => {
        event.preventDefault()
        navigate(query)
      }}
      onChange={(event) => {
        if (event.target instanceof HTMLSelectElement) navigate(query)
      }}
    >
      <SearchInput
        value={query}
        placeholder={placeholder}
        isTyping={query.trim() !== initialQ}
        isPending={isPending}
        onChange={(value) => {
          setQuery(value)
          cancelSearch()
          timer.current = setTimeout(() => navigate(value), 250)
        }}
        onClear={() => {
          setQuery('')
          navigate('')
        }}
      />
      {children}
      {showReset && current ? (
        <Link
          href={action}
          onNavigate={cancelSearch}
          className="inline-flex h-10 items-center gap-1.5 rounded-md px-2 text-sm text-(--color-muted-foreground) transition-colors hover:text-(--color-foreground) hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-ring)"
        >
          <RotateCcw className="size-3.5" aria-hidden />
          Réinitialiser
        </Link>
      ) : null}
    </form>
  )
}
