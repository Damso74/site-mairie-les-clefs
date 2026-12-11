import 'dotenv/config'
import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { fr } from '@payloadcms/translations/languages/fr'
import { en } from '@payloadcms/translations/languages/en'

import { Associations } from './src/payload/collections/Associations'
import { Commissions } from './src/payload/collections/Commissions'
import { Documents } from './src/payload/collections/Documents'
import { ElectedOfficials } from './src/payload/collections/ElectedOfficials'
import { Events } from './src/payload/collections/Events'
import { Media } from './src/payload/collections/Media'
import { MunicipalStaff } from './src/payload/collections/MunicipalStaff'
import { News } from './src/payload/collections/News'
import { Pages } from './src/payload/collections/Pages'
import { Procedures } from './src/payload/collections/Procedures'
import { Redirects } from './src/payload/collections/Redirects'
import { Users } from './src/payload/collections/Users'
import { AlertBanner } from './src/payload/globals/AlertBanner'
import { Footer } from './src/payload/globals/Footer'
import { HeaderNavigation } from './src/payload/globals/HeaderNavigation'
import { HomePage } from './src/payload/globals/HomePage'
import { SiteSettings } from './src/payload/globals/SiteSettings'
import { mairieSeoPlugin } from './src/payload/lib/seo'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

/**
 * En production, `PAYLOAD_SECRET` est obligatoire : sans, les sessions admin
 * seraient signées avec une valeur publique et deviendraient falsifiables.
 * En dev on accepte un fallback pour ne pas bloquer l'installation locale.
 */
function resolveSecret(): string {
  const fromEnv = process.env.PAYLOAD_SECRET
  if (fromEnv && fromEnv.length >= 32) return fromEnv
  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      "PAYLOAD_SECRET manquant ou trop court (>= 32 caractères) en production. Définir cette variable d'environnement avant de démarrer l'application.",
    )
  }
  return 'DEV_ONLY_CHANGE_ME_MIN_32_CHARS______'
}

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname, 'src/app/(payload)'),
    },
    components: {
      beforeDashboard: ['@/payload/components/WelcomeDashboard#default'],
    },
    meta: {
      titleSuffix: ' — Mairie des Clefs',
      defaultOGImageType: 'off',
    },
  },
  i18n: {
    fallbackLanguage: 'fr',
    supportedLanguages: { fr, en },
  },
  collections: [
    Users,
    Media,
    Pages,
    News,
    Events,
    Procedures,
    Documents,
    ElectedOfficials,
    MunicipalStaff,
    Commissions,
    Associations,
    Redirects,
  ],
  globals: [SiteSettings, HomePage, HeaderNavigation, Footer, AlertBanner],
  editor: lexicalEditor(),
  secret: resolveSecret(),
  typescript: {
    outputFile: path.resolve(dirname, 'src/payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
    push: process.env.DATABASE_PUSH === 'true',
  }),
  sharp,
  plugins: [
    mairieSeoPlugin,
    // Stockage objet Vercel Blob en production uniquement.
    // En dev local (token absent), Payload retombe sur le filesystem `media/`.
    ...(process.env.BLOB_READ_WRITE_TOKEN
      ? [
          vercelBlobStorage({
            enabled: true,
            collections: {
              media: true,
            },
            token: process.env.BLOB_READ_WRITE_TOKEN,
          }),
        ]
      : []),
  ],
})
