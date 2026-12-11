import type { CollectionConfig } from 'payload'

import { ADMIN_GROUP } from '../lib/adminGroups'
import { autoSlugHook, slugField } from '../lib/autoSlug'

export const Documents: CollectionConfig = {
  slug: 'documents',
  labels: { singular: 'Document', plural: 'Documents' },
  admin: {
    group: ADMIN_GROUP.pages,
    useAsTitle: 'title',
    defaultColumns: ['title', 'documentType', 'sourceYear', 'publishedAt', 'updatedAt'],
    description:
      'Documents téléchargeables (délibérations, arrêtés, urbanisme, brochures…).',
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
            'Informations principales du document. Remplir au minimum le titre, le type et le fichier.',
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
              label: 'Titre du document',
              admin: {
                description:
                  'Ex. « Délibération du 12 mars 2026 », « Arrêté de circulation rue Principale ».',
              },
            },
            {
              name: 'documentType',
              type: 'select',
              required: true,
              label: 'Type de document',
              options: [
                { label: 'Urbanisme', value: 'urbanisme' },
                { label: 'Arrêté du maire', value: 'arrete_maire' },
                { label: 'Délibération / conseil', value: 'conseil_municipal' },
                { label: 'Brochure / journal', value: 'brochure' },
                { label: 'Convocation', value: 'convocation' },
                { label: 'Autre', value: 'autre' },
              ],
              admin: { description: 'Sert à ranger le document dans la bonne rubrique publique.' },
            },
            {
              name: 'file',
              type: 'upload',
              relationTo: 'media',
              label: 'Fichier (PDF, image…)',
              admin: {
                description:
                  'Fichier à télécharger. Peut rester vide si le document est seulement référencé.',
              },
            },
            {
              name: 'publishedAt',
              type: 'date',
              label: 'Date de publication',
              admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' } },
            },
            {
              name: 'summary',
              type: 'richText',
              label: 'Résumé ou présentation (facultatif)',
            },
          ],
        },
        {
          label: 'Métadonnées',
          description:
            'Informations complémentaires pour le tri et la recherche. Tout est facultatif.',
          fields: [
            {
              name: 'category',
              type: 'text',
              label: 'Catégorie (texte libre)',
              admin: {
                description:
                  'Ex. « Permis de construire », « Enquête publique ». Utilisé pour affiner le filtrage.',
              },
            },
            {
              name: 'sourceYear',
              type: 'number',
              label: 'Année',
              admin: {
                description:
                  'Année de référence du document, utile pour les archives (ex. arrêtés 2026).',
              },
            },
            {
              name: 'fileNumber',
              type: 'text',
              label: 'Numéro de dossier / référence',
            },
            {
              name: 'sourceAuthority',
              type: 'text',
              label: 'Autorité / signataire',
              admin: { description: 'Ex. « M. le Maire », « Préfecture de la Haute-Savoie ».' },
            },
          ],
        },
        {
          label: 'Avancé',
          description:
            'Réglages techniques (liens logiques d’import). Ne pas toucher en utilisation normale.',
          fields: [
            slugField,
            {
              name: 'relatedTo',
              type: 'group',
              label: 'Lien logique (import)',
              admin: {
                description:
                  'Rempli automatiquement par les scripts d’import pour rattacher un document à une entité.',
              },
              fields: [
                {
                  name: 'kind',
                  type: 'select',
                  label: 'Type cible',
                  defaultValue: 'none',
                  options: [
                    { label: '—', value: 'none' },
                    { label: 'Actualité', value: 'news' },
                    { label: 'Page', value: 'pages' },
                    { label: 'Démarche', value: 'procedures' },
                    { label: 'Autre document', value: 'documents' },
                  ],
                },
                { name: 'id', type: 'text', label: 'ID Payload cible' },
              ],
            },
            {
              name: 'relatedEntity',
              type: 'text',
              label: 'Entité liée (texte libre)',
            },
          ],
        },
      ],
    },
    { name: 'importNote', type: 'textarea', admin: { hidden: true } },
    { name: 'legacyUrl', type: 'text', admin: { hidden: true } },
  ],
}
