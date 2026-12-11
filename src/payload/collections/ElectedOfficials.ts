import type { CollectionConfig } from 'payload'

import { contactField } from '../fields/contact'
import { ADMIN_GROUP } from '../lib/adminGroups'
import { autoSlugHook, slugField } from '../lib/autoSlug'
import { publicUrl } from '../lib/publicUrl'

export const ElectedOfficials: CollectionConfig = {
  slug: 'elected-officials',
  labels: { singular: 'Élu', plural: 'Élus' },
  admin: {
    group: ADMIN_GROUP.people,
    useAsTitle: 'name',
    defaultColumns: ['name', 'role', 'order', 'updatedAt'],
    description: 'Conseil municipal — maire, adjoints, conseillers.',
    preview: (doc) => publicUrl.elected(doc as { slug?: string | null }),
    livePreview: {
      url: ({ data }) => publicUrl.elected(data as { slug?: string | null }) ?? '/mairie/elus',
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
              admin: { description: 'Ex. « Jean Dupont » — utilisé comme titre de la page.' },
            },
            {
              name: 'role',
              type: 'text',
              label: 'Fonction',
              admin: { description: 'Ex. « Maire », « 1ᵉʳ adjoint », « Conseiller délégué… ».' },
            },
            {
              name: 'photo',
              type: 'upload',
              relationTo: 'media',
              label: 'Photo (facultatif)',
              admin: { description: 'Portrait cadré, format portrait ou carré de préférence.' },
            },
            {
              name: 'bio',
              type: 'richText',
              label: 'Biographie',
              admin: { description: 'Parcours, délégations, engagements (facultatif).' },
            },
            ...contactField('Contact public'),
            {
              name: 'order',
              type: 'number',
              defaultValue: 0,
              label: 'Ordre d’affichage',
              admin: {
                description:
                  'Plus petit = plus haut dans la liste. Convention : 0 pour le maire, 1-9 pour les adjoints, 10+ pour les conseillers.',
              },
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
