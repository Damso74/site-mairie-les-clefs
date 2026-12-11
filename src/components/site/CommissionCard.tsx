import Link from 'next/link'
import { ArrowRight, Users } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'

type Props = {
  title: string
  slug: string
  summary?: string | null
}

export function CommissionCard({ title, slug, summary }: Props) {
  return (
    <Card className="group h-full">
      <Link href={`/mairie/commissions/${slug}`} className="block h-full">
        <CardContent className="flex h-full flex-col gap-2 p-5">
          <div className="flex items-start gap-3">
            <span
              aria-hidden
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-50 text-primary-700"
            >
              <Users className="size-5" />
            </span>
            <h3 className="text-base font-semibold leading-snug text-neutral-900 group-hover:text-(--color-primary)">
              {title}
            </h3>
          </div>
          {summary ? (
            <p className="line-clamp-3 text-sm text-(--color-muted-foreground)">{summary}</p>
          ) : null}
          <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-medium text-(--color-primary)">
            Détails
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
        </CardContent>
      </Link>
    </Card>
  )
}
