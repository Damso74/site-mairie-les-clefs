import type { CollectionConfig } from 'payload'

import { attachmentsField } from '../fields/attachments'
import { ADMIN_GROUP } from '../lib/adminGroups'
import { autoSlugHook, slugField } from '../lib/autoSlug'
import { publicUrl } from '../lib/publicUrl'

export const News: CollectionConfig = {
  slug: 'news',
  labels: { singular: 'Actualité', plural: 'Actualités' },
  admin: {
    group: ADMIN_GROUP.content,
    useAsTitle: 'title',
    defaultColumns: ['title', 'publishedAt', '_status', 'updatedAt'],
    description:
      'Actualités de la commune affichées sur la page d’accueil et la liste /actualites.',
    preview: (doc) => publicUrl.news(doc as { slug?: string | null }),
    livePreview: {
      url: ({ data }) => publicUrl.news(data as { slug?: string | null }) ?? '/actualites',
    },
  },
  access: {
    read: () => true,
  },
  versions: {
    drafts: {
      autosave: { interval: 2000 },
    },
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
          description:
            'Tout ce qui sera visible sur la page publique de l’actualité.',
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
              label: 'Titre',
              admin: { description: 'Titre affiché en haut de l’actualité et dans les listes.' },
            },
            {
              name: 'publishedAt',
              type: 'date',
              required: true,
              label: 'Date de publication',
              admin: {
                date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' },
                description:
                  'Sert à trier et à dater l’actualité. Mettre la date du jour par défaut.',
              },
            },
            {
              name: 'featured',
              type: 'checkbox',
              label: 'À la une sur la page d’accueil',
              defaultValue: false,
              admin: {
                description:
                  'Cocher pour épingler cette actualité dans le bloc « Actualités récentes » de la page d’accueil. Les entrées cochées s’affichent en priorité (tri par date).',
              },
            },
            {
              name: 'excerpt',
              type: 'textarea',
              label: 'Chapô',
              admin: {
                description:
                  '1 à 2 phrases de résumé affichées dans les listes (accueil, /actualites). Idéalement moins de 200 caractères.',
              },
            },
            {
              name: 'heroImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Image principale',
              admin: {
                description:
                  'Image illustrant l’actualité (facultative). Format paysage recommandé.',
              },
            },
            {
              name: 'content',
              type: 'richText',
              label: 'Corps de l’actualité',
              admin: { description: 'Le texte complet, avec titres, listes, liens.' },
            },
            ...attachmentsField('Pièces jointes'),
          ],
        },
        {
          label: 'Avancé',
          description: 'Réglages techniques. Rarement nécessaire.',
          fields: [
            slugField,
            {
              name: 'isCanonical',
              type: 'checkbox',
              label: 'Entrée canonique (doublons)',
              defaultValue: true,
              admin: {
                description:
                  'Cocher si c’est la version principale. Utilisé uniquement quand un même événement a plusieurs entrées issues de l’import.',
              },
            },
          ],
        },
      ],
    },
    { name: 'legacyId', type: 'text', admin: { hidden: true } },
    { name: 'legacyUrl', type: 'text', admin: { hidden: true } },
    { name: 'duplicateGroupId', type: 'text', admin: { hidden: true } },
  ],
}
