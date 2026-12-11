import type { CollectionConfig } from 'payload'

import { ADMIN_GROUP } from '../lib/adminGroups'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Utilisateur', plural: 'Utilisateurs' },
  admin: {
    group: ADMIN_GROUP.technical,
    useAsTitle: 'email',
    defaultColumns: ['email', 'fullName'],
    description: 'Comptes autorisés à se connecter à l’espace d’administration.',
  },
  auth: true,
  fields: [
    {
      name: 'fullName',
      type: 'text',
      label: 'Nom complet',
      admin: { description: 'Affiché dans l’en-tête et les historiques de modification.' },
    },
  ],
}
