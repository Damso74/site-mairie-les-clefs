import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, CalendarDays, Newspaper } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { getMediaUrl } from '@/lib/media'

type Props = {
  title: string
  slug: string
  publishedAt?: string | null
  excerpt?: string | null
  heroImage?: unknown
}

function formatDateParts(iso?: string | null) {
  if (!iso) return null
  try {
    const d = new Date(iso)
    return {
      iso: d.toISOString(),
      day: d.toLocaleDateString('fr-FR', { day: 'numeric' }),
      month: d
        .toLocaleDateString('fr-FR', { month: 'long' })
        .replace(/^\w/, (c) => c.toUpperCase()),
      year: d.getFullYear(),
      long: d.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    }
  } catch {
    return null
  }
}

export function NewsCard({ title, slug, publishedAt, excerpt, heroImage }: Props) {
  const img = getMediaUrl(heroImage)
  const date = formatDateParts(publishedAt)

  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md">
      <Link href={`/actualites/${slug}`} className="flex h-full flex-col">
        <div className="relative aspect-[16/9] w-full overflow-hidden">
          {img ? (
            <Image
              src={img}
              alt=""
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="relative flex h-full w-full flex-col items-start justify-between bg-gradient-to-br from-primary-700 via-primary-600 to-primary-400 p-4 text-white">
              <Newspaper className="size-5 opacity-70" aria-hidden />
              {date ? (
                <div className="leading-none">
                  <div className="text-3xl font-semibold tracking-tight">{date.day}</div>
                  <div className="mt-1 text-xs font-medium uppercase tracking-wider opacity-90">
                    {date.month} {date.year}
                  </div>
                </div>
              ) : (
                <div className="text-xs font-medium uppercase tracking-wider opacity-90">
                  Actualité
                </div>
              )}
            </div>
          )}
        </div>
        <CardContent className="flex flex-1 flex-col gap-2 p-5 pt-5">
          {date ? (
            <time
              className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-(--color-muted-foreground)"
              dateTime={date.iso}
            >
              <CalendarDays className="size-3.5" aria-hidden />
              {date.long}
            </time>
          ) : null}
          <h3 className="text-lg font-semibold leading-snug tracking-tight text-neutral-900 group-hover:text-(--color-primary)">
            {title}
          </h3>
          {excerpt ? (
            <p className="line-clamp-3 text-sm text-(--color-muted-foreground)">
              {excerpt}
            </p>
          ) : null}
          <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-(--color-primary)">
            Lire l’article
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </span>
        </CardContent>
      </Link>
    </Card>
  )
}
