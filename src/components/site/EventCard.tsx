import Link from 'next/link'
import { ArrowRight, CalendarDays, MapPin } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { formatDateRange } from '@/lib/dates'

type Props = {
  title: string
  slug: string
  start?: string | null
  end?: string | null
  location?: string | null
  excerpt?: string | null
}

export function EventCard({ title, slug, start, end, location, excerpt }: Props) {
  const date = formatDateRange(start, end)
  return (
    <Card className="group h-full">
      <Link href={`/agenda/${slug}`} className="block h-full">
        <CardContent className="flex h-full flex-col gap-2 p-5">
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium uppercase tracking-wider text-primary-700">
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="size-4" aria-hidden />
              {date ?? 'Date à confirmer'}
            </span>
            {location ? (
              <span className="inline-flex items-center gap-1 text-(--color-muted-foreground)">
                <MapPin className="size-4" aria-hidden />
                {location}
              </span>
            ) : null}
          </div>
          <h3 className="text-base font-semibold leading-snug text-neutral-900 group-hover:text-(--color-primary)">
            {title}
          </h3>
          {excerpt ? (
            <p className="line-clamp-3 text-sm text-(--color-muted-foreground)">{excerpt}</p>
          ) : null}
          <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-medium text-(--color-primary)">
            Voir l’événement
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
        </CardContent>
      </Link>
    </Card>
  )
}
