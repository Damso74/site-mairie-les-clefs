'use client'

import { useRouter } from 'next/navigation'
import { cloneElement, isValidElement } from 'react'

import type { DocumentType } from '@/lib/documents'
import { useFilterTransition } from '@/components/site/FilterTransition'

type Props = {
  /** URL cible (chemin de la page). */
  action: string
  /** Nom du paramètre géré par ce select. */
  paramName: 'type' | 'year'
  /** Filtres actifs actuels (pour préserver les autres paramètres). */
  active: { type?: DocumentType | null; year?: number | null; q?: string | null }
  /** Le `<select>` à rendre : son `onChange` sera injecté. */
  children: React.ReactNode
}

/**
 * Wrapper minimal « use client » autour d'un `<select>` natif.
 * Au changement, navigue vers l'URL correspondante en préservant les autres filtres.
 * Pas de formulaire, pas de bouton « Appliquer » : le select agit comme un filtre live.
 */
export function NavigateOnChange({ action, paramName, active, children }: Props) {
  const router = useRouter()
  const shared = useFilterTransition()

  if (!isValidElement<React.SelectHTMLAttributes<HTMLSelectElement>>(children)) {
    return <>{children}</>
  }

  return cloneElement(children, {
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => {
      const value = e.currentTarget.value
      const params = new URLSearchParams()
      if (paramName !== 'type' && active.type) params.set('type', active.type)
      if (paramName !== 'year' && active.year) params.set('year', String(active.year))
      const qTrim = active.q?.trim()
      if (qTrim) params.set('q', qTrim)
      if (value) params.set(paramName, value)
      const qs = params.toString()
      const url = qs ? `${action}?${qs}` : action
      if (shared) {
        shared.startTransition(() => router.push(url))
      } else {
        router.push(url)
      }
    },
  })
}
