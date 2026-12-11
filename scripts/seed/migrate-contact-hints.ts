/**
 * Migration du champ textarea `contactHint` (legacy) vers le bloc structuré `contact`.
 *
 * Format legacy typique :
 *   Téléphone
 *    04 50 02 91 72
 *    Mail
 *    foo@bar.fr
 *    Adresse
 *    Place de l'Hôtel de Ville
 *   74230 Thônes
 *    Lien
 *    Accéder au service
 *
 * Règles :
 *   - Parse section par section (mot-clé FR sur sa ligne → valeur sur les lignes suivantes).
 *   - Si `contact` a déjà au moins un champ rempli, on ne touche pas (non destructif).
 *   - `Lien : Accéder au service` → on ne renseigne pas `websiteUrl` (on n'a pas l'URL).
 *     L'admin ou le script `seed:useful-links` s'en charge. On ne recopie que le label.
 */
import { getScriptPayload } from '../lib/payloadScript'

type Parsed = {
  phone?: string
  email?: string
  address?: string
  websiteLabel?: string
  websiteUrl?: string
  note?: string
}

const SECTIONS = [
  { key: 'phone', re: /^\s*t[ée]l[ée]phone\s*$/i },
  { key: 'email', re: /^\s*(mail|e-?mail|courriel)\s*$/i },
  { key: 'address', re: /^\s*adresse\s*$/i },
  { key: 'website', re: /^\s*(lien|site|web)\s*$/i },
  { key: 'note', re: /^\s*(note|pr[ée]cisions?)\s*$/i },
] as const

function parseContactHint(raw: string): Parsed {
  const lines = raw.split(/\r?\n/).map((l) => l.trim())
  const out: Parsed = {}
  let current: string | null = null
  const buckets: Record<string, string[]> = {
    phone: [],
    email: [],
    address: [],
    website: [],
    note: [],
  }

  for (const line of lines) {
    if (!line) {
      continue
    }
    const matched = SECTIONS.find((s) => s.re.test(line))
    if (matched) {
      current = matched.key
      continue
    }
    if (current) buckets[current].push(line)
  }

  if (buckets.phone.length) out.phone = buckets.phone.join(' ').trim()
  if (buckets.email.length) out.email = buckets.email.join(' ').trim()
  if (buckets.address.length) out.address = buckets.address.join('\n').trim()
  if (buckets.website.length) out.websiteLabel = buckets.website.join(' ').trim() || 'Accéder au service'
  if (buckets.note.length) out.note = buckets.note.join(' ').trim()
  return out
}

function hasStructuredContact(existing: unknown): boolean {
  if (!existing || typeof existing !== 'object') return false
  const c = existing as Record<string, unknown>
  return Boolean(c.phone || c.email || c.address || c.websiteUrl || c.note)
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

  let migrated = 0
  let skipped = 0
  let empty = 0

  for (const doc of res.docs) {
    const d = doc as unknown as {
      id: number
      slug: string
      contactHint?: string | null
      contact?: unknown
    }
    if (hasStructuredContact(d.contact)) {
      console.log(`  — ${d.slug} : contact structuré déjà rempli, skip`)
      skipped++
      continue
    }
    if (!d.contactHint || !d.contactHint.trim()) {
      empty++
      continue
    }
    const parsed = parseContactHint(d.contactHint)
    if (!parsed.phone && !parsed.email && !parsed.address && !parsed.websiteLabel) {
      console.log(`  ? ${d.slug} : aucun champ reconnu, skip`)
      empty++
      continue
    }
    await payload.update({
      collection: 'procedures',
      id: d.id,
      data: {
        contact: parsed,
        _status: 'published',
      } as never,
      overrideAccess: true,
    })
    const parts = Object.keys(parsed).filter((k) => parsed[k as keyof Parsed])
    console.log(`  ✓ ${d.slug} : ${parts.join(', ')}`)
    migrated++
  }

  console.log(`\n[migrate-contact-hints] ${migrated} migrés, ${skipped} préservés, ${empty} vides/ignorés.`)
  process.exit(0)
}

main().catch((e) => {
  console.error('[migrate-contact-hints] ERREUR :', e)
  process.exit(1)
})
