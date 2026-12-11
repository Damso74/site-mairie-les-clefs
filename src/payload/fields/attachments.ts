import type { Field } from 'payload'

/**
 * Champ réutilisable : pièces jointes officielles (PDF, images, etc.)
 * liées à une démarche ou une actualité. Rendu côté front via <AttachmentList />.
 */
export function attachmentsField(label = 'Pièces jointes'): Field[] {
  return [
    {
      name: 'attachments',
      type: 'array',
      label,
      labels: { singular: 'Pièce jointe', plural: 'Pièces jointes' },
      admin: {
        description:
          'Documents officiels à télécharger (règlements, formulaires, convocations, plans…).',
      },
      fields: [
        {
          name: 'file',
          type: 'upload',
          relationTo: 'media',
          required: true,
          admin: {
            description:
              'Fichier à télécharger (PDF, image). Sélectionnez-en un existant ou cliquez sur « Créer nouveau » pour l’uploader.',
          },
        },
        {
          name: 'label',
          type: 'text',
          admin: {
            description:
              'Titre personnalisé (sinon on prend le nom du fichier). Ex. « Règlement 2026 ».',
          },
        },
        {
          name: 'description',
          type: 'textarea',
          admin: { description: 'Note courte affichée sous le bouton de téléchargement.' },
        },
      ],
    },
  ]
}
