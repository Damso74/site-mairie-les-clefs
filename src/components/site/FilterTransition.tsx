'use client'

import { createContext, useContext, useTransition, type ReactNode } from 'react'

type Ctx = {
  isPending: boolean
  startTransition: (cb: () => void) => void
}

const FilterTransitionContext = createContext<Ctx | null>(null)

/**
 * Provider partagé entre la barre de filtres et la zone de liste.
 * Rend un wrapper léger qui applique un dim visuel pendant la transition route.
 */
export function FilterTransitionProvider({ children }: { children: ReactNode }) {
  const [isPending, startTransition] = useTransition()
  return (
    <FilterTransitionContext.Provider value={{ isPending, startTransition }}>
      {children}
    </FilterTransitionContext.Provider>
  )
}

/**
 * À placer autour de la liste. Dim la zone (opacité + cursor wait) pendant la transition.
 * Lit le contexte du provider ; ne fait rien si aucun provider au-dessus.
 */
export function FilterPendingOverlay({ children }: { children: ReactNode }) {
  const ctx = useContext(FilterTransitionContext)
  const pending = ctx?.isPending ?? false
  return (
    <div
      aria-busy={pending}
      className={
        'transition-opacity duration-150 ' +
        (pending ? 'pointer-events-none cursor-wait opacity-50' : 'opacity-100')
      }
    >
      {children}
    </div>
  )
}

/** Accès bas niveau au contexte, pour le SearchInput et NavigateOnChange. */
export function useFilterTransition() {
  return useContext(FilterTransitionContext)
}
