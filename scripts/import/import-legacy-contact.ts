/**
 * Récupère adresse / téléphone / horaires depuis /page/horaires-contact du site legacy
 * et met à jour le global `site-settings` — UNIQUEMENT si le champ cible est vide ou
 * correspond aux valeurs génériques laissées par le seed.
 *
 * Non destructif. Génère `docs/legacy-recovery-report.contact.json`.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { lexicalParagraph } from '../../src/lib/lexical/minimal'
import { getScriptPayload } from '../lib/payloadScript'

const LEGACY_URL = 'https://www.mairiedesclefs.fr/page/horaires-contact'

/** Valeurs posées par le seed → considérées comme "vides" pour l'overwrite. */
const SEED_STUBS = new Set([
  'À compléter',
  'contact@mairie.example',
  'Mairie — 74230 Les Clefs',
])

type Extracted = {
  phone?: string
  email?: string
  address?: string
  openingHoursText?: string
}

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h\d)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&eacute;/g, 'é')
    .replace(/&egrave;/g, 'è')
    .replace(/&ecirc;/g, 'ê')
    .replace(/&agrave;/g, 'à')
    .replace(/&acirc;/g, 'â')
    .replace(/&ocirc;/g, 'ô')
    .replace(/&ccedil;/g, 'ç')
    .replace(/&rsquo;/g, '’')
    .replace(/&times;/g, '×')
    .replace(/\r/g, '')
}

function compact(s: string): string {
  return s.replace(/[ \t]+/g, ' ').replace(/\n+/g, '\n').trim()
}

/** Extrait un numéro de téléphone français (standard ou +33). */
function extractPhone(text: string): string | undefined {
  const m = text.match(/\+33\s*\(0\)\s*\d[\d\s]{7,}|0\d[\d\s.\-]{8,}/)
  return m ? m[0].replace(/\s+/g, ' ').trim() : undefined
}

/** Extrait une adresse contenant un code postal 742xx (Haute-Savoie). */
function extractAddress(text: string): string | undefined {
  const m = text.match(/\d{1,4}\s+[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ' \-]+\s*\n?\s*742\d{2}\s+[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ' \-]+/)
  if (m) return compact(m[0])
  // Fallback : on prend la ligne avec le code postal + une ligne avant.
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  const idx = lines.findIndex((l) => /742\d{2}/.test(l))
  if (idx >= 0) {
    const before = lines[idx - 1] ?? ''
    return compact(`${before}\n${lines[idx]}`)
  }
  return undefined
}

/**
 * Capture le bloc horaires en partant de "Le secrétariat est ouvert" (ancre fiable)
 * et en s'arrêtant à la phrase "Fermé le ... week-end". Robuste aux variations.
 */
function extractOpeningHours(text: string): string | undefined {
  const start = text.search(/Le secrétariat est ouvert/i)
  if (start === -1) return undefined
  const chunk = text.slice(start, start + 600)
  // On coupe à la fin de la phrase "Fermé le ... week-end." (plus ou moins).
  const end = chunk.search(/(week-end\.|samedi|Rechercher sur le site|Contactez nous)/i)
  const raw = (end === -1 ? chunk : chunk.slice(0, end + 'week-end.'.length)).trim()
  // Scinde en lignes : devant "le <jour>", et après la ponctuation finale.
  const lines = raw
    .split(/\s+(?=le\s+(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\b)|\s+(?=Fermé\b)/i)
    .map((l) => l.trim())
    .filter(Boolean)
  return lines.join('\n')
}

/** Extracteur principal HTML → champs. */
export function extractContactFromHtml(html: string): Extracted {
  const clean = compact(stripHtml(html))
  return {
    phone: extractPhone(clean),
    address: extractAddress(clean),
    openingHoursText: extractOpeningHours(clean),
  }
}

/** Construit un richText Lexical lisible depuis le texte d'horaires multi-lignes. */
function openingHoursToRichText(text: string) {
  // Simple : un paragraphe par ligne non vide.
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean)
  const root = {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: lines.map((line) => ({
      type: 'paragraph',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: [
        {
          type: 'text',
          detail: 0,
          format: 0,
          mode: 'normal',
          style: '',
          text: line,
          version: 1,
        },
      ],
    })),
  }
  return { root } as ReturnType<typeof lexicalParagraph>
}

/** true si la valeur actuelle est considérée comme non éditée. */
function isEmptyOrStub(value: unknown): boolean {
  if (value == null) return true
  if (typeof value === 'string') {
    const t = value.trim()
    if (!t) return true
    if (SEED_STUBS.has(t)) return true
  }
  return false
}

async function main() {
  const payload = await getScriptPayload()

  const res = await fetch(LEGACY_URL)
  if (!res.ok) {
    console.error(`[import-legacy-contact] ${LEGACY_URL} → HTTP ${res.status}`)
    process.exit(1)
  }
  const html = await res.text()
  const data = extractContactFromHtml(html)
  console.log('[import-legacy-contact] Extrait :', data)

  const current = await payload.findGlobal({ slug: 'site-settings' })
  const updates: Record<string, unknown> = {}
  const actions: Record<string, 'updated' | 'kept' | 'not-found'> = {}

  if (data.address) {
    if (isEmptyOrStub(current.address)) {
      updates.address = data.address
      actions.address = 'updated'
    } else actions.address = 'kept'
  } else actions.address = 'not-found'

  if (data.phone) {
    if (isEmptyOrStub(current.phone)) {
      updates.phone = data.phone
      actions.phone = 'updated'
    } else actions.phone = 'kept'
  } else actions.phone = 'not-found'

  if (data.openingHoursText) {
    const currentStr =
      current.openingHours && typeof current.openingHours === 'object'
        ? JSON.stringify(current.openingHours)
        : ''
    const isEmpty = currentStr.length < 50
    // Détecte une extraction précédente polluée par le menu de navigation.
    const isPolluted = /Urbanisme|Arrêtés|Démarches|Associations|Enfance/i.test(
      currentStr,
    )
    if (isEmpty || isPolluted) {
      updates.openingHours = openingHoursToRichText(data.openingHoursText)
      actions.openingHours = isPolluted ? 'updated' : 'updated'
    } else {
      actions.openingHours = 'kept'
    }
  } else actions.openingHours = 'not-found'

  // Email non disponible dans la page legacy. Pas d'action.
  actions.email = 'not-found'

  if (Object.keys(updates).length > 0) {
    await payload.updateGlobal({
      slug: 'site-settings',
      data: updates,
      overrideAccess: true,
    })
    console.log(`[import-legacy-contact] site-settings mis à jour : ${Object.keys(updates).join(', ')}`)
  } else {
    console.log('[import-legacy-contact] Aucun champ à mettre à jour (tout préservé).')
  }

  const report = {
    source: LEGACY_URL,
    at: new Date().toISOString(),
    extracted: data,
    actions,
    updatedFields: Object.keys(updates),
  }
  const out = path.join('docs', 'legacy-recovery-report.contact.json')
  await mkdir(path.dirname(out), { recursive: true })
  await writeFile(out, JSON.stringify(report, null, 2), 'utf8')
  console.log(`[import-legacy-contact] Rapport → ${out}`)

  process.exit(0)
}

main().catch((e) => {
  console.error('[import-legacy-contact] ERREUR :', e)
  process.exit(1)
})
