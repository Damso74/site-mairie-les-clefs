import type { CollectionConfig } from 'payload'

import { contactField } from '../fields/contact'
import { ADMIN_GROUP } from '../lib/adminGroups'
import { autoSlugHook, slugField } from '../lib/autoSlug'
import { publicUrl } from '../lib/publicUrl'

export const MunicipalStaff: CollectionConfig = {
  slug: 'municipal-staff',
  labels: { singular: 'Agent', plural: 'Agents' },
  admin: {
    group: ADMIN_GROUP.people,
    useAsTitle: 'name',
    defaultColumns: ['name', 'function', 'order', 'updatedAt'],
    description: 'Personnel communal (secrétariat de mairie, services techniques…).',
    preview: (doc) => publicUrl.staff(doc as { slug?: string | null }),
    livePreview: {
      url: ({ data }) => publicUrl.staff(data as { slug?: string | null }) ?? '/mairie/agents',
    },
  },
  access: {
    read: () => true,
  },
  hooks: {
    beforeValidate: [autoSlugHook('name')],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Contenu',
          fields: [
            {
              name: 'name',
              type: 'text',
              required: true,
              label: 'Nom et prénom',
            },
            {
              name: 'function',
              type: 'text',
              label: 'Fonction',
              admin: { description: 'Ex. « Secrétaire de mairie », « Agent technique ».' },
            },
            {
              name: 'photo',
              type: 'upload',
              relationTo: 'media',
              label: 'Photo (facultatif)',
            },
            {
              name: 'bio',
              type: 'richText',
              label: 'Présentation',
            },
            ...contactField('Contact public'),
            {
              name: 'order',
              type: 'number',
              defaultValue: 0,
              label: 'Ordre d’affichage',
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
