import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, CalendarDays, Newspaper } from 'lucide-react'

import { Card } from '@/components/ui/card'
import { getMediaUrl } from '@/lib/media'

type Props = {
  title: string
  slug: string
  publishedAt?: string | null
  excerpt?: string | null
  heroImage?: unknown
}

function formatDate(iso?: string | null) {
  if (!iso) return null
  try {
    return new Date(iso).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  } catch {
    return iso
  }
}

/** Carte éditoriale « une » — plus grande, avec image à gauche et texte à droite. */
export function FeaturedNewsCard({
  title,
  slug,
  publishedAt,
  excerpt,
  heroImage,
}: Props) {
  const img = getMediaUrl(heroImage)
  const date = formatDate(publishedAt)

  return (
    <Card className="group overflow-hidden transition-shadow hover:shadow-md">
      <Link
        href={`/actualites/${slug}`}
        className="grid h-full md:grid-cols-[1.3fr_1fr]"
      >
        <div className="relative aspect-[16/10] md:aspect-auto md:min-h-72">
          {img ? (
            <Image
              src={img}
              alt=""
              fill
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              priority
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-700 via-primary-600 to-primary-400 text-white">
              <Newspaper className="size-14 opacity-60" aria-hidden />
            </div>
          )}
        </div>
        <div className="flex flex-col justify-center gap-3 p-6 md:p-8">
          <span className="inline-flex items-center gap-1 self-start rounded-md bg-primary-50 px-2.5 py-1 text-xs font-medium uppercase tracking-wider text-primary-800">
            À la une
          </span>
          {date ? (
            <time
              className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-(--color-muted-foreground)"
              dateTime={publishedAt ?? undefined}
            >
              <CalendarDays className="size-3.5" aria-hidden />
              {date}
            </time>
          ) : null}
          <h3 className="text-2xl font-semibold leading-snug tracking-tight text-neutral-900 group-hover:text-(--color-primary) md:text-3xl">
            {title}
          </h3>
          {excerpt ? (
            <p className="line-clamp-4 text-sm text-(--color-muted-foreground) md:text-base">
              {excerpt}
            </p>
          ) : null}
          <span className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-(--color-primary)">
            Lire l’article
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </span>
        </div>
      </Link>
    </Card>
  )
}
