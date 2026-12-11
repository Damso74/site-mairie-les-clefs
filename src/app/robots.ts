import type { MetadataRoute } from 'next'

import { SITE, SITE_INDEXABLE } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  // Pré-production (*.vercel.app, localhost) : rien à indexer.
  if (!SITE_INDEXABLE) {
    return { rules: [{ userAgent: '*', disallow: '/' }] }
  }
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api'],
      },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  }
}
