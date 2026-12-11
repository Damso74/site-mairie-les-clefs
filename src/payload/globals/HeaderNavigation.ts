import type { Field, GlobalConfig } from 'payload'

import { validateHttpUrl, validateInternalPath } from '../lib/validators'

const linkFields: Field[] = [
  {
    name: 'label',
    type: 'text',
    required: true,
    label: 'Libellé',
    admin: { description: 'Texte visible dans le menu. Ex. « Élus », « Commissions ».' },
  },
  {
    name: 'linkType',
    type: 'select',
    required: true,
    defaultValue: 'internal',
    label: 'Type de lien',
    options: [
      { label: 'Interne au site', value: 'internal' },
      { label: 'Externe (autre site)', value: 'external' },
    ],
  },
  {
    name: 'internalPath',
    type: 'text',
    label: 'Chemin interne',
    admin: {
      description: 'Chemin commençant par « / ». Ex. /demarches, /agenda, /actualites.',
      condition: (_, siblingData) => siblingData?.linkType === 'internal',
    },
    validate: (value: unknown, { siblingData }: { siblingData?: { linkType?: string } }) => {
      if (siblingData?.linkType !== 'internal') return true
      if (!value || (typeof value === 'string' && value.trim() === '')) {
        return 'Indiquez le chemin interne (ex. /agenda) ou basculez en lien externe.'
      }
      return validateInternalPath(value)
    },
  },
  {
    name: 'href',
    type: 'text',
    label: 'URL complète',
    admin: {
      description: 'URL complète, ex. https://www.service-public.fr.',
      condition: (_, siblingData) => siblingData?.linkType === 'external',
    },
    validate: (value: unknown, { siblingData }: { siblingData?: { linkType?: string } }) => {
      if (siblingData?.linkType !== 'external') return true
      if (!value || (typeof value === 'string' && value.trim() === '')) {
        return 'Indiquez l’URL complète du site externe (https://…).'
      }
      return validateHttpUrl(value)
    },
  },
]

export const HeaderNavigation: GlobalConfig = {
  slug: 'header-navigation',
  label: 'Navigation (en-tête)',
  admin: {
    group: 'Paramétrage',
    description: 'Liens du menu principal affichés en haut de toutes les pages.',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'items',
      type: 'array',
      label: 'Entrées de menu',
      labels: { singular: 'Entrée', plural: 'Entrées' },
      admin: {
        description:
          'Glisser-déposer pour réorganiser. Le champ « Ordre » n’est utilisé qu’en secours si la liste n’est pas ordonnée manuellement. Ajoutez des sous-entrées pour créer un menu déroulant.',
      },
      fields: [
        ...linkFields,
        {
          name: 'order',
          type: 'number',
          label: 'Ordre (optionnel)',
          defaultValue: 0,
          admin: {
            description:
              'Utile seulement si le glisser-déposer ne suffit pas. Plus petit = affiché en premier.',
          },
        },
        {
          name: 'children',
          type: 'array',
          label: 'Sous-entrées (menu déroulant)',
          labels: { singular: 'Sous-entrée', plural: 'Sous-entrées' },
          admin: {
            description:
              'Laissez vide pour un lien simple. Ajoutez des sous-entrées pour afficher un menu déroulant au survol sur desktop, et un accordéon sur mobile.',
          },
          fields: linkFields,
        },
      ],
    },
  ],
}
