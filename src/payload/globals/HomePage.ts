import type { GlobalConfig } from 'payload'

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: "Page d'accueil",
  admin: {
    group: 'Paramétrage',
    description: 'Contenu éditorial de la page d’accueil : titre, hero, blocs de raccourcis.',
    preview: () => '/',
    livePreview: { url: () => '/' },
  },
  access: {
    read: () => true,
  },
  versions: {
    drafts: {
      autosave: { interval: 2000 },
    },
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Titre interne',
      required: true,
      defaultValue: 'Accueil',
      admin: {
        description:
          'Libellé interne à l’administration (non visible sur le site). Le titre affiché aux visiteurs est dans le bandeau ci-dessous.',
      },
    },
    {
      name: 'hero',
      type: 'group',
      label: 'Bandeau d’en-tête',
      admin: { description: 'Premier bloc visible en arrivant sur l’accueil.' },
      fields: [
        {
          name: 'heading',
          type: 'text',
          label: 'Titre principal',
          admin: { description: 'Ex. « Bienvenue aux Clefs ».' },
        },
        {
          name: 'subheading',
          type: 'textarea',
          label: 'Sous-titre',
          admin: { description: 'Phrase courte d’accroche affichée sous le titre.' },
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Image de fond',
          admin: { description: 'Photo panoramique de la commune recommandée (format paysage).' },
        },
      ],
    },
    {
      name: 'intro',
      type: 'richText',
      label: 'Texte d’introduction',
      admin: { description: 'Paragraphe affiché sous le bandeau pour présenter la commune.' },
    },
    {
      name: 'highlightBlocks',
      type: 'array',
      label: 'Blocs de mise en avant',
      labels: { singular: 'Bloc', plural: 'Blocs' },
      admin: {
        description:
          'Encarts cliquables affichés en page d’accueil (démarches rapides, actualités importantes…).',
      },
      fields: [
        {
          name: 'title',
          type: 'text',
          required: true,
          label: 'Titre du bloc',
          admin: { description: 'Ex. « Démarches en ligne ».' },
        },
        {
          name: 'body',
          type: 'richText',
          label: 'Description',
          admin: { description: 'Texte court affiché sous le titre.' },
        },
        {
          name: 'linkLabel',
          type: 'text',
          label: 'Libellé du bouton',
          admin: { description: 'Ex. « Accéder aux démarches ».' },
        },
        {
          name: 'linkHref',
          type: 'text',
          label: 'Destination du bouton',
          admin: { description: 'Chemin interne au site, ex. /demarches.' },
        },
      ],
    },
  ],
}
