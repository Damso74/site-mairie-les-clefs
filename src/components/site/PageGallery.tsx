import Image from 'next/image'

import { getMediaAlt, getMediaUrl } from '@/lib/media'
import { cn } from '@/lib/utils'

/**
 * Galerie photo affichée en bas d'une page éditoriale (ex. /village/en-images,
 * /p/loisirs). Grille responsive sans lightbox — volontairement sobre pour
 * rester alignée avec la charte institutionnelle et éviter d'embarquer du JS
 * côté client.
 *
 * Accepte le format natif de Payload pour un champ `array` d'uploads :
 *   { image: MediaDoc | number, caption?: string | null, id?: string | null }
 *
 * `image` peut être soit l'ID numérique (depth=0) soit l'objet média peuplé
 * (depth≥1) — on ne rend la vignette que si on dispose de l'URL.
 */
export type PageGalleryItem = {
  image?: unknown
  caption?: string | null
  id?: string | null
}

type Props = {
  items: PageGalleryItem[]
  className?: string
}

export function PageGallery({ items, className }: Props) {
  const rendered = items
    .map((item) => ({
      url: getMediaUrl(item.image),
      alt: getMediaAlt(item.image),
      caption: item.caption ?? null,
      key: item.id ?? `${getMediaUrl(item.image)}-${item.caption ?? ''}`,
    }))
    .filter((i): i is { url: string; alt: string; caption: string | null; key: string } =>
      Boolean(i.url),
    )

  if (rendered.length === 0) return null

  return (
    <figure className={cn('', className)} aria-label="Galerie photos">
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        {rendered.map((p) => (
          <li key={p.key} className="flex flex-col gap-2">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md shadow-sm">
              <Image
                src={p.url}
                alt={p.alt}
                fill
                sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 100vw"
                className="object-cover transition-transform duration-300 hover:scale-[1.02]"
              />
            </div>
            {p.caption ? (
              <figcaption className="text-xs text-(--color-muted-foreground)">
                {p.caption}
              </figcaption>
            ) : null}
          </li>
        ))}
      </ul>
    </figure>
  )
}
