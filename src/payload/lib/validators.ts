/**
 * Validateurs réutilisables pour les champs Payload.
 *
 * Tous retournent `true` quand la valeur est acceptable, sinon un message
 * d'erreur affiché sous le champ. Les messages sont volontairement explicites
 * et orientés novice : ils indiquent quoi corriger, pas ce qui est invalide.
 */

/** URL publique http/https bien formée. Autorise la valeur vide (sauf si requis). */
export function validateHttpUrl(value: unknown): true | string {
  if (value == null || value === '') return true
  if (typeof value !== 'string') return 'Format d’URL invalide.'
  try {
    const parsed = new URL(value)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return 'L’URL doit commencer par https:// (ou http://).'
    }
    return true
  } catch {
    return 'L’URL doit être complète, ex. https://www.exemple.fr.'
  }
}

/** Chemin interne simple : "/agenda", "/demarches/mariage". */
export function validateInternalPath(value: unknown): true | string {
  if (value == null || value === '') return true
  if (typeof value !== 'string') return 'Format de chemin invalide.'
  if (!value.startsWith('/')) return 'Le chemin interne doit commencer par « / » (ex. /agenda).'
  if (/\s/.test(value)) return 'Le chemin ne doit pas contenir d’espace.'
  return true
}

/**
 * Accepte soit un chemin interne au site (commence par « / »), soit une URL
 * externe complète (http:// ou https://). Utile pour les champs « destination
 * libre » comme les liens du pied de page ou les raccourcis d'accueil.
 */
export function validateLinkHref(value: unknown): true | string {
  if (value == null || value === '') return true
  if (typeof value !== 'string') return 'Format invalide.'
  const trimmed = value.trim()
  if (trimmed.startsWith('/')) return validateInternalPath(trimmed)
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return validateHttpUrl(trimmed)
  return 'Indiquez un chemin interne (ex. /demarches) ou une URL complète (https://…).'
}

/**
 * Téléphone français accepté dans les formats courants :
 *  - « 04 50 02 95 01 »
 *  - « 04.50.02.95.01 »
 *  - « +33 4 50 02 95 01 »
 *  - « 0450029501 »
 */
export function validateFrenchPhone(value: unknown): true | string {
  if (value == null || value === '') return true
  if (typeof value !== 'string') return 'Numéro invalide.'
  const digits = value.replace(/[\s.\-()]/g, '')
  if (/^\+33[1-9]\d{8}$/.test(digits)) return true
  if (/^0[1-9]\d{8}$/.test(digits)) return true
  return 'Numéro invalide. Formats acceptés : 04 50 02 95 01, 04.50.02.95.01, +33 4 50 02 95 01.'
}
