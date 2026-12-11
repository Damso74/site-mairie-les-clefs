/**
 * Enrichit en masse les contenus Payload en téléchargeant leur page HTML legacy.
 *
 * Couvre :
 *   - `pages`         (URL : /page/<slug>)       → champs title, summary, content
 *   - `procedures`    (URL : /demarche/<slug>)   → title, summary, content, contactHint, décoche migrationStub si OK
 *   - `commissions`   (URL : /commission/<slug>) → title, summary, description
 *   - `associations`  (URL : /association/<slug>)→ title, description
 *
 * NON DESTRUCTIF :
 *   - titre réécrit seulement si pollué par le préfixe legacy
 *   - contenu réécrit seulement s'il est stub / absent
 *   - si l'import échoue (404, parsing vide), on n'écrit rien
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { htmlToLexical } from '../lib/htmlToLexical'
import { decodeHtmlEntities, parseLegacyPageHtml } from '../lib/htmlPage'
import { getScriptPayload } from '../lib/payloadScript'

type CollectionTarget = 'pages' | 'procedures' | 'commissions' | 'associations'

type Report = {
  collection: CollectionTarget
  slug: string
  url: string
  actions: Record<string, 'updated' | 'kept' | 'failed' | 'not-found'>
  detail?: string
}

const URL_PREFIX: Record<CollectionTarget, string> = {
  pages: 'https://www.mairiedesclefs.fr/page/',
  procedures: 'https://www.mairiedesclefs.fr/demarche/',
  commissions: 'https://www.mairiedesclefs.fr/commission/',
  associations: 'https://www.mairiedesclefs.fr/association/',
}

function isPolluted(t: string | null | undefined): boolean {
  if (!t) return true
  return /Commune des Aravis|Mairie des Clefs|\bNouvelle\s*-|\bDémarche\s*-|\bCommission\s*-|\bAssociation\s*-/i.test(
    t,
  )
}

function isStubText(s: string | null | undefined): boolean {
  if (!s) return true
  const t = s.trim()
  return /^Stub phase|^Commission import|^Association import/i.test(t)
}

function isStubRich(v: unknown): boolean {
  if (!v || typeof v !== 'object') return true
  const raw = JSON.stringify(v)
  if (raw.length < 250) return true
  return /import[ée]e?\s+depuis|Contenu à reprendre depuis|Contenu démarche à migrer|Hub documentaire|Stub phase|Commission\s+import|Association\s+import/i.test(
    raw,
  )
}

/** Plain text depuis un aside (téléphone, adresse, liens) → on met dans contactHint pour les démarches. */
function asideToPlainText(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<li[^>]*>/gi, '• ')
      .replace(/<\/li>/gi, '\n')
      .replace(/<\/p>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{2,}/g, '\n')
      .trim(),
  )
}

