import type { CollectionConfig } from 'payload'

import { pricingFields } from '../fields/pricing'
import { ADMIN_GROUP } from '../lib/adminGroups'
import { autoSlugHook, slugField } from '../lib/autoSlug'
import { publicUrl } from '../lib/publicUrl'

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Page', plural: 'Pages' },
  admin: {
    group: ADMIN_GROUP.pages,
    useAsTitle: 'title',
    defaultColumns: ['title', 'pageType', '_status', 'updatedAt'],
    description: 'Pages éditoriales (« Histoire », « Blason », « Emploi »…).',
    preview: (doc) => publicUrl.page(doc as { slug?: string | null; publicPath?: string | null }),
    livePreview: {
      url: ({ data }) =>
        publicUrl.page(data as { slug?: string | null; publicPath?: string | null }) ?? '/',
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
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
              label: 'Titre',
            },
            {
              name: 'summary',
              type: 'textarea',
              label: 'Résumé',
              admin: {
                description:
                  '1 à 2 phrases utilisées pour les listes et les partages sur les réseaux sociaux.',
              },
            },
            {
              name: 'heroImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Image d’en-tête (facultatif)',
              admin: {
                description:
                  'Photo affichée en haut de la page, sous le bandeau de titre. Format paysage recommandé.',
              },
            },
            {
              name: 'content',
              type: 'richText',
              label: 'Contenu',
            },
            {
              name: 'sections',
              type: 'array',
              label: 'Sections thématiques (facultatif)',
              labels: { singular: 'Section', plural: 'Sections' },
              admin: {
                description:
                  "Sections structurées rendues après le contenu : chaque section a un titre, un texte et ses propres photos affichées à côté. Idéal pour présenter plusieurs équipements sur une même page (tennis, pétanque, barbecue…). Laisser vide si la page n'utilise que le contenu libre.",
              },
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  required: true,
                  label: 'Titre de section',
                },
                {
                  name: 'anchor',
                  type: 'text',
                  label: 'Ancre URL (facultatif)',
                  admin: {
                    description:
                      "Identifiant pour un lien direct (ex. « tennis » → /loisirs#tennis). Lettres minuscules, chiffres et tirets uniquement. Laisser vide pour désactiver.",
                  },
                },
                {
                  name: 'body',
                  type: 'richText',
                  label: 'Contenu de la section',
                },
                {
                  name: 'images',
                  type: 'array',
                  label: 'Photos de la section',
                  labels: { singular: 'Photo', plural: 'Photos' },
                  admin: {
                    description:
                      "Photos affichées à côté du texte (2 à 4 recommandées). Au-delà, elles passent en grille sous le texte.",
                  },
                  fields: [
                    {
                      name: 'image',
                      type: 'upload',
                      relationTo: 'media',
                      required: true,
                      label: 'Photo',
                    },
                    {
                      name: 'caption',
                      type: 'text',
                      label: 'Légende (facultatif)',
                    },
                  ],
                },
                {
                  name: 'ctaLabel',
                  type: 'text',
                  label: 'Libellé du bouton (facultatif)',
                  admin: {
                    description:
                      "Ex. « Voir la fiche » ou « Ouvrir dans Google Maps ». Laisser vide si aucun bouton.",
                  },
                },
                {
                  name: 'ctaHref',
                  type: 'text',
                  label: 'Lien du bouton (facultatif)',
                  admin: {
                    description:
                      "URL interne (ex. /associations/tennis-club-des-clefs) ou externe (ex. Google Maps). Nécessaire pour afficher le bouton.",
                  },
                },
              ],
            },
            {
              name: 'gallery',
              type: 'array',
              label: 'Galerie (facultatif)',
              labels: { singular: 'Photo', plural: 'Photos' },
              admin: {
                description:
                  'Liste de photos affichée sous le contenu et après les sections. Idéal pour une page « En images » ou pour les photos non rattachées à une section spécifique. Laisser vide si la page n’a pas de galerie globale.',
              },
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  required: true,
                  label: 'Photo',
                },
                {
                  name: 'caption',
                  type: 'text',
                  label: 'Légende (facultatif)',
                },
              ],
            },
            ...pricingFields('Tarifs'),
          ],
        },
        {
          label: 'Avancé',
          description:
            'Réglages techniques. Le type et le chemin URL ne sont à modifier que par un administrateur.',
          fields: [
            slugField,
            {
              name: 'pageType',
              type: 'select',
              label: 'Type de page',
              required: true,
              defaultValue: 'institutional',
              options: [
                { label: 'Institutionnelle', value: 'institutional' },
                { label: 'Hub / liste legacy', value: 'listing_legacy' },
                { label: 'Contact (fusion settings)', value: 'contact' },
                { label: 'Utilitaire', value: 'utility' },
                { label: 'Autre', value: 'other' },
              ],
              admin: {
                description:
                  'Détermine la manière dont la page est traitée par le front. Ne pas changer sans vérifier le rendu.',
              },
            },
          ],
        },
      ],
    },
    { name: 'publicPath', type: 'text', admin: { hidden: true } },
    { name: 'legacyUrl', type: 'text', admin: { hidden: true } },
    { name: 'migrationNote', type: 'textarea', admin: { hidden: true } },
  ],
}
