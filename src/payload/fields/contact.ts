import type { Field } from 'payload'

import { validateFrenchPhone, validateHttpUrl } from '../lib/validators'

/**
 * Bloc contact structuré réutilisable (téléphone / mail / adresse / site).
 * Rendu côté front via <ContactBlock />.
 */
export function contactField(label = 'Contact'): Field[] {
  return [
    {
      name: 'contact',
      type: 'group',
      label,
      admin: {
        description:
          'Coordonnées structurées du service référent (s’il diffère de la mairie).',
      },
      fields: [
        {
          name: 'phone',
          type: 'text',
          label: 'Téléphone',
          admin: { description: 'Formats acceptés : 04 50 02 95 01, 04.50.02.95.01, +33 4 50 02 95 01.' },
          validate: validateFrenchPhone,
        },
        {
          name: 'email',
          type: 'email',
          label: 'Email',
        },
        {
          name: 'address',
          type: 'textarea',
          label: 'Adresse',
          admin: { description: 'Plusieurs lignes possibles.' },
        },
        {
          name: 'websiteUrl',
          type: 'text',
          label: 'Site web',
          admin: { description: 'URL complète, ex. https://www.exemple.fr.' },
          validate: validateHttpUrl,
        },
        {
          name: 'websiteLabel',
          type: 'text',
          label: 'Libellé du site',
          admin: { description: 'Texte du bouton. Ex. « Accéder au service ».' },
        },
        {
          name: 'note',
          type: 'textarea',
          label: 'Note',
          admin: { description: 'Horaires, précisions.' },
        },
      ],
    },
  ]
}
