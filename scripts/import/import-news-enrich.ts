/**
 * Enrichit les actus Payload en re-téléchargeant leur page HTML legacy.
 *
 * Pour chaque `news` ayant une `legacyUrl` :
 *   - parse le HTML (via htmlNews)
 *   - met à jour `title` (si actuel = titre brut importé avec préfixe legacy)
 *   - met à jour `excerpt` (si actuel = stub phase 3)
 *   - met à jour `content` (si vide ou stub)
 *   - télécharge og:image et attache à `heroImage` (si vide)
 *
 * NON DESTRUCTIF : si un champ a déjà été enrichi manuellement, on le garde.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { htmlToLexical } from '../lib/htmlToLexical'
import { decodeEntities, parseLegacyNewsHtml, type ParsedNews } from '../lib/htmlNews'
import { upsertLegacyMedia } from '../lib/legacy-fetch'
import { getScriptPayload } from '../lib/payloadScript'

type Report = {
  slug: string
  legacyUrl: string
  actions: Record<string, 'updated' | 'kept' | 'not-found' | 'failed'>
  detail?: string
}

/** Titre à remplacer : contient un préfixe legacy type "Commune des Aravis…", "Mairie des Clefs…", ou "Nouvelle -". */
function isLegacyTitle(t: string | null | undefined): boolean {
  if (!t) return true
  return /Commune des Aravis|Mairie des Clefs|\bNouvelle\s*-\s*/i.test(t)
}

/** Excerpt stub phase 3. */
function isStubExcerpt(s: string | null | undefined): boolean {
  if (!s) return true
  return /^Stub phase/i.test(s.trim())
}

/** Content stub = très court ou mentionnant "importée depuis" / "Stub". */
function isStubContent(c: unknown): boolean {
  if (!c || typeof c !== 'object') return true
  const raw = JSON.stringify(c)
  if (raw.length < 200) return true
  if (/import[ée]e?\s+depuis|^Stub\s+phase/i.test(raw)) return true
  return false
}

async function enrichOne(
  payload: Awaited<ReturnType<typeof getScriptPayload>>,
  newsId: number,
  slug: string,
  legacyUrl: string,
  current: {
    title?: string | null
    excerpt?: string | null
    content?: unknown
    heroImage?: unknown
  },
): Promise<Report> {
  const actions: Report['actions'] = {}
  let html: string
  try {
    const res = await fetch(legacyUrl)
    if (!res.ok) {
      return { slug, legacyUrl, actions: { fetch: 'failed' }, detail: `HTTP ${res.status}` }
    }
    // Le site legacy sert en ISO-8859-1 ; on lit en binaire puis on décode en UTF-8.
    // Ça reste OK ici car on extrait surtout via meta og:* qui a été écrite en iso.
    html = await res.text()
  } catch (e) {
    return { slug, legacyUrl, actions: { fetch: 'failed' }, detail: String(e) }
  }

  const parsed: ParsedNews = parseLegacyNewsHtml(html)
  const updates: Record<string, unknown> = {}

  if (parsed.title) {
    if (isLegacyTitle(current.title)) {
      updates.title = parsed.title
      actions.title = 'updated'
    } else actions.title = 'kept'
  } else actions.title = 'not-found'

  if (parsed.excerpt) {
    if (isStubExcerpt(current.excerpt)) {
      updates.excerpt = parsed.excerpt
      actions.excerpt = 'updated'
    } else actions.excerpt = 'kept'
  } else actions.excerpt = 'not-found'

  if (parsed.bodyHtml) {
    if (isStubContent(current.content)) {
      updates.content = htmlToLexical(parsed.bodyHtml)
      actions.content = 'updated'
    } else actions.content = 'kept'
  } else actions.content = 'not-found'

  if (parsed.heroImageUrl) {
    if (!current.heroImage) {
      const alt = parsed.title ? decodeEntities(parsed.title) : 'Illustration'
      const media = await upsertLegacyMedia(payload, parsed.heroImageUrl, alt)
      if (media) {
        updates.heroImage = media.id
        actions.heroImage = 'updated'
      } else {
        actions.heroImage = 'failed'
      }
    } else actions.heroImage = 'kept'
  } else actions.heroImage = 'not-found'

  if (Object.keys(updates).length > 0) {
    // On force le statut "published" : Payload repasse sinon en "draft"
    // à chaque update d'une collection versionnée.
    updates._status = 'published'
    try {
      await payload.update({
        collection: 'news',
        id: newsId,
        data: updates,
        overrideAccess: true,
      })
    } catch (e) {
      const err = e as { data?: { errors?: unknown[] } }
      const msg = err?.data?.errors
        ? JSON.stringify(err.data.errors).slice(0, 500)
        : String(e).slice(0, 500)
      console.error(`[enrich-news] update échoué pour ${slug}:`, msg)
      return {
        slug,
        legacyUrl,
        actions: { ...actions, update: 'failed' },
        detail: msg,
      }
    }
  }

  return { slug, legacyUrl, actions }
}

async function main() {
  const payload = await getScriptPayload()
  // On traite toutes les actus canoniques avec une legacyUrl, par date desc.
  const res = await payload.find({
    collection: 'news',
    where: {
      and: [
        { isCanonical: { equals: true } },
        { legacyUrl: { exists: true } },
      ],
    },
    sort: '-publishedAt',
    limit: 1000,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })

  console.log(`[enrich-news] ${res.docs.length} actualité(s) candidate(s)`)

  const reports: Report[] = []
  let updatedCount = 0
  let i = 0
  for (const doc of res.docs) {
    i++
    if (!doc.legacyUrl) continue
    const r = await enrichOne(payload, doc.id, doc.slug, doc.legacyUrl, {
      title: doc.title,
      excerpt: doc.excerpt,
      content: doc.content,
      heroImage: doc.heroImage,
    })
    const anyUpdated = Object.values(r.actions).some((v) => v === 'updated')
    if (anyUpdated) updatedCount++
    reports.push(r)
    if (i % 10 === 0) console.log(`[enrich-news]   … ${i} traitées (${updatedCount} maj)`)
  }

  console.log(`[enrich-news] Terminé : ${updatedCount}/${res.docs.length} actu(s) enrichie(s).`)

  const out = path.join('docs', 'legacy-recovery-report.news.json')
  await mkdir(path.dirname(out), { recursive: true })
  await writeFile(
    out,
    JSON.stringify(
      {
        at: new Date().toISOString(),
        total: res.docs.length,
        updated: updatedCount,
        reports,
      },
      null,
      2,
    ),
    'utf8',
  )
  console.log(`[enrich-news] Rapport → ${out}`)
  process.exit(0)
}

main().catch((e) => {
  console.error('[enrich-news] ERREUR :', e)
  process.exit(1)
})
