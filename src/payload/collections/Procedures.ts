import type { CollectionConfig } from 'payload'

import { attachmentsField } from '../fields/attachments'
import { contactField } from '../fields/contact'
import { pricingFields } from '../fields/pricing'
import { usefulLinksField } from '../fields/usefulLinks'
import { ADMIN_GROUP } from '../lib/adminGroups'
import { autoSlugHook, slugField } from '../lib/autoSlug'
import { publicUrl } from '../lib/publicUrl'

export const Procedures: CollectionConfig = {
  slug: 'procedures',
  labels: { singular: 'Démarche', plural: 'Démarches' },
  admin: {
    group: ADMIN_GROUP.content,
    useAsTitle: 'title',
    defaultColumns: ['title', '_status', 'updatedAt'],
    description:
      'Démarches administratives : passeport, carte d’identité, urbanisme, salle des fêtes…',
    preview: (doc) => publicUrl.procedure(doc as { slug?: string | null }),
    livePreview: {
      url: ({ data }) => publicUrl.procedure(data as { slug?: string | null }) ?? '/demarches',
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
            'Tout ce qui sera visible par l’administré sur la page de la démarche.',
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
              label: 'Titre de la démarche',
              admin: { description: 'Ex. « Demander un passeport », « Location de la salle des fêtes ».' },
            },
            {
              name: 'summary',
              type: 'textarea',
              label: 'Résumé',
              admin: {
                description:
                  '1 à 2 phrases affichées en tête de page et dans la liste /demarches.',
              },
            },
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
              label: 'Image d’illustration (facultatif)',
              admin: {
                description:
                  'Photo affichée en haut de la fiche. Format paysage recommandé (ex. photo du bâtiment concerné pour une location de salle). Laisser vide si la fiche ne se prête pas à une illustration.',
              },
            },
            {
              name: 'content',
              type: 'richText',
              label: 'Contenu détaillé',
              admin: {
                description:
                  'Étapes, conditions, pièces à fournir, délais. Utiliser des titres et des listes pour la lisibilité.',
              },
            },
            ...contactField('Contact du service'),
            ...attachmentsField('Pièces jointes'),
            ...usefulLinksField(),
            ...pricingFields('Tarifs'),
          ],
        },
        {
          label: 'Avancé',
          description:
            'Réglages techniques et reliquats de migration. Ne pas toucher sans raison.',
          fields: [
            slugField,
            {
              name: 'contactHint',
              type: 'textarea',
              label: 'Contact (ancien champ texte)',
              admin: {
                description:
                  'Champ hérité de la migration. Privilégiez le bloc « Contact du service » dans l’onglet Contenu.',
              },
            },
            {
              name: 'migrationStub',
              type: 'checkbox',
              label: 'Contenu minimal (à enrichir)',
              defaultValue: false,
              admin: {
                description:
                  'Case cochée automatiquement à l’import pour repérer les fiches à compléter.',
              },
            },
          ],
        },
      ],
    },
    { name: 'legacyUrl', type: 'text', admin: { hidden: true } },
  ],
}
