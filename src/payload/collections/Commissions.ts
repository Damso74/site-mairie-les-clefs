import type { CollectionConfig } from 'payload'

import { ADMIN_GROUP } from '../lib/adminGroups'
import { autoSlugHook, slugField } from '../lib/autoSlug'
import { publicUrl } from '../lib/publicUrl'

export const Commissions: CollectionConfig = {
  slug: 'commissions',
  labels: { singular: 'Commission', plural: 'Commissions' },
  admin: {
    group: ADMIN_GROUP.people,
    useAsTitle: 'title',
    defaultColumns: ['title', 'order', 'updatedAt'],
    description: 'Commissions municipales (finances, urbanisme, affaires sociales…).',
    preview: (doc) => publicUrl.commission(doc as { slug?: string | null }),
    livePreview: {
      url: ({ data }) =>
        publicUrl.commission(data as { slug?: string | null }) ?? '/mairie/commissions',
    },
  },
  access: {
    read: () => true,
  },
  hooks: {
    beforeValidate: [autoSlugHook('title')],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Contenu',
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
              label: 'Nom de la commission',
            },
            {
              name: 'summary',
              type: 'textarea',
              label: 'Résumé court',
              admin: { description: 'Une phrase affichée dans la liste des commissions.' },
            },
            {
              name: 'description',
              type: 'richText',
              label: 'Description complète',
              admin: { description: 'Mission, membres, fréquence de réunion, contact…' },
            },
            {
              name: 'order',
              type: 'number',
              defaultValue: 0,
              label: 'Ordre d’affichage',
              admin: { description: 'Plus petit = plus haut dans la liste. Laisser 0 par défaut.' },
            },
          ],
        },
        {
          label: 'Avancé',
          description: 'Réglages techniques.',
          fields: [slugField],
        },
      ],
    },
    { name: 'legacyUrl', type: 'text', admin: { hidden: true } },
  ],
}
