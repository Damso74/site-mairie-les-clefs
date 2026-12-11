import type { Field } from 'payload'

/**
 * Groupe de champs réutilisable pour publier une grille tarifaire.
 *
 * Usage (ex. dans une collection) :
 * ```ts
 *   fields: [
 *     ...pricingFields('Tarifs de location'),
 *   ]
 * ```
 *
 * Rendu côté front : composant `<PricingTable />`.
 */
export function pricingFields(label = 'Tarifs'): Field[] {
  return [
    {
      name: 'pricingTitle',
      type: 'text',
      label: `${label} — titre`,
      admin: { description: 'Ex. « Tarifs 2026 », « Location salle polyvalente »' },
    },
    {
      name: 'pricingReference',
      type: 'text',
      label: `${label} — référence`,
      admin: {
        description:
          'Source officielle (délibération, arrêté) affichée en bas du tableau. Ex. « Délibération du 15 décembre 2025 ».',
      },
    },
    {
      name: 'pricingNote',
      type: 'textarea',
      label: `${label} — note`,
      admin: {
        description:
          'Texte court affiché au-dessus du tableau (conditions, horaires, périmètre…).',
      },
    },
    {
      name: 'pricing',
      type: 'array',
      label,
      labels: { singular: 'Tarif', plural: 'Tarifs' },
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
          admin: { description: 'Libellé du tarif. Ex. « Personnes domiciliées dans la commune »' },
        },
        {
          name: 'amount',
          type: 'text',
          required: true,
          admin: {
            description:
              'Montant libre (ex. « 50,00 € », « 1,00 € », « Gratuit », « Sur devis »).',
          },
        },
        {
          name: 'unit',
          type: 'text',
          admin: { description: 'Unité optionnelle. Ex. « par jour », « par heure », « par an ».' },
        },
        {
          name: 'category',
          type: 'text',
          admin: {
            description:
              'Catégorie optionnelle pour regrouper les lignes (ex. « Particuliers », « Associations »).',
          },
        },
        {
          name: 'note',
          type: 'textarea',
          admin: { description: 'Note discrète affichée sous la ligne (condition particulière).' },
        },
      ],
    },
  ]
}
