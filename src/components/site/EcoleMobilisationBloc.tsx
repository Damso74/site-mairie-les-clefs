import Link from 'next/link'
import { ArrowRight, ExternalLink, Megaphone } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Section, SectionHeader } from '@/components/ui/section'
import { YouTubeFacade } from '@/components/site/YouTubeFacade'

const YOUTUBE_ID = 'EGTGqDrZfrk'
const PETITION_URL =
  'https://www.change.org/p/non-%C3%A0-la-fermeture-d-une-classe-%C3%A0-l-%C3%A9cole-des-clefs-74230'

type Props = {
  /**
   * Masque l'en-tête (eyebrow + titre + description) du bloc.
   * Utile quand la page parente fournit déjà son propre `PageHero` avec le même titre.
   */
  hideHeader?: boolean
}

/**
 * Bloc d'information et de mobilisation contre la fermeture d'une classe
 * à l'école des Clefs (rentrée 2026).
 *
 * Contenu éditorial statique : la mairie relaie officiellement la
 * démarche portée par les parents d'élèves et la FCPE.
 */
export function EcoleMobilisationBloc({ hideHeader = false }: Props = {}) {
  return (
    <Section>
      {hideHeader ? null : (
        <SectionHeader
          eyebrow="Mobilisation"
          title="Non à la fermeture d’une classe à l’école des Clefs"
          description="La commune soutient les parents d’élèves et la FCPE pour préserver les quatre classes actuelles de l’école à la rentrée de septembre 2026."
        />
      )}

      <div className="grid gap-8 md:grid-cols-[1.1fr_1fr] md:items-start">
        <div className="space-y-5 text-neutral-900">
          <p className="text-base leading-relaxed md:text-lg">
            Une classe pourrait être fermée à l’école des Clefs à la rentrée scolaire de
            septembre 2026. Parents, grands-parents, anciens élèves et habitants se sont
            mobilisés pour conserver les quatre classes actuelles et préserver la
            qualité d’enseignement de nos enfants.
          </p>

          <div>
            <h3 className="mb-2 text-base font-semibold">
              Conséquences d’une fermeture de classe
            </h3>
            <ul className="space-y-2 text-sm text-(--color-muted-foreground) md:text-base">
              <li className="flex gap-2">
                <span className="mt-2 inline-block size-1.5 shrink-0 rounded-full bg-(--color-primary)" />
                <span>Passage de 2 à 3 niveaux par classe.</span>
              </li>
              <li className="flex gap-2">
                <span className="mt-2 inline-block size-1.5 shrink-0 rounded-full bg-(--color-primary)" />
                <span>
                  Augmentation des effectifs par classe, particulièrement pour le CP –
                  CE1 – CE2.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="mt-2 inline-block size-1.5 shrink-0 rounded-full bg-(--color-primary)" />
                <span>
                  Réduction du temps individualisé par une moindre disponibilité des
                  enseignantes.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="mt-2 inline-block size-1.5 shrink-0 rounded-full bg-(--color-primary)" />
                <span>
                  Suppression du temps de décharge de direction : moins d’accueil des
                  familles et de prise en compte des problématiques familiales.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="mt-2 inline-block size-1.5 shrink-0 rounded-full bg-(--color-primary)" />
                <span>
                  Implication plus grande des parents dans l’accompagnement de la
                  scolarité, au détriment de la vie associative du village.
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-md border border-primary-200 bg-primary-50 p-4 text-sm text-primary-800 md:text-base">
            <p className="flex items-start gap-2">
              <Megaphone className="mt-0.5 size-5 shrink-0" aria-hidden />
              <span>
                Les parents d’élèves, soutenus par la FCPE, se sont rassemblés devant la
                préfecture le mercredi 1er avril 2026, jour de la décision. La
                mobilisation se poursuit : la pétition reste ouverte à la signature.
              </span>
            </p>
          </div>

          <p className="text-sm italic text-(--color-muted-foreground) md:text-base">
            Au-delà du simple relevé comptable, pensons aux intérêts et au bien-être de
            nos enfants, ainsi qu’aux conséquences pour notre village.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild size="lg">
              <Link
                href={PETITION_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Signer la pétition
                <ExternalLink className="size-4" aria-hidden />
              </Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="/contact">
                Contacter la mairie
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
          </div>
        </div>

        <div className="md:sticky md:top-24">
          <YouTubeFacade
            videoId={YOUTUBE_ID}
            title="Vidéo de sensibilisation des parents d’élèves de l’école des Clefs"
          />
          <p className="mt-3 text-xs text-(--color-muted-foreground)">
            Vidéo réalisée par les parents d’élèves. La lecture est déclenchée
            uniquement à votre clic.
          </p>
        </div>
      </div>
    </Section>
  )
}
