/**
 * Audit read-only de la base Payload.
 *
 * - compte les entrées par collection
 * - résume l'état des globals
 * - inspecte la collection `media` (images vs PDFs)
 * - inspecte les `documents` : % avec fichier joint, % stubs, % avec legacyUrl
 * - inspecte les stubs côté `procedures` (`migrationStub=true`)
 * - ne modifie RIEN
 *
 * Sortie JSON + lignes lisibles.
 */
import { getScriptPayload } from '../lib/payloadScript'
import type { Document, Media } from '../../src/payload-types'

type CountRow = { collection: string; total: number; published?: number }

async function main() {
  const payload = await getScriptPayload()

  const collections = [
    'users',
    'media',
    'pages',
    'news',
    'events',
    'procedures',
    'documents',
    'elected-officials',
    'municipal-staff',
    'commissions',
    'associations',
    'redirects',
  ] as const

  const counts: CountRow[] = []
  for (const c of collections) {
    const r = await payload.count({ collection: c as (typeof collections)[number] })
    counts.push({ collection: c, total: r.totalDocs })
  }

  const publishable = ['pages', 'news', 'events', 'procedures', 'documents'] as const
  const published: Record<string, number> = {}
  for (const c of publishable) {
    const r = await payload.count({
      collection: c,
      where: { _status: { equals: 'published' } },
    })
    published[c] = r.totalDocs
  }

  const globals = ['site-settings', 'home-page', 'header-navigation', 'footer', 'alert-banner'] as const
  const globalStatus: Record<string, { exists: boolean; sample?: Record<string, unknown> }> = {}
  for (const g of globals) {
    try {
      const doc = await payload.findGlobal({ slug: g })
      const sample: Record<string, unknown> = {}
      if (g === 'site-settings') {
        const d = doc as { communeName?: string; phone?: string; email?: string; address?: string }
        sample.communeName = d.communeName ?? null
        sample.hasAddress = !!d.address
        sample.hasPhone = !!d.phone
        sample.hasEmail = !!d.email
      }
      if (g === 'home-page') {
        const d = doc as { title?: string; hero?: { heading?: string } }
        sample.title = d.title ?? null
        sample.heroHeading = d.hero?.heading ?? null
      }
      if (g === 'header-navigation') {
        const d = doc as { items?: unknown[] }
        sample.itemsCount = d.items?.length ?? 0
      }
      if (g === 'footer') {
        const d = doc as { columns?: unknown[]; copyright?: string }
        sample.columnsCount = d.columns?.length ?? 0
        sample.hasCopyright = !!d.copyright
      }
      if (g === 'alert-banner') {
        const d = doc as { enabled?: boolean }
        sample.enabled = !!d.enabled
      }
      globalStatus[g] = { exists: true, sample }
    } catch {
      globalStatus[g] = { exists: false }
    }
  }

  // Détail media (images vs pdfs)
  const mediaAll = await payload.find({
    collection: 'media',
    limit: 1000,
    depth: 0,
    pagination: false,
  })
  const mediaDocs = mediaAll.docs as Media[]
  const mediaPdfs = mediaDocs.filter((m) => (m.mimeType ?? '').includes('pdf')).length
  const mediaImages = mediaDocs.filter((m) => (m.mimeType ?? '').startsWith('image/')).length
  const mediaWithLegacy = mediaDocs.filter((m) => !!m.legacyUrl).length

  // Détail documents
  const allDocs = await payload.find({
    collection: 'documents',
    limit: 10000,
    depth: 0,
    pagination: false,
  })
  const docs = allDocs.docs as Document[]
  const docsWithFile = docs.filter((d) => d.file != null).length
  const docsWithLegacyUrl = docs.filter((d) => !!d.legacyUrl).length
  const docsWithImportNote = docs.filter((d) => !!d.importNote).length
  const docsByType: Record<string, number> = {}
  for (const d of docs) {
    const k = d.documentType ?? 'unknown'
    docsByType[k] = (docsByType[k] ?? 0) + 1
  }

  // Stubs procedures
  const proceduresStubs = await payload.count({
    collection: 'procedures',
    where: { migrationStub: { equals: true } },
  })

  // News canoniques
  const newsCanonical = await payload.count({
    collection: 'news',
    where: { isCanonical: { equals: true } },
  })

  // Events : exclure hub legacy
  const eventsUsable = await payload.count({
    collection: 'events',
    where: { sourceKind: { not_equals: 'legacy_hub' } },
  })

  const summary = {
    counts,
    published,
    globals: globalStatus,
    media: {
      total: mediaDocs.length,
      images: mediaImages,
      pdfs: mediaPdfs,
      withLegacyUrl: mediaWithLegacy,
    },
    documents: {
      total: docs.length,
      withFile: docsWithFile,
      withoutFile: docs.length - docsWithFile,
      withLegacyUrl: docsWithLegacyUrl,
      withImportNote: docsWithImportNote,
      byType: docsByType,
    },
    procedures: {
      stubs: proceduresStubs.totalDocs,
    },
    news: {
      canonical: newsCanonical.totalDocs,
    },
    events: {
      usable: eventsUsable.totalDocs,
    },
  }

  console.log('\n=== AUDIT-DB RESULT ===')
  console.log(JSON.stringify(summary, null, 2))
  console.log('=== /AUDIT-DB ===\n')
  process.exit(0)
}

main().catch((e) => {
  console.error('[audit-db] ERREUR:', e)
  process.exit(1)
})
