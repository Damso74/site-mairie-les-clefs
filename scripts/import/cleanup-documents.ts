/**
 * Nettoyage en profondeur de la collection `documents`.
 *
 * 1. Supprime les entrées "hub" sans fichier (pages HTML converties par erreur en docs).
 * 2. Renomme les titres (CU07407924X0020.pdf → "Certificat d'urbanisme n° CU‑X0020 (2024)").
 * 3. Met `source_year` et `published_at` cohérents depuis le chemin legacy ou le nom de fichier.
 *
 * Non destructif :
 *   - Ne renomme que si le titre actuel est le nom de fichier brut (regex).
 *   - N'écrase jamais un title saisi manuellement.
 *   - Skippe les entrées dont on ne sait pas produire un meilleur titre.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { getScriptPayload } from '../lib/payloadScript'

type Report = {
  deleted: Array<{ id: number; slug: string; title: string }>
  renamed: Array<{ id: number; from: string; to: string; year: number | null }>
  dateFixed: number
  skipped: Array<{ id: number; slug: string; reason: string }>
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers de renommage
// ─────────────────────────────────────────────────────────────────────────────

const URBA_TYPES: Record<string, string> = {
  CU: 'Certificat d’urbanisme',
  DP: 'Déclaration préalable',
  PC: 'Permis de construire',
  PA: 'Permis d’aménager',
  PD: 'Permis de démolir',
  AT: 'Autorisation de travaux',
}

const ACTIONS: Record<string, string> = {
  ARRETE: 'Arrêté',
  Arrete: 'Arrêté',
  ARRETE_DEFAVORABLE: 'Arrêté défavorable',
  ARRETE_DOPPOSITION: 'Arrêté d’opposition',
  REFUS: 'Refus',
  RETRAIT: 'Retrait',
  MODIF: 'Modification',
  ANNULATION: 'Annulation',
}

/** Code urbanisme (CU, DP, PC, PA, PD, AT) + code INSEE 074079 + année (2 chiffres) + X? + numéro. */
const URBA_CODE_RE = /(CU|DP|PC|PA|PD|AT)[\s_-]*0?7407\s?9?(\d{2})X?(\d{3,5})/i

/** Normalisation de base (décode %20 → espace, nettoie les tirets finaux). */
function cleanBase(s: string): string {
  return s
    .replace(/%20/gi, ' ')
    .replace(/\s+/g, ' ')
    .replace(/[-_]+$/g, '')
    .trim()
}

function toPrettyName(raw: string): string {
  return raw
    .replace(/[_]+/g, ' ')
    .replace(/\s+-\s+/g, ' — ')
    .replace(/\s+/g, ' ')
    .replace(/\b([MMME]{1,3})\s/g, (_, p) => p + ' ')
    .trim()
}

/** Extrait le nom "humanisé" d'un nom de fichier. Retourne null si aucun match. */
function prettifyFilename(filename: string): { title: string; year: number | null } | null {
  const base = cleanBase(filename.replace(/\.pdf$/i, ''))

  // Arrêté du maire : 2025-027, 2026-012, 2026-002-AM, 2025-031-annexe
  const arrete = base.match(/^(\d{4})[-_](\d{2,4})(?:[-_](.*))?$/)
  if (arrete) {
    const year = Number(arrete[1])
    const num = arrete[2].padStart(3, '0')
    const suffixRaw = arrete[3]?.trim()
    const suffixMap: Record<string, string> = {
      AM: 'arrêté',
      AV: 'avis',
      AMU: 'arrêté',
      annexe: '— annexe',
    }
    const suffix = suffixRaw ? (suffixMap[suffixRaw] ?? suffixRaw) : null
    const title = suffix && suffix.startsWith('—')
      ? `Arrêté n° ${year}-${num} ${suffix}`
      : `Arrêté n° ${year}-${num}`
    return { title, year }
  }

  // Convocation : 20260423-convocation
  const convoc = base.match(/^(\d{4})(\d{2})(\d{2})[-_]?convocation/i)
  if (convoc) {
    return {
      title: `Convocation du ${convoc[3]}/${convoc[2]}/${convoc[1]}`,
      year: Number(convoc[1]),
    }
  }

  // Alignement : alignement-2026-001 / annexe-alignement-2026-001
  const align = base.match(/^(annexe[-_])?alignement[-_](\d{4})[-_](\d{2,4})/i)
  if (align) {
    const annexe = !!align[1]
    const year = Number(align[2])
    const num = align[3].padStart(3, '0')
    return {
      title: `${annexe ? 'Annexe — ' : ''}Arrêté d’alignement n° ${year}-${num}`,
      year,
    }
  }

  // Foyer jeunes / brochures simples : préfixe descriptif + tiret(s)
  const foyer = base.match(/^foyer[-_]ados[-_]?(.*)$/i)
  if (foyer) {
    const suffix = foyer[1] ? toPrettyName(foyer[1]) : null
    return {
      title: `Foyer ados — ${suffix ?? 'programme'}`,
      year: null,
    }
  }
  if (/^inscription[-_]foyer[-_]ados/i.test(base)) {
    return { title: 'Foyer ados — fiche d’inscription', year: null }
  }

  // Préfixe d'action éventuel (ARRETE, REFUS, RETRAIT, ANNULATION, MODIF, …).
  let action: string | null = null
  let rest = base
  const actionMatch = rest.match(
    /^(ARRETE_DEFAVORABLE|ARRETE_DOPPOSITION|ARRETE|Arrete|REFUS|RETRAIT|MODIF|ANNULATION)[_\s-]/i,
  )
  if (actionMatch) {
    const key = actionMatch[1].toUpperCase()
    action = ACTIONS[key] ?? ACTIONS[actionMatch[1]] ?? actionMatch[1]
    rest = rest.slice(actionMatch[0].length)
  }

  // Urbanisme : CODE + dossier + [pétitionnaire]
  const urba = rest.match(URBA_CODE_RE)
  if (urba) {
    const typeCode = urba[1].toUpperCase()
    const typeLabel = URBA_TYPES[typeCode] ?? typeCode
    const yearShort = Number(urba[2])
    const year = yearShort + (yearShort < 50 ? 2000 : 1900)
    const dossierNum = urba[3]
    const after = rest.slice(rest.indexOf(urba[0]) + urba[0].length).replace(/^[_\s-]+/, '').trim()
    const petitioner = after ? toPrettyName(after) : ''
    const parts: string[] = []
    if (action) parts.push(action)
    parts.push(`${typeLabel} n° ${typeCode}-${dossierNum} (${year})`)
    if (petitioner) parts.push(`— ${petitioner}`)
    return { title: parts.join(' '), year }
  }

  return null
}

