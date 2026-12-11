/**
 * Read-only : évalue la structure rédactionnelle des pages et des procédures.
 *
 * Pour chaque document, calcule :
 *  - longueur du texte (caractères)
 *  - nombre de titres H2/H3
 *  - nombre de listes
 *  - nombre de paragraphes
 *  - présence de liens
 *
 * Flags automatiques :
 *  - "wall-of-text"  : > 1200 caractères sans aucun H2/H3 ni liste → illisible
 *  - "sparse"        : < 200 caractères (probable stub)
 *  - "long-no-cta"   : > 800 caractères et 0 lien → fin de page sans action
 *  - "ok"            : au moins 1 H2/H3 ou 1 liste ET contenu non stub
 */
import { getScriptPayload } from '../lib/payloadScript'

type Metrics = {
  chars: number
  h2: number
  h3: number
  lists: number
  paragraphs: number
  links: number
}

function walk(node: unknown, m: Metrics): void {
  if (!node) return
  if (Array.isArray(node)) {
    for (const n of node) walk(n, m)
    return
  }
  if (typeof node !== 'object') return
  const rec = node as Record<string, unknown>
  const type = typeof rec.type === 'string' ? rec.type : ''
  const tag = typeof rec.tag === 'string' ? rec.tag : ''

  if (type === 'heading') {
    if (tag === 'h2') m.h2++
    if (tag === 'h3') m.h3++
  } else if (type === 'list') {
    m.lists++
  } else if (type === 'paragraph') {
    m.paragraphs++
  } else if (type === 'link' || type === 'autolink') {
    m.links++
  }

  if (typeof rec.text === 'string') m.chars += rec.text.length
  if (rec.children) walk(rec.children, m)
  if (rec.root) walk(rec.root, m)
}

function classify(m: Metrics): { flag: string; reason?: string } {
  if (m.chars < 200) return { flag: 'sparse', reason: `seulement ${m.chars} car.` }
  const hasStructure = m.h2 + m.h3 + m.lists > 0
  if (m.chars > 1200 && !hasStructure)
    return { flag: 'wall-of-text', reason: `${m.chars} car., 0 titre / 0 liste` }
  if (m.chars > 800 && m.links === 0)
    return { flag: 'long-no-cta', reason: `${m.chars} car. sans aucun lien` }
  return { flag: 'ok' }
}

async function scan(
  payload: Awaited<ReturnType<typeof getScriptPayload>>,
  collection: 'pages' | 'procedures',
) {
  const res = await payload.find({
    collection,
    limit: 5000,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  const rows: Array<{ slug: string; title: string; m: Metrics; flag: string; reason?: string }> = []
  for (const doc of res.docs as unknown as Array<{
    title: string
    slug: string
    content?: unknown
  }>) {
    const m: Metrics = { chars: 0, h2: 0, h3: 0, lists: 0, paragraphs: 0, links: 0 }
    walk(doc.content, m)
    const { flag, reason } = classify(m)
    rows.push({ slug: doc.slug, title: doc.title, m, flag, reason })
  }
  return rows
}

async function main() {
  const payload = await getScriptPayload()
  const pages = await scan(payload, 'pages')
  const procs = await scan(payload, 'procedures')

  const all = [...pages.map((r) => ({ ...r, kind: 'page' })), ...procs.map((r) => ({ ...r, kind: 'proc' }))]

  const bad = all.filter((r) => r.flag !== 'ok')
  const byFlag = bad.reduce<Record<string, typeof all>>((acc, r) => {
    acc[r.flag] ??= []
    acc[r.flag].push(r)
    return acc
  }, {})

  for (const [flag, items] of Object.entries(byFlag)) {
    console.log(`\n=== ${flag.toUpperCase()} (${items.length}) ===`)
    for (const r of items) {
      console.log(
        `- [${r.kind}/${r.slug}] ${r.title} — ${r.reason ?? ''} | H2:${r.m.h2} H3:${r.m.h3} liste:${r.m.lists} liens:${r.m.links}`,
      )
    }
  }

  console.log('\n=== STATS ===')
  console.log(JSON.stringify({
    total: all.length,
    ok: all.length - bad.length,
    flagged: bad.length,
    byFlag: Object.fromEntries(Object.entries(byFlag).map(([k, v]) => [k, v.length])),
  }, null, 2))

  process.exit(0)
}

main().catch((e) => {
  console.error('[audit-content-shape] ERREUR:', e)
  process.exit(1)
})
