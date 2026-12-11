import Link from 'next/link'
import { ArrowRight, Sparkles } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { categoryForSlug } from '@/lib/procedures'

type Props = {
  title: string
  slug: string
  summary?: string | null
  migrationStub?: boolean | null
  /** Si false, n'affiche pas le badge catégorie (utile quand la carte est déjà sous un header de catégorie). */
  showCategory?: boolean
}

export function ProcedureCard({
  title,
  slug,
  summary,
  migrationStub,
  showCategory = true,
}: Props) {
  const category = categoryForSlug(slug)
  const CategoryIcon = category.Icon

  return (
    <Card className="group h-full">
      <Link href={`/demarches/${slug}`} className="block h-full">
        <CardContent className="flex h-full flex-col gap-2 p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span
                aria-hidden
                className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-primary-50 text-primary-700"
              >
                <CategoryIcon className="size-4" />
              </span>
              <div className="min-w-0">
                {showCategory ? (
                  <p className="mb-0.5 text-[0.7rem] font-medium uppercase tracking-wider text-(--color-muted-foreground)">
                    {category.label}
                  </p>
                ) : null}
                <h3 className="text-base font-semibold leading-snug text-neutral-900 group-hover:text-(--color-primary)">
                  {title}
                </h3>
              </div>
            </div>
            {migrationStub ? (
              <Badge variant="warning" className="gap-1 shrink-0">
                <Sparkles className="size-3" aria-hidden />
                À enrichir
              </Badge>
            ) : null}
          </div>
          {summary ? (
            <p className="line-clamp-3 text-sm text-(--color-muted-foreground)">{summary}</p>
          ) : null}
          <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-medium text-(--color-primary)">
            Voir la démarche
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
        </CardContent>
      </Link>
    </Card>
  )
}
