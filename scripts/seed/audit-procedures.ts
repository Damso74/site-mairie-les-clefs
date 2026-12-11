/**
 * Audit qualité des 19 fiches démarches.
 *
 * Pour chaque fiche on calcule des indicateurs heuristiques :
 *   - chapô tronqué (démarre par un "…" masqué, ou coupe sans ponctuation)
 *   - contenu daté au futur ("va être", "sera", "dans les prochaines semaines",
 *     dates < 2025)
 *   - fautes fréquentes repérées (liste à compléter)
 *   - bloc contact structuré rempli ou non
 *   - liens utiles présents ou non
 *   - attachments présents ou non
 *
 * Écrit un rapport Markdown dans docs/audit-procedures.md et imprime un
 * résumé dans la console.
 */
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

import type { SerializedLexicalNode } from '@payloadcms/richtext-lexical/lexical'

import { getScriptPayload } from '../lib/payloadScript'

type Check = { key: string; label: string; ok: boolean; detail?: string }
type FindingsPerDoc = { slug: string; title: string; score: number; checks: Check[] }

const KNOWN_TYPOS = [
  'dêpot',
  'depot de ',
  'prochainement',
  // NB : "clertines" est un gentilé légitime (habitants des Clefs), ne pas flagger.
]

const DATED_FUTURE_PATTERNS: Array<{ re: RegExp; hint: string }> = [
  { re: /\bva\s+être\b/i, hint: '"va être" (futur / à actualiser)' },
  { re: /\bsera\s+déploy/i, hint: '"sera déployé" (futur)' },
  { re: /\bva\s+se\s+mettre\s+en\s+place/i, hint: '"va se mettre en place"' },
  { re: /dans\s+les\s+prochaines\s+semaines/i, hint: '"dans les prochaines semaines" (échéance floue)' },
  { re: /\b[Aà]\s+partir\s+du\s+1\s?er\s+janvier\s+202[0-4]\b/i, hint: 'échéance « à partir du 1er janvier 2020-2024 »' },
  { re: /\b(l[’'])année\s+scolaire\s+202[0-4]/i, hint: '"année scolaire 2020-2024" — obsolète' },
  { re: /\bva\s+être\s+dématérialis/i, hint: '"va être dématérialisé" (présent maintenant)' },
]

function extractPlainText(node: unknown): string {
  if (!node || typeof node !== 'object') return ''
  const n = node as SerializedLexicalNode & { children?: unknown[]; text?: string }
  if (typeof n.text === 'string') return n.text
  if (Array.isArray(n.children)) {
    return n.children.map(extractPlainText).join(' ')
  }
  return ''
}

function contentToPlain(content: unknown): string {
  if (!content || typeof content !== 'object') return ''
  const c = content as { root?: unknown }
  if (!c.root) return ''
  return extractPlainText(c.root).replace(/\s+/g, ' ').trim()
}

function summaryLooksTruncated(summary: string | undefined | null, content: string): boolean {
  if (!summary) return false
  const s = summary.trim()
  if (s.length < 30) return false
  // heuristique : le summary est un préfixe littéral du contenu ? → c'est une troncature
  const norm = (x: string) => x.toLowerCase().replace(/\s+/g, ' ').trim()
  if (content && norm(content).startsWith(norm(s).slice(0, Math.min(80, s.length)))) return true
  // coupé par un mot (pas de ponctuation finale)
  if (!/[.!?…»]$/.test(s)) return true
  return false
}

function detectTypos(text: string): string[] {
  const found = new Set<string>()
  for (const t of KNOWN_TYPOS) {
    if (new RegExp(`\\b${t.replace(/\s/g, '\\s+')}\\b`, 'i').test(text)) {
      found.add(t)
    }
  }
  return [...found]
}

function detectDatedPatterns(text: string): string[] {
  const hits = new Set<string>()
  for (const { re, hint } of DATED_FUTURE_PATTERNS) {
    if (re.test(text)) hits.add(hint)
  }
  return [...hits]
}

function hasStructuredContact(c: unknown): boolean {
  if (!c || typeof c !== 'object') return false
  const o = c as Record<string, unknown>
  return Boolean(o.phone || o.email || o.address || o.websiteUrl || o.note)
}

async function main() {
  const payload = await getScriptPayload()
  const res = await payload.find({
    collection: 'procedures',
    limit: 500,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })

  const findings: FindingsPerDoc[] = []

  for (const docAny of res.docs) {
    const doc = docAny as unknown as {
      slug: string
      title: string
      summary?: string | null
      content?: unknown
      contactHint?: string | null
      contact?: unknown
      usefulLinks?: Array<unknown> | null
      attachments?: Array<unknown> | null
      pricing?: Array<unknown> | null
    }

    const contentText = contentToPlain(doc.content)
    const checks: Check[] = []

    // 1. Chapô
    if (!doc.summary || doc.summary.trim().length < 20) {
      checks.push({ key: 'summary', label: 'Chapô', ok: false, detail: 'Absent ou trop court' })
    } else if (summaryLooksTruncated(doc.summary, contentText)) {
      checks.push({
        key: 'summary',
        label: 'Chapô',
        ok: false,
        detail: 'Ressemble à une troncature du contenu',
      })
    } else {
      checks.push({ key: 'summary', label: 'Chapô', ok: true })
    }

    // 2. Contenu daté / au futur
    const dated = detectDatedPatterns(contentText + ' ' + (doc.summary ?? ''))
    if (dated.length > 0) {
      checks.push({
        key: 'dated',
        label: 'Contenu daté',
        ok: false,
        detail: dated.join(' ; '),
      })
    } else if (contentText.length < 100) {
      checks.push({
        key: 'dated',
        label: 'Contenu',
        ok: false,
        detail: 'Contenu < 100 car. — probablement incomplet',
      })
    } else {
      checks.push({ key: 'dated', label: 'Contenu', ok: true })
    }

    // 3. Fautes / typos
    const typos = detectTypos(contentText + ' ' + (doc.summary ?? ''))
    if (typos.length > 0) {
      checks.push({
        key: 'typos',
        label: 'Orthographe',
        ok: false,
        detail: typos.join(', '),
      })
    } else {
      checks.push({ key: 'typos', label: 'Orthographe', ok: true })
    }

    // 4. Contact
    if (hasStructuredContact(doc.contact)) {
      checks.push({ key: 'contact', label: 'Contact', ok: true })
    } else if (doc.contactHint && doc.contactHint.trim().length > 0) {
      checks.push({
        key: 'contact',
        label: 'Contact',
        ok: false,
        detail: 'Seulement ancien champ textarea (à compléter en bloc structuré)',
      })
    } else {
      checks.push({
        key: 'contact',
        label: 'Contact',
        ok: false,
        detail: 'Aucune coordonnée',
      })
    }

    // 5. Liens utiles
    const nLinks = Array.isArray(doc.usefulLinks) ? doc.usefulLinks.length : 0
    checks.push({
      key: 'links',
      label: 'Liens utiles',
      ok: nLinks > 0,
      detail: `${nLinks} lien(s)`,
    })

    // 6. Pièces jointes
    const nAtt = Array.isArray(doc.attachments) ? doc.attachments.length : 0
    const nPricing = Array.isArray(doc.pricing) ? doc.pricing.length : 0
    checks.push({
      key: 'attachments',
      label: 'Pièces jointes',
      ok: nAtt > 0,
      detail: nAtt > 0 ? `${nAtt} PJ` : nPricing > 0 ? 'ø (mais pricing OK)' : 'ø',
    })

    const failures = checks.filter((c) => !c.ok).length
    findings.push({ slug: doc.slug, title: doc.title, score: failures, checks })
  }

  findings.sort((a, b) => b.score - a.score || a.slug.localeCompare(b.slug))

  // Console
  console.log('\nAudit démarches — tri par problèmes décroissants\n')
  console.log(
    ['slug', 'chapô', 'contenu', 'ortho', 'contact', 'liens', 'PJ', 'score']
      .map((c) => c.padEnd(12))
      .join(''),
  )
  console.log('─'.repeat(110))
  for (const f of findings) {
    const cells = [
      f.slug.padEnd(30).slice(0, 30),
      ...f.checks.map((c) => (c.ok ? '✓' : '✗').padEnd(8)),
      String(f.score).padStart(2),
    ]
    console.log(cells.join(''))
  }

  // Markdown detailed
  const lines: string[] = []
  lines.push('# Audit des fiches démarches\n')
  lines.push(
    '> Généré automatiquement par `npm run audit:procedures`. Chaque coche/croix reflète une heuristique simple, pas un jugement définitif.\n',
  )
  lines.push('## Classement par nombre de problèmes\n')
  lines.push('| Slug | Titre | Score |')
  lines.push('|---|---|---|')
  for (const f of findings) {
    lines.push(`| [${f.slug}](#${f.slug}) | ${f.title} | ${f.score} |`)
  }
  lines.push('')
  lines.push('## Détail par fiche\n')
  for (const f of findings) {
    lines.push(`### ${f.slug}\n`)
    lines.push(`**${f.title}** — score ${f.score}/${f.checks.length}\n`)
    lines.push('| Check | État | Détail |')
    lines.push('|---|---|---|')
    for (const c of f.checks) {
      lines.push(`| ${c.label} | ${c.ok ? '✓ OK' : '✗ à traiter'} | ${c.detail ?? ''} |`)
    }
    lines.push('')
  }

  const out = resolve('docs/audit-procedures.md')
  writeFileSync(out, lines.join('\n'), 'utf8')
  console.log(`\nRapport écrit dans ${out}\n`)

  process.exit(0)
}

main().catch((e) => {
  console.error('[audit-procedures] ERREUR :', e)
  process.exit(1)
})
