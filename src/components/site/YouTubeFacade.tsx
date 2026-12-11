'use client'

import * as React from 'react'
import { Play } from 'lucide-react'

import { cn } from '@/lib/utils'

type Props = {
  /** ID vidéo YouTube (ex. "EGTGqDrZfrk"). */
  videoId: string
  /** Titre accessible (utilisé pour l'aria-label et l'iframe). */
  title: string
  /** Ratio d'aspect CSS (défaut 16/9). */
  aspectRatio?: `${number}/${number}`
  className?: string
}

/**
 * Façade légère pour une vidéo YouTube :
 *  - Affiche la vignette statique (pas de cookie / script tiers chargé).
 *  - Au clic, remplace la vignette par l'iframe du lecteur YouTube en mode
 *    `youtube-nocookie.com` (moins intrusif, compatible RGPD).
 *
 * Avantages : LCP / CLS préservés, aucune requête à Google tant que
 * l'utilisateur n'a pas explicitement déclenché la lecture.
 */
export function YouTubeFacade({
  videoId,
  title,
  aspectRatio = '16/9',
  className,
}: Props) {
  const [activated, setActivated] = React.useState(false)
  const thumb = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
  const embedSrc = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`

  return (
    <div
      className={cn(
        'relative w-full overflow-hidden rounded-lg border border-(--color-border) bg-neutral-900 shadow-sm',
        className,
      )}
      style={{ aspectRatio }}
    >
      {activated ? (
        <iframe
          src={embedSrc}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          loading="lazy"
          className="absolute inset-0 size-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setActivated(true)}
          aria-label={`Lire la vidéo : ${title}`}
          className="group absolute inset-0 size-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) focus-visible:ring-offset-2"
        >
          {}
          <img
            src={thumb}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 size-full object-cover"
          />
          <span
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent transition-colors group-hover:from-black/70"
          />
          <span
            aria-hidden
            className="absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-primary-700 shadow-lg transition-transform group-hover:scale-110"
          >
            <Play className="size-7 fill-current" />
          </span>
          <span className="absolute inset-x-0 bottom-0 p-4 text-left text-sm font-medium text-white md:text-base">
            {title}
          </span>
        </button>
      )}
    </div>
  )
}
