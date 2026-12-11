import type { Field } from 'payload'

import { validateLinkHref } from '../lib/validators'

/**
 * Champ réutilisable : liste de liens utiles externes.
 *
 * Usage :
 * ```ts
 *   fields: [
 *     ...usefulLinksField(),
 *   ]
 * ```
 */
export function usefulLinksField(label = 'Liens et services utiles'): Field[] {
  return [
    {
      name: 'usefulLinks',
      type: 'array',
      label,
      labels: { singular: 'Lien', plural: 'Liens' },
      admin: {
        description:
          'Liens externes vers les services en ligne (prise de rendez-vous, formulaires officiels, partenaires).',
      },
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
          admin: { description: 'Texte du bouton. Ex. « Prendre rendez-vous à Thônes »' },
        },
        {
          name: 'url',
          type: 'text',
          required: true,
          admin: {
            description:
              'Soit un chemin interne au site (ex. /demarches), soit une URL complète externe (https://www.service-public.fr).',
          },
          validate: validateLinkHref,
        },
        {
          name: 'description',
          type: 'textarea',
          admin: {
            description:
              'Précision courte affichée sous le libellé. Ex. « Site officiel, prise de rendez-vous en ligne. »',
          },
        },
        {
          name: 'partner',
          type: 'text',
          admin: {
            description:
              'Nom du service ou partenaire (optionnel). Ex. « Mairie de Thônes », « service-public.fr ».',
          },
        },
      ],
    },
  ]
}
