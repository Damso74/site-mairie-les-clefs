import type { CollectionConfig, Field } from 'payload'

import { lexicalParagraphs } from '@/lib/lexical/minimal'

import { attachmentsField } from '../fields/attachments'
import { ADMIN_GROUP } from '../lib/adminGroups'
import { publicUrl } from '../lib/publicUrl'
import { slugify } from '../lib/slug'

/**
 * Modèles proposés au créateur d'événement. Chaque modèle pré-remplit la
 * description avec une trame courte, à ajuster ensuite. On ne remplace jamais
 * une description déjà saisie : le template n'agit que si le champ est vide.
 */
const EVENT_TEMPLATES = {
  fete_village: {
    label: 'Fête de village',
    description: (title: string) => [
      `${title} — programme prévu :`,
      '• Matin : à compléter (ex. marché, animations enfants).',
      '• Après-midi : à compléter (ex. démonstrations, concerts).',
      '• Soir : à compléter (ex. repas, feu d’artifice).',
      'Entrée libre. Pour toute information, contacter la mairie.',
    ],
  },
  conseil_municipal: {
    label: 'Conseil municipal',
    description: () => [
      'Ordre du jour prévisionnel :',
      '• Approbation du procès-verbal de la séance précédente.',
      '• Points à l’ordre du jour : à compléter.',
      '• Questions diverses.',
      'Séance publique, ouverte à tous les administrés.',
    ],
  },
  assemblee_association: {
    label: 'Rencontre / assemblée d’association',
    description: (title: string) => [
      `${title} — organisé par l’association.`,
      'Détails à compléter (programme, inscriptions, contact).',
    ],
  },
  autre: {
    label: 'Autre',
    description: () => ['Détails de l’événement à compléter.'],
  },
} as const

type EventTemplateKey = keyof typeof EVENT_TEMPLATES

const TEMPLATE_OPTIONS = (Object.entries(EVENT_TEMPLATES) as [EventTemplateKey, (typeof EVENT_TEMPLATES)[EventTemplateKey]][]).map(
  ([value, { label }]) => ({ label, value }),
)

/** Détecte un contenu Lexical réellement vide (pas de texte saisi). */
function isLexicalEmpty(value: unknown): boolean {
  if (!value || typeof value !== 'object') return true
  const root = (value as { root?: { children?: Array<{ children?: Array<{ text?: string }> }> } }).root
  if (!root?.children?.length) return true
  return root.children.every((block) =>
    !block.children?.length || block.children.every((leaf) => !leaf.text || !leaf.text.trim()),
  )
}

const contentTab: Field = {
  type: 'tabs',
  tabs: [
    {
      label: 'Contenu',
      description:
        'Tout ce qui sera visible sur la page publique de l’événement. Les champs marqués d’une étoile sont obligatoires.',
      fields: [
        {
          name: 'title',
          type: 'text',
          required: true,
          label: 'Titre',
          admin: {
            description: 'Titre affiché sur la page (ex. « Fête du village 2026 »).',
          },
        },
        {
          name: 'template',
          type: 'select',
          label: 'Modèle (facultatif)',
          options: TEMPLATE_OPTIONS,
          virtual: true,
          admin: {
            description:
              'Choisir un modèle pré-remplit la description avec une trame à compléter (seulement si la description est vide).',
          },
        },
        {
          name: 'start',
          type: 'date',
          required: true,
          label: 'Date et heure de début',
          admin: {
            date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' },
            description: 'Début de l’événement (date et heure).',
          },
        },
        {
          name: 'end',
          type: 'date',
          label: 'Date et heure de fin (facultatif)',
          admin: {
            date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' },
            description: 'Laisser vide si l’événement ne dure qu’un moment.',
          },
          validate: (value: unknown, { siblingData }: { siblingData?: { start?: string | Date | null } }) => {
            if (!value) return true
            const start = siblingData?.start
            if (!start) return true
            const startMs = new Date(start).getTime()
            const endMs = new Date(value as string).getTime()
            if (Number.isNaN(startMs) || Number.isNaN(endMs)) return true
            if (endMs < startMs) {
              return 'La date de fin doit être postérieure à la date de début.'
            }
            return true
          },
        },
        {
          name: 'location',
          type: 'text',
          label: 'Lieu',
          admin: {
            description: 'Ex. « Salle des fêtes », « Mairie », « Place du village ».',
          },
        },
        {
          name: 'content',
          type: 'richText',
          label: 'Description',
          admin: {
            description:
              'Texte de présentation affiché sur la page publique. Si vous choisissez un modèle ci-dessus et que ce champ est vide, il sera pré-rempli avec une trame.',
          },
        },
        ...attachmentsField('Pièces jointes'),
      ],
    },
    {
      label: 'Avancé',
      description:
        'Réglages techniques. Généralement, rien à toucher — le slug est généré automatiquement à partir du titre.',
      fields: [
        {
          name: 'slug',
          type: 'text',
          required: true,
          unique: true,
          label: 'Identifiant URL (slug)',
          admin: {
            description:
              'Partie visible dans l’URL de la page (ex. /agenda/fete-du-village-2026). Généré automatiquement depuis le titre si laissé vide.',
          },
        },
      ],
    },
  ],
}

export const Events: CollectionConfig = {
  slug: 'events',
  labels: { singular: 'Événement', plural: 'Agenda' },
  admin: {
    group: ADMIN_GROUP.content,
    useAsTitle: 'title',
    defaultColumns: ['title', 'start', 'location', 'updatedAt'],
    description:
      'Événements à venir ou passés affichés dans l’agenda du site (conseils municipaux, fêtes, assemblées…).',
    preview: (doc) => publicUrl.event(doc as { slug?: string | null }),
    livePreview: {
      url: ({ data }) => publicUrl.event(data as { slug?: string | null }) ?? '/agenda',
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
    beforeValidate: [
      ({ data, operation }) => {
        if (!data) return data
        // Slug auto-généré depuis le titre si vide (création ou mise à jour).
        if ((!data.slug || String(data.slug).trim() === '') && data.title) {
          data.slug = slugify(String(data.title))
        }
        // Application du template : uniquement à la création, et seulement si la
        // description est vide, pour ne jamais écraser un contenu saisi.
        if (operation === 'create' && data.template && isLexicalEmpty(data.content)) {
          const tpl = EVENT_TEMPLATES[data.template as EventTemplateKey]
          if (tpl) {
            data.content = lexicalParagraphs(tpl.description(String(data.title ?? '')))
          }
        }
        return data
      },
    ],
  },
  fields: [
    contentTab,
    // Champs techniques conservés en base, masqués de l'interface :
    // - `sourceKind` et `legacyUrl` sont alimentés par les scripts d'import et
    //   exploités côté front (badge « Source d'origine »). On ne les supprime
    //   pas, on les retire juste des formulaires pour ne pas encombrer l'UI.
    {
      name: 'sourceKind',
      type: 'select',
      defaultValue: 'editorial',
      options: [
        { label: 'Éditorial', value: 'editorial' },
        { label: 'Hub agenda legacy', value: 'legacy_hub' },
        { label: 'Import / autre', value: 'import' },
      ],
      admin: { hidden: true },
    },
    {
      name: 'legacyUrl',
      type: 'text',
      admin: { hidden: true },
    },
  ],
}
