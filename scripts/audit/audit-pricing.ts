/**
 * Read-only : cartographie des tableaux de prix.
 *
 * - Liste les pages / démarches / procédures / documents qui ont un `pricing` rempli.
 * - Détecte les candidats : contenus dont le richText mentionne « tarif », « €/EUR »,
 *   « gratuit », etc., sans avoir de PricingTable structuré.
 */
import { getScriptPayload } from '../lib/payloadScript'

type Row = {
  collection: string
  slug: string
  title: string
  hasPricing: boolean
  pricingCount: number
  contentMentionsPrice: boolean
  sample?: string
}

const PRICE_RX =
  /\b(tarifs?|co[uû]t|prix|gratuit|gratuite|gratuitement|montant|cotisation|caution|sur\s+devis)\b|[0-9]+[\s.,]*€|€\s*[0-9]+|EUR\b/i

function extractText(node: unknown, out: string[]): void {
  if (!node) return
  if (typeof node === 'string') {
    out.push(node)
    return
  }
  if (Array.isArray(node)) {
    for (const n of node) extractText(n, out)
    return
  }
  if (typeof node === 'object') {
    const rec = node as Record<string, unknown>
    if (typeof rec.text === 'string') out.push(rec.text)
    if (rec.children) extractText(rec.children, out)
    if (rec.root) extractText(rec.root, out)
  }
}

function asText(content: unknown): string {
  const out: string[] = []
  extractText(content, out)
  return out.join(' ')
}

function truncate(s: string, n: number) {
  return s.length > n ? s.slice(0, n) + '…' : s
}

async function scan(
  payload: Awaited<ReturnType<typeof getScriptPayload>>,
  collection: 'pages' | 'procedures',
  rows: Row[],
) {
  const res = await payload.find({
    collection,
    limit: 5000,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  for (const doc of res.docs as unknown as Array<{
    title: string
    slug: string
    pricing?: unknown[]
    content?: unknown
    summary?: unknown
  }>) {
    const pricing = Array.isArray(doc.pricing) ? doc.pricing : []
    const text = `${asText(doc.summary)} ${asText(doc.content)}`
    const mentions = PRICE_RX.test(text)
    const firstHit = text.match(PRICE_RX)
    rows.push({
      collection,
      slug: doc.slug,
      title: doc.title,
      hasPricing: pricing.length > 0,
      pricingCount: pricing.length,
      contentMentionsPrice: mentions,
      sample: mentions && firstHit ? truncate(text.slice(Math.max(0, firstHit.index! - 40), firstHit.index! + 80), 140) : undefined,
    })
  }
}

async function main() {
  const payload = await getScriptPayload()
  const rows: Row[] = []
  await scan(payload, 'pages', rows)
  await scan(payload, 'procedures', rows)

  const withTable = rows.filter((r) => r.hasPricing)
  const missedCandidates = rows.filter((r) => !r.hasPricing && r.contentMentionsPrice)

  console.log('\n=== PAGES AVEC TABLEAU DE PRIX (PricingTable rendu) ===')
  for (const r of withTable) {
    console.log(`- [${r.collection}/${r.slug}] ${r.title} (${r.pricingCount} ligne${r.pricingCount > 1 ? 's' : ''})`)
  }

  console.log(`\n=== CANDIDATS : mention tarif dans le texte, PAS de tableau (${missedCandidates.length}) ===`)
  for (const r of missedCandidates) {
    console.log(`- [${r.collection}/${r.slug}] ${r.title}`)
    if (r.sample) console.log(`    ↳ « ${r.sample.trim()} »`)
  }

  console.log('\n=== STATS ===')
  console.log(JSON.stringify({
    totalScanned: rows.length,
    withPricingTable: withTable.length,
    mentionsInTextButNoTable: missedCandidates.length,
  }, null, 2))

  process.exit(0)
}

main().catch((e) => {
  console.error('[audit-pricing] ERREUR:', e)
  process.exit(1)
})
