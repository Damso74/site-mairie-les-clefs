import type { Field, GlobalConfig } from 'payload'

import { validateLinkHref } from '../lib/validators'

/**
 * Un lien de pied de page peut pointer vers une page interne (/mentions-legales)
 * ou un site externe (https://...). On accepte donc les deux dans `href`.
 */
const footerLinkFields: Field[] = [
  {
    name: 'label',
    type: 'text',
    required: true,
    label: 'Libellé',
    admin: { description: 'Texte du lien. Ex. « Mentions légales », « Contact ».' },
  },
  {
    name: 'href',
    type: 'text',
    required: true,
    label: 'Destination',
    admin: {
      description:
        'Soit un chemin interne au site (ex. /mentions-legales), soit une URL complète externe (https://…).',
    },
    validate: validateLinkHref,
  },
]

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: 'Pied de page',
  admin: {
    group: 'Paramétrage',
    description: 'Colonnes de liens et mentions affichées en bas de toutes les pages.',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'columns',
      type: 'array',
      label: 'Colonnes',
      labels: { singular: 'Colonne', plural: 'Colonnes' },
      admin: {
        description:
          'Chaque colonne regroupe des liens thématiques (ex. « Démarches », « Vie pratique »).',
      },
      fields: [
        {
          name: 'title',
          type: 'text',
          required: true,
          label: 'Titre de la colonne',
          admin: { description: 'Affiché en haut de la colonne. Ex. « Démarches ».' },
        },
        {
          name: 'links',
          type: 'array',
          label: 'Liens de la colonne',
          labels: { singular: 'Lien', plural: 'Liens' },
          fields: footerLinkFields,
        },
      ],
    },
    {
      name: 'legalLinks',
      type: 'array',
      label: 'Liens légaux',
      labels: { singular: 'Lien', plural: 'Liens' },
      admin: {
        description:
          'Mentions obligatoires affichées tout en bas du pied de page (mentions légales, politique de confidentialité, accessibilité…).',
      },
      fields: footerLinkFields,
    },
    {
      name: 'copyright',
      type: 'text',
      label: 'Mention de copyright',
      admin: { description: 'Texte court affiché tout en bas. Ex. « © 2026 Mairie des Clefs ».' },
    },
  ],
}
