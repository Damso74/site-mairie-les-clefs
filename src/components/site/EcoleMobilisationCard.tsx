import Link from 'next/link'
import { ArrowRight, Megaphone } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Section } from '@/components/ui/section'

/**
 * Carte compacte pour la home : relais discret de la mobilisation contre la
 * fermeture d'une classe à l'école des Clefs. Le détail (vidéo, conséquences,
 * liens pétition) est présenté sur la page dédiée
 * `/actualites/mobilisation-ecole-les-clefs`.
 */
export function EcoleMobilisationCard() {
  return (
    <Section width="narrow">
      <Card className="overflow-hidden border-l-4 border-l-(--color-primary)">
        <CardContent className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between md:gap-6 md:p-6">
          <div className="flex items-start gap-4">
            <span
              className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-50 text-(--color-primary)"
              aria-hidden
            >
              <Megaphone className="size-5" />
            </span>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-(--color-primary)">
                Mobilisation
              </p>
              <h3 className="mt-0.5 text-base font-semibold text-neutral-900 md:text-lg">
                Non à la fermeture d’une classe à l’école des Clefs
              </h3>
              <p className="mt-1 text-sm text-(--color-muted-foreground)">
                La commune soutient les parents d’élèves et la FCPE pour préserver les
                quatre classes à la rentrée de septembre 2026.
              </p>
            </div>
          </div>

          <div className="shrink-0">
            <Button asChild variant="secondary" size="sm">
              <Link href="/actualites/mobilisation-ecole-les-clefs">
                En savoir plus
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </Section>
  )
}
