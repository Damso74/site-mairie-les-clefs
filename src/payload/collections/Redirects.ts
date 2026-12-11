import type { CollectionConfig } from 'payload'

import { ADMIN_GROUP } from '../lib/adminGroups'

export const Redirects: CollectionConfig = {
  slug: 'redirects',
  labels: { singular: 'Redirection', plural: 'Redirections' },
  admin: {
    group: ADMIN_GROUP.technical,
    useAsTitle: 'from',
    defaultColumns: ['from', 'to', 'permanent', 'active', 'updatedAt'],
    description:
      'Renvoyer une ancienne URL vers une nouvelle (ex. quand une page est déplacée ou supprimée).',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'from',
      type: 'text',
      required: true,
      label: 'Ancien chemin',
      admin: {
        description:
          'Chemin à rediriger, toujours relatif au site (ex. /page/accueil, /nouvelle/ancien-article). Ne pas mettre https://…',
      },
    },
    {
      name: 'to',
      type: 'text',
      required: true,
      label: 'Nouveau chemin',
      admin: {
        description:
          'Où renvoyer le visiteur. Normalement un chemin interne (ex. /, /actualites/mon-article).',
      },
    },
    {
      name: 'permanent',
      type: 'checkbox',
      label: 'Redirection permanente (301)',
      defaultValue: true,
      admin: {
        description:
          'Cocher si l’ancienne URL ne reviendra plus jamais. Décocher pour une redirection temporaire (302).',
      },
    },
    {
      name: 'active',
      type: 'checkbox',
      label: 'Active',
      defaultValue: true,
      admin: { description: 'Décocher pour désactiver sans supprimer.' },
    },
    {
      name: 'notes',
      type: 'textarea',
      label: 'Notes internes',
      admin: { description: 'Usage libre. Ex. « Déplacée suite à la refonte de juin 2026. »' },
    },
    { name: 'sourceType', type: 'select', admin: { hidden: true },
      options: [
        { label: 'Matrice migration', value: 'matrix' },
        { label: 'Doublon actualité', value: 'news_duplicate' },
        { label: 'Manuel', value: 'manual' },
        { label: 'Next config (miroir)', value: 'next_mirror' },
      ],
    },
  ],
}
