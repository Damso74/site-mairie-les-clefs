import type { GlobalConfig } from 'payload'

import { validateFrenchPhone, validateHttpUrl, validateLinkHref } from '../lib/validators'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Paramètres du site',
  admin: {
    group: 'Paramétrage',
    description:
      'Informations principales de la mairie (nom, logo, coordonnées, horaires). Ces données alimentent l’en-tête, le pied de page et la page « Contact ».',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'communeName',
      type: 'text',
      label: 'Nom de la commune',
      required: true,
      admin: { description: 'Ex. « Les Clefs ». Affiché dans le logo et les métadonnées.' },
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      label: 'Logo ou blason',
      admin: {
        description:
          'Affiché dans l’en-tête du site à la place des initiales « MC » quand un fichier est fourni.',
      },
    },
    {
      name: 'address',
      type: 'textarea',
      label: 'Adresse postale',
      admin: { description: 'Plusieurs lignes possibles (rue, code postal, ville).' },
    },
    {
      name: 'phone',
      type: 'text',
      label: 'Téléphone de la mairie',
      admin: { description: 'Formats acceptés : 04 50 02 95 01, 04.50.02.95.01, +33 4 50 02 95 01.' },
      validate: validateFrenchPhone,
    },
    {
      name: 'email',
      type: 'email',
      label: 'Email général',
      admin: { description: 'Adresse publique de contact principale.' },
    },
    {
      name: 'openingHours',
      type: 'richText',
      label: 'Horaires d’ouverture',
      admin: { description: 'Affichés sur la page de contact et dans le pied de page.' },
    },
    {
      name: 'coordinates',
      type: 'group',
      label: 'Coordonnées GPS (facultatif)',
      admin: {
        description:
          'Utilisées pour afficher la mairie sur une carte. Laisser vide si non nécessaire.',
      },
      fields: [
        { name: 'lat', type: 'number', label: 'Latitude' },
        { name: 'lng', type: 'number', label: 'Longitude' },
      ],
    },
    {
      name: 'primaryLinks',
      type: 'array',
      label: 'Liens utiles principaux',
      labels: { singular: 'Lien', plural: 'Liens' },
      admin: {
        description:
          'Raccourcis vers les services les plus consultés (ex. prise de rendez-vous, portail famille). Affichés en page d’accueil.',
      },
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
          label: 'Libellé',
          admin: { description: 'Texte du bouton. Ex. « Prendre rendez-vous ».' },
        },
        {
          name: 'url',
          type: 'text',
          required: true,
          label: 'Destination',
          admin: {
            description:
              'Soit un chemin interne au site (ex. /demarches), soit une URL complète externe (https://…).',
          },
          validate: validateLinkHref,
        },
      ],
    },
    {
      name: 'socialLinks',
      type: 'array',
      label: 'Réseaux sociaux et liens externes',
      labels: { singular: 'Réseau', plural: 'Réseaux' },
      admin: {
        description:
          'Comptes officiels de la commune (Facebook, Instagram, etc.). Affichés dans le pied de page.',
      },
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
          label: 'Libellé',
          admin: { description: 'Nom du réseau. Ex. « Facebook », « Instagram ».' },
        },
        {
          name: 'url',
          type: 'text',
          required: true,
          label: 'URL',
          admin: { description: 'URL complète du compte, ex. https://www.facebook.com/mairielesclefs.' },
          validate: validateHttpUrl,
        },
      ],
    },
  ],
}
