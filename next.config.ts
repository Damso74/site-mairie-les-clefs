import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  images: {
    localPatterns: [{ pathname: '/api/media/file/**' }],
    // Storage externe en production : Vercel Blob (un sous-domaine par store).
    // Sans cette whitelist, `next/image` répond 400 même si l'URL est valide.
    remotePatterns: [
      { protocol: 'https', hostname: '*.public.blob.vercel-storage.com' },
    ],
    // Next négocie automatiquement : AVIF si le navigateur supporte, sinon
    // WebP, sinon fallback PNG/JPEG. Pas besoin de convertir les uploads.
    formats: ['image/avif', 'image/webp'],
    // Les images éditables sont rarement modifiées → on cache 1 an côté CDN /
    // navigateur (31 jours explicite ici pour rester prudent, Payload invalide
    // au save).
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Sécurité : on refuse les SVG distants (ils peuvent contenir du JS).
    dangerouslyAllowSVG: false,
  },
  // Les redirections legacy (y compris /page/accueil → /) sont gérées par
  // `src/middleware.ts` qui consomme la snapshot `src/lib/redirects.generated.ts`.
  // Régénérer avec `npm run redirects:export`.
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }
    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