/** Extrait l'année depuis une URL legacy (`/2024/cu/…` par ex). */
function yearFromUrl(url: string | null | undefined): number | null {
  if (!url) return null
  const m = url.match(/\/(20\d{2})\//)
  return m ? Number(m[1]) : null
}

/** ISO "YYYY-01-01" depuis une année (début d'année, par défaut). */
function isoFromYear(year: number): string {
  return `${year}-01-01T12:00:00.000Z`
}

/** Le title actuel ressemble-t-il à un nom de fichier brut ? */
function isRawFilename(title: string): boolean {
  return /\.pdf$/i.test(title.trim())
}

// ─────────────────────────────────────────────────────────────────────────────
// Exécution
// ─────────────────────────────────────────────────────────────────────────────

async function main() {
  const payload = await getScriptPayload()
  const all = await payload.find({
    collection: 'documents',
    limit: 5000,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })

  const report: Report = { deleted: [], renamed: [], dateFixed: 0, skipped: [] }

  // ─── 1. Suppression des hubs sans fichier
  for (const doc of all.docs) {
    if (doc.file != null) continue
    await payload.delete({
      collection: 'documents',
      id: doc.id,
      overrideAccess: true,
    })
    report.deleted.push({ id: doc.id, slug: doc.slug, title: doc.title })
    console.log(`  × supprimé #${doc.id}  ${doc.slug}`)
  }

  // ─── 2 + 3. Renommage + date correcte pour tous les autres
  const remaining = await payload.find({
    collection: 'documents',
    limit: 5000,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })

  for (const doc of remaining.docs) {
    const updates: Record<string, unknown> = {}

    if (isRawFilename(doc.title)) {
      const pretty = prettifyFilename(doc.title)
      if (pretty) {
        updates.title = pretty.title
        if (pretty.year) {
          updates.sourceYear = pretty.year
          updates.publishedAt = isoFromYear(pretty.year)
        }
      } else {
        report.skipped.push({ id: doc.id, slug: doc.slug, reason: 'pattern inconnu' })
      }
    }

    // Si pas de sourceYear déductible du nom mais depuis l'URL → on corrige quand même la date.
    if (!updates.sourceYear) {
      const yearUrl = yearFromUrl(doc.legacyUrl)
      if (yearUrl && doc.sourceYear !== yearUrl) {
        updates.sourceYear = yearUrl
        updates.publishedAt = isoFromYear(yearUrl)
      }
    }

    if (Object.keys(updates).length > 0) {
      updates._status = 'published'
      await payload.update({
        collection: 'documents',
        id: doc.id,
        data: updates,
        overrideAccess: true,
      })
      if (updates.title) {
        report.renamed.push({
          id: doc.id,
          from: doc.title,
          to: String(updates.title),
          year: (updates.sourceYear as number) ?? null,
        })
      } else {
        report.dateFixed++
      }
    }
  }

  console.log(`\n── Synthèse ──`)
  console.log(`  × ${report.deleted.length} docs supprimés (hubs)`)
  console.log(`  ✓ ${report.renamed.length} titres réécrits`)
  console.log(`  ✓ ${report.dateFixed} dates corrigées (sans renommage)`)
  console.log(`  — ${report.skipped.length} titres inchangés (pattern inconnu)`)

  const out = path.join('docs', 'legacy-recovery-report.cleanup.json')
  await mkdir(path.dirname(out), { recursive: true })
  await writeFile(out, JSON.stringify({ at: new Date().toISOString(), ...report }, null, 2), 'utf8')
  console.log(`\nRapport → ${out}`)
  process.exit(0)
}

main().catch((e) => {
  console.error('[cleanup-documents] ERREUR :', e)
  process.exit(1)
})
