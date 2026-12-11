import type { CollectionConfig } from 'payload'

import { contactField } from '../fields/contact'
import { ADMIN_GROUP } from '../lib/adminGroups'
import { autoSlugHook, slugField } from '../lib/autoSlug'
import { publicUrl } from '../lib/publicUrl'

export const Associations: CollectionConfig = {
  slug: 'associations',
  labels: { singular: 'Association', plural: 'Associations' },
  admin: {
    group: ADMIN_GROUP.people,
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'updatedAt'],
    description:
      'Associations locales référencées sur le site (page de présentation, contact, logo).',
    preview: (doc) => publicUrl.association(doc as { slug?: string | null }),
    livePreview: {
      url: ({ data }) => publicUrl.association(data as { slug?: string | null }) ?? '/associations',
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
              label: 'Nom de l’association',
              admin: { description: 'Nom complet tel qu’il apparaîtra dans le titre de la page.' },
            },
            {
              name: 'logo',
              type: 'upload',
              relationTo: 'media',
              label: 'Logo (facultatif)',
              admin: { description: 'Image carrée de préférence. Laisser vide si l’association n’en fournit pas.' },
            },
            {
              name: 'description',
              type: 'richText',
              label: 'Description',
              admin: {
                description:
                  'Présentation de l’association, activités, horaires, public visé…',
              },
            },
            ...contactField('Contact'),
          ],
        },
        {
          label: 'Avancé',
          description: 'Réglages techniques. Le slug est généré automatiquement depuis le nom.',
          fields: [slugField],
        },
      ],
    },
    { name: 'legacyUrl', type: 'text', admin: { hidden: true } },
  ],
}