async function enrichOne(
  payload: Awaited<ReturnType<typeof getScriptPayload>>,
  target: CollectionTarget,
  row: {
    id: number
    slug: string
    title?: string | null
    summary?: string | null
    contactHint?: string | null
    content?: unknown
    description?: unknown
    migrationStub?: boolean | null
  },
): Promise<Report> {
  const url = `${URL_PREFIX[target]}${row.slug}`
  const actions: Report['actions'] = {}

  let html: string
  try {
    const res = await fetch(url)
    if (!res.ok) {
      return {
        collection: target,
        slug: row.slug,
        url,
        actions: { fetch: 'failed' },
        detail: `HTTP ${res.status}`,
      }
    }
    html = await res.text()
  } catch (e) {
    return {
      collection: target,
      slug: row.slug,
      url,
      actions: { fetch: 'failed' },
      detail: String(e),
    }
  }

  const parsed = parseLegacyPageHtml(html)
  const updates: Record<string, unknown> = {}

  // --- Titre (toutes collections)
  if (parsed.title) {
    if (isPolluted(row.title)) {
      updates.title = parsed.title
      actions.title = 'updated'
    } else actions.title = 'kept'
  } else actions.title = 'not-found'

  // --- Summary (pages, procedures, commissions)
  if (target !== 'associations' && parsed.summary) {
    if (isStubText(row.summary)) {
      updates.summary = parsed.summary
      actions.summary = 'updated'
    } else actions.summary = 'kept'
  }

  // --- Body → content (pages, procedures) / description (commissions, associations)
  if (parsed.bodyHtml) {
    const targetField =
      target === 'pages' || target === 'procedures' ? 'content' : 'description'
    const currentRich = target === 'pages' || target === 'procedures' ? row.content : row.description
    if (isStubRich(currentRich)) {
      try {
        updates[targetField] = htmlToLexical(parsed.bodyHtml)
        actions[targetField] = 'updated'
      } catch (e) {
        actions[targetField] = 'failed'
        return {
          collection: target,
          slug: row.slug,
          url,
          actions,
          detail: `lexical conv failed: ${String(e).slice(0, 200)}`,
        }
      }
    } else actions[targetField] = 'kept'
  } else {
    const targetField =
      target === 'pages' || target === 'procedures' ? 'content' : 'description'
    actions[targetField] = 'not-found'
  }

  // --- Contact hint (procedures uniquement) depuis l'aside
  if (target === 'procedures' && parsed.asideHtml) {
    if (!row.contactHint || !row.contactHint.trim()) {
      const plain = asideToPlainText(parsed.asideHtml)
      if (plain.length > 5) {
        updates.contactHint = plain.slice(0, 1000)
        actions.contactHint = 'updated'
      }
    } else actions.contactHint = 'kept'
  }

  // --- migrationStub : décoche si le content est maintenant réel (updated ou déjà kept non-stub)
  if (target === 'procedures' && row.migrationStub) {
    const contentOk =
      actions.content === 'updated' ||
      (actions.content === 'kept' && !isStubRich(row.content))
    const summaryOk =
      actions.summary === 'updated' ||
      (actions.summary === 'kept' && !isStubText(row.summary))
    // On décoche si au moins le content est OK (le summary peut rester lapidaire).
    if (contentOk && summaryOk) {
      updates.migrationStub = false
      actions.migrationStub = 'updated'
    }
  }

  if (Object.keys(updates).length > 0) {
    // Force _status=published pour pages / procedures qui utilisent des versions
    // (sinon Payload rebascule en draft à chaque update).
    if (target === 'pages' || target === 'procedures') {
      updates._status = 'published'
    }
    try {
      await payload.update({
        collection: target,
        id: row.id,
        data: updates as never,
        overrideAccess: true,
      })
    } catch (e) {
      const err = e as { data?: { errors?: unknown[] } }
      const msg = err?.data?.errors
        ? JSON.stringify(err.data.errors).slice(0, 300)
        : String(e).slice(0, 300)
      return {
        collection: target,
        slug: row.slug,
        url,
        actions: { ...actions, update: 'failed' },
        detail: msg,
      }
    }
  }

  return { collection: target, slug: row.slug, url, actions }
}

async function processCollection(
  payload: Awaited<ReturnType<typeof getScriptPayload>>,
  target: CollectionTarget,
): Promise<Report[]> {
  const res = await payload.find({
    collection: target,
    limit: 500,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })
  console.log(`\n── ${target} : ${res.docs.length} entrée(s) ──`)
  const reports: Report[] = []
  for (const doc of res.docs) {
    const d = doc as {
      id: number
      slug: string
      title?: string | null
      name?: string | null
      summary?: string | null
      contactHint?: string | null
      content?: unknown
      description?: unknown
      migrationStub?: boolean | null
    }
    const r = await enrichOne(payload, target, {
      id: d.id,
      slug: d.slug,
      title: d.title ?? d.name ?? null,
      summary: d.summary ?? null,
      contactHint: d.contactHint ?? null,
      content: d.content,
      description: d.description,
      migrationStub: d.migrationStub ?? null,
    })
    reports.push(r)
    const mark =
      Object.values(r.actions).some((v) => v === 'updated')
        ? '✓'
        : r.actions.fetch === 'failed'
          ? '×'
          : '—'
    console.log(`  ${mark} ${r.slug}  ${r.detail ? '(' + r.detail.slice(0, 80) + ')' : ''}`)
  }
  return reports
}

async function main() {
  const payload = await getScriptPayload()
  const all: Report[] = []
  for (const target of ['pages', 'procedures', 'commissions', 'associations'] as const) {
    const r = await processCollection(payload, target)
    all.push(...r)
  }

  // Synthèse
  const byCollection: Record<string, { total: number; updated: number; failed: number }> = {}
  for (const r of all) {
    const c = r.collection
    byCollection[c] ??= { total: 0, updated: 0, failed: 0 }
    byCollection[c].total++
    if (Object.values(r.actions).some((v) => v === 'updated')) byCollection[c].updated++
    if (Object.values(r.actions).some((v) => v === 'failed')) byCollection[c].failed++
  }
  console.log('\n=== Synthèse ===')
  for (const [c, s] of Object.entries(byCollection)) {
    console.log(`  ${c.padEnd(14)} ${s.updated}/${s.total} enrichies (${s.failed} échecs)`)
  }

  const out = path.join('docs', 'legacy-recovery-report.content.json')
  await mkdir(path.dirname(out), { recursive: true })
  await writeFile(out, JSON.stringify({ at: new Date().toISOString(), byCollection, reports: all }, null, 2), 'utf8')
  console.log(`\nRapport → ${out}`)
  process.exit(0)
}

main().catch((e) => {
  console.error('[enrich-content] ERREUR :', e)
  process.exit(1)
})
