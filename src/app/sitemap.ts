import type { MetadataRoute } from 'next'

import { absoluteUrl } from '@/lib/site'
import { getPayloadInstance } from '@/lib/payload'

/** Routes statiques principales (hors pages détail). */
const STATIC_PATHS: Array<{ path: string; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']; priority: number }> = [
  { path: '/', changeFrequency: 'weekly', priority: 1.0 },
  { path: '/actualites', changeFrequency: 'daily', priority: 0.9 },
  { path: '/agenda', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/demarches', changeFrequency: 'monthly', priority: 0.9 },
  { path: '/documents', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/mairie', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/mairie/elus', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/mairie/agents', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/mairie/commissions', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/mairie/conseils-municipaux', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/mairie/arretes', changeFrequency: 'weekly', priority: 0.6 },
  { path: '/mairie/urbanisme', changeFrequency: 'weekly', priority: 0.6 },
  { path: '/associations', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/contact', changeFrequency: 'yearly', priority: 0.8 },
]

function toEntry(
  path: string,
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'],
  priority: number,
  lastModified?: string | Date | null,
): MetadataRoute.Sitemap[number] {
  return {
    url: absoluteUrl(path),
    lastModified: lastModified ? new Date(lastModified) : new Date(),
    changeFrequency,
    priority,
  }
}

/**
 * Sitemap dynamique.
 *
 * - Routes statiques du site institutionnel.
 * - Fiches dynamiques publiques : procédures, actualités canoniques, élus,
 *   agents, commissions, associations, événements.
 *
 * Si Payload n'est pas joignable (build isolé), on retombe sur les routes
 * statiques uniquement, pour ne pas casser le build.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = STATIC_PATHS.map((s) =>
    toEntry(s.path, s.changeFrequency, s.priority),
  )

  try {
    const payload = await getPayloadInstance()

    // Procédures
    const procedures = await payload.find({
      collection: 'procedures',
      where: { _status: { equals: 'published' } },
      limit: 500,
      pagination: false,
      depth: 0,
    })
    for (const p of procedures.docs) {
      entries.push(
        toEntry(`/demarches/${p.slug}`, 'monthly', 0.7, p.updatedAt),
      )
    }

    // Actualités
    const news = await payload.find({
      collection: 'news',
      where: {
        and: [
          { _status: { equals: 'published' } },
          { isCanonical: { equals: true } },
        ],
      },
      limit: 500,
      pagination: false,
      depth: 0,
    })
    for (const n of news.docs) {
      entries.push(
        toEntry(`/actualites/${n.slug}`, 'monthly', 0.6, n.updatedAt),
      )
    }

    // Événements
    const events = await payload.find({
      collection: 'events',
      where: {
        and: [
          { _status: { equals: 'published' } },
          { sourceKind: { not_equals: 'legacy_hub' } },
        ],
      },
      limit: 500,
      pagination: false,
      depth: 0,
    })
    for (const e of events.docs) {
      entries.push(
        toEntry(`/agenda/${e.slug}`, 'weekly', 0.6, e.updatedAt),
      )
    }

    // Élus
    const elus = await payload.find({
      collection: 'elected-officials',
      limit: 200,
      pagination: false,
      depth: 0,
    })
    for (const x of elus.docs) {
      entries.push(toEntry(`/mairie/elus/${x.slug}`, 'monthly', 0.5, x.updatedAt))
    }

    // Agents
    const agents = await payload.find({
      collection: 'municipal-staff',
      limit: 200,
      pagination: false,
      depth: 0,
    })
    for (const x of agents.docs) {
      entries.push(toEntry(`/mairie/agents/${x.slug}`, 'monthly', 0.4, x.updatedAt))
    }

    // Commissions
    const commissions = await payload.find({
      collection: 'commissions',
      limit: 200,
      pagination: false,
      depth: 0,
    })
    for (const x of commissions.docs) {
      entries.push(
        toEntry(`/mairie/commissions/${x.slug}`, 'monthly', 0.4, x.updatedAt),
      )
    }

    // Associations
    const assos = await payload.find({
      collection: 'associations',
      limit: 200,
      pagination: false,
      depth: 0,
    })
    for (const x of assos.docs) {
      entries.push(
        toEntry(`/associations/${x.slug}`, 'monthly', 0.5, x.updatedAt),
      )
    }
  } catch (err) {
    console.warn('[sitemap] Payload indisponible — fallback sur routes statiques.', err)
  }

  return entries
}
