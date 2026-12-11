/**
 * Exporte les redirections actives depuis Payload vers `src/lib/redirects.generated.ts`
 * (snapshot statique utilisée par le middleware Next — zéro accès DB au runtime).
 *
 * Usage : `npm run redirects:export`
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { getScriptPayload } from '../lib/payloadScript'

const OUTPUT = path.join('src', 'lib', 'redirects.generated.ts')

/** Normalise une cible en URL absolue ou chemin absolu commençant par `/`. */
function normalizeTarget(raw: string): string | null {
  const t = raw.trim()
  if (!t) return null
  if (/^https?:\/\//i.test(t)) return t
  if (t.startsWith('/')) return t
  return null
}

/** Nettoie le chemin source (enlève query, fragment, trailing slash sauf racine). */
function normalizeSource(raw: string): string | null {
  let s = raw.trim()
  if (!s) return null
  if (/^https?:\/\//i.test(s)) {
    try {
      s = new URL(s).pathname
    } catch {
      return null
    }
  }
  if (!s.startsWith('/')) s = '/' + s
  s = s.split('?')[0].split('#')[0]
  if (s.length > 1 && s.endsWith('/')) s = s.slice(0, -1)
  return s
}

async function main() {
  const payload = await getScriptPayload()
  const res = await payload.find({
    collection: 'redirects',
    where: { active: { equals: true } },
    limit: 5000,
    pagination: false,
    depth: 0,
  })

  const seen = new Set<string>()
  const entries: Array<{ from: string; to: string; permanent: boolean }> = []
  let skippedLoop = 0
  let skippedInvalid = 0
  let skippedDup = 0

  for (const r of res.docs) {
    const from = normalizeSource(r.from)
    const to = normalizeTarget(r.to)
    if (!from || !to) {
      skippedInvalid++
      continue
    }
    if (from === to) {
      skippedLoop++
      continue
    }
    if (from === '/') {
      // pas de redirection sur la racine, jamais (protège le site)
      skippedLoop++
      continue
    }
    if (seen.has(from)) {
      skippedDup++
      continue
    }
    seen.add(from)
    entries.push({ from, to, permanent: r.permanent !== false })
  }

  entries.sort((a, b) => a.from.localeCompare(b.from))

  const body = `/**
 * Snapshot générée par \`npm run redirects:export\` — NE PAS ÉDITER À LA MAIN.
 * Source : collection Payload \`redirects\` (active = true).
 * Utilisée par \`middleware.ts\` pour appliquer les redirections au runtime
 * sans requête DB (compatible Edge, rapide, résilient).
 */
export type RedirectEntry = {
  from: string
  to: string
  permanent: boolean
}

export const REDIRECTS: ReadonlyArray<RedirectEntry> = ${JSON.stringify(entries, null, 2)} as const

/** Recherche O(1) par chemin source normalisé. */
export const REDIRECT_MAP: ReadonlyMap<string, RedirectEntry> = new Map(
  REDIRECTS.map((r) => [r.from, r]),
)
`

  await mkdir(path.dirname(OUTPUT), { recursive: true })
  await writeFile(OUTPUT, body, 'utf8')

  console.log(`[redirects:export] ${entries.length} redirections exportées vers ${OUTPUT}`)
  console.log(
    `                 (ignorées : ${skippedInvalid} invalides, ${skippedLoop} boucles/racine, ${skippedDup} doublons)`,
  )
  process.exit(0)
}

main().catch((e) => {
  console.error('[redirects:export] ERREUR :', e)
  process.exit(1)
})
