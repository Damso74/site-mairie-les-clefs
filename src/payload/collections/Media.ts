import type { CollectionConfig } from 'payload'

import { ADMIN_GROUP } from '../lib/adminGroups'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Média', plural: 'Médias' },
  admin: {
    group: ADMIN_GROUP.pages,
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'alt', 'mimeType', 'updatedAt'],
    description:
      'Bibliothèque de fichiers : images et PDF utilisés dans les pages, actualités, démarches.',
  },
  access: {
    read: () => true,
  },
  upload: {
    staticDir: 'media',
    mimeTypes: ['image/*', 'application/pdf'],
    /**
     * Variantes générées automatiquement à l'upload via Sharp. Le front peut
     * servir la bonne taille selon le contexte (liste, carte, hero), ce qui
     * évite d'envoyer une photo 5 Mo pour une vignette de 200px.
     *
     * Les formats sont alignés avec les usages concrets :
     *  - thumbnail : vignettes de listes, pictos.
     *  - card     : carte d'actualité / d'événement.
     *  - hero     : bandeau de page ou d'accueil.
     *
     * `formatOptions` est placé par variante (et non globalement sur `upload`)
     * pour ne convertir que les variantes en WebP et laisser l'original
     * intact — y compris pour les PDF, que Sharp ne doit pas manipuler.
     */
    imageSizes: [
      {
        name: 'thumbnail',
        width: 400,
        height: 300,
        position: 'centre',
        formatOptions: { format: 'webp', options: { quality: 80 } },
      },
      {
        name: 'card',
        width: 800,
        height: 600,
        position: 'centre',
        formatOptions: { format: 'webp', options: { quality: 80 } },
      },
      {
        name: 'hero',
        width: 1600,
        height: 900,
        position: 'centre',
        formatOptions: { format: 'webp', options: { quality: 82 } },
      },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      label: 'Texte alternatif',
      admin: {
        description:
          'Description courte du contenu visuel, lue par les technologies d’assistance. Obligatoire pour l’accessibilité (RGAA). Pour un PDF, mettre un résumé de son titre.',
      },
    },
    {
      name: 'caption',
      type: 'text',
      label: 'Légende (facultatif)',
      admin: { description: 'Texte affiché sous l’image si la page la prévoit.' },
    },
    { name: 'legacyUrl', type: 'text', admin: { hidden: true } },
  ],
}
