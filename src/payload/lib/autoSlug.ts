import type { CollectionBeforeValidateHook, Field } from 'payload'

import { slugify } from './slug'

/**
 * Champ slug standard : obligatoire, unique, avec description et placement sur
 * l'onglet « Avancé » en pratique. On garde ici le niveau racine pour que les
 * collections qui ne sont pas organisées en onglets le placent où elles veulent.
 */
export const slugField: Field = {
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  label: 'Identifiant URL (slug)',
  admin: {
    description:
      'Partie visible dans l’URL de la page (ex. fete-du-village-2026). Généré automatiquement depuis le titre si laissé vide.',
  },
}

/**
 * Hook `beforeValidate` réutilisable : si le slug est vide à l'enregistrement,
 * on le fabrique à partir du champ source (titre par défaut, `name` pour les
 * personnes). Jamais écrasé si l'utilisateur l'a saisi ou modifié manuellement.
 *
 * @param sourceField nom du champ texte utilisé comme source (ex. 'title', 'name')
 */
export function autoSlugHook(sourceField: string = 'title'): CollectionBeforeValidateHook {
  return ({ data }) => {
    if (!data) return data
    const currentSlug = data.slug
    if (currentSlug && String(currentSlug).trim() !== '') return data
    const source = data[sourceField]
    if (source && typeof source === 'string' && source.trim() !== '') {
      data.slug = slugify(source)
    }
    return data
  }
}
