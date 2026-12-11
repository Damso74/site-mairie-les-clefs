import type { GlobalConfig } from 'payload'

export const AlertBanner: GlobalConfig = {
  slug: 'alert-banner',
  label: 'Bandeau d’alerte',
  admin: {
    group: 'Paramétrage',
    description:
      'Message urgent affiché en haut de toutes les pages. Décocher « Activer » pour le masquer.',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'enabled',
      type: 'checkbox',
      label: 'Activer le bandeau',
      defaultValue: false,
      admin: { description: 'Cocher pour afficher le bandeau sur le site.' },
    },
    {
      name: 'severity',
      type: 'select',
      label: 'Niveau d’importance',
      defaultValue: 'info',
      options: [
        { label: 'Information', value: 'info' },
        { label: 'Attention', value: 'warning' },
        { label: 'Urgent', value: 'urgent' },
      ],
      admin: { description: 'Détermine la couleur et le ton du bandeau.' },
    },
    {
      name: 'message',
      type: 'richText',
      label: 'Message',
      admin: { description: 'Texte affiché dans le bandeau. Court et direct.' },
    },
    {
      name: 'linkLabel',
      type: 'text',
      label: 'Libellé du lien (facultatif)',
      admin: { description: 'Ex. « En savoir plus », « S’inscrire ».' },
    },
    {
      name: 'linkHref',
      type: 'text',
      label: 'URL du lien (facultatif)',
      admin: { description: 'Chemin interne (/…) ou URL externe (https://…).' },
    },
  ],
}
