import type { LucideIcon } from 'lucide-react'
import {
  Building2,
  GraduationCap,
  HandHeart,
  IdCard,
  LayoutGrid,
  Trash2,
} from 'lucide-react'

/**
 * Catégories éditoriales des démarches administratives.
 *
 * Mapping purement front (pas de champ DB) : chaque démarche est rangée
 * selon son `slug`. Les démarches non mappées tombent dans `autres`.
 */

export type CategoryKey =
  | 'etat-civil'
  | 'enfance-jeunesse'
  | 'urbanisme-logement'
  | 'vie-pratique'
  | 'solidarite'
  | 'autres'

export type ProcedureCategory = {
  key: CategoryKey
  label: string
  description: string
  Icon: LucideIcon
}

/** Ordre d'affichage des sections sur `/demarches`. */
export const PROCEDURE_CATEGORIES: ProcedureCategory[] = [
  {
    key: 'etat-civil',
    label: 'État civil & citoyenneté',
    description: 'Passeport, carte d’identité, inscription sur les listes électorales.',
    Icon: IdCard,
  },
  {
    key: 'enfance-jeunesse',
    label: 'Enfance & jeunesse',
    description: 'École, périscolaire, crèche, transport scolaire, vie associative des jeunes.',
    Icon: GraduationCap,
  },
  {
    key: 'urbanisme-logement',
    label: 'Urbanisme & logement',
    description: 'Autorisations d’urbanisme, location de salles communales.',
    Icon: Building2,
  },
  {
    key: 'vie-pratique',
    label: 'Vie pratique',
    description: 'Déchets, eau, énergie, services quotidiens.',
    Icon: Trash2,
  },
  {
    key: 'solidarite',
    label: 'Solidarité',
    description: 'Aide sociale, accompagnement et écoute.',
    Icon: HandHeart,
  },
  {
    key: 'autres',
    label: 'Autres démarches',
    description: 'Démarches diverses de la commune.',
    Icon: LayoutGrid,
  },
]

const CATEGORY_BY_KEY: Record<CategoryKey, ProcedureCategory> = Object.fromEntries(
  PROCEDURE_CATEGORIES.map((c) => [c.key, c]),
) as Record<CategoryKey, ProcedureCategory>

/**
 * Mapping slug → catégorie. Toute démarche absente de cette table est
 * classée automatiquement dans « autres ».
 */
const SLUG_TO_CATEGORY: Record<string, CategoryKey> = {
  // État civil & citoyenneté
  passeport: 'etat-civil',
  'carte-nationale-identite': 'etat-civil',
  'listes-electorales': 'etat-civil',

  // Enfance & jeunesse
  ecole: 'enfance-jeunesse',
  'restaurant-scolaire': 'enfance-jeunesse',
  periscolaire: 'enfance-jeunesse',
  'transport-scolaire': 'enfance-jeunesse',
  creche: 'enfance-jeunesse',
  rpe: 'enfance-jeunesse',
  ape: 'enfance-jeunesse',

  // Urbanisme & logement
  'service-urbanisme': 'urbanisme-logement',
  'dematerialisation-urbanisme': 'urbanisme-logement',
  'location-salle-polyvalente': 'urbanisme-logement',
  'location-salle-fetes': 'urbanisme-logement',

  // Vie pratique
  'ordures-menageres': 'vie-pratique',
  'sia-fier-et-nom': 'vie-pratique',
  ret: 'vie-pratique',
  'o-des-aravis': 'vie-pratique',

  // Solidarité
  'assistantes-sociales': 'solidarite',
}

/** Catégorie d'un slug, avec fallback « autres ». */
export function categoryForSlug(slug: string): ProcedureCategory {
  const key = SLUG_TO_CATEGORY[slug] ?? 'autres'
  return CATEGORY_BY_KEY[key]
}

/** Regroupe une liste de démarches par catégorie, dans l'ordre canonique. */
export function groupProceduresByCategory<T extends { slug: string }>(
  items: readonly T[],
): Array<{ category: ProcedureCategory; items: T[] }> {
  const buckets = new Map<CategoryKey, T[]>()
  for (const p of items) {
    const cat = categoryForSlug(p.slug)
    const arr = buckets.get(cat.key) ?? []
    arr.push(p)
    buckets.set(cat.key, arr)
  }
  return PROCEDURE_CATEGORIES.filter((c) => buckets.has(c.key)).map((c) => ({
    category: c,
    items: (buckets.get(c.key) ?? []).sort((a, b) =>
      (a as { title?: string }).title?.localeCompare?.(
        (b as { title?: string }).title ?? '',
        'fr',
      ) ?? 0,
    ),
  }))
}
