import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import { ArrowRight } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'

type Props = {
  href: string
  title: string
  description?: string
  Icon: LucideIcon
  /** Label du lien en bas de la carte. Défaut : "Accéder". */
  cta?: string
}

/**
 * Carte d'une page « hub » : icône + titre + description + CTA.
 * Utilisée sur /, /mairie et toute page d'orientation.
 */
export function HubCard({ href, title, description, Icon, cta = 'Accéder' }: Props) {
  return (
    <Card className="group h-full">
      <Link href={href} className="block h-full">
        <CardContent className="flex h-full items-start gap-4 p-5">
          <span
            aria-hidden
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-50 text-primary-700"
          >
            <Icon className="size-5" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col">
            <h3 className="text-base font-semibold text-neutral-900 group-hover:text-(--color-primary)">
              {title}
            </h3>
            {description ? (
              <p className="mt-1 text-sm text-(--color-muted-foreground)">{description}</p>
            ) : null}
            <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-medium text-(--color-primary)">
              {cta}
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </span>
          </div>
        </CardContent>
      </Link>
    </Card>
  )
}
