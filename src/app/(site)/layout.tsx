import { Inter } from 'next/font/google'
import React from 'react'

import '@/styles/globals.css'
import { AlertBanner } from '@/components/site/AlertBanner'
import { OrganizationJsonLd } from '@/components/site/JsonLd'
import { SiteFooter } from '@/components/site/SiteFooter'
import { SiteHeader } from '@/components/site/SiteHeader'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

/** Données Payload (Postgres) — pas de prérendu statique sans base au build. */
export const dynamic = 'force-dynamic'

// `<html>` / `<body>` sont rendus ici (et non dans `app/layout.tsx`) pour
// éviter une imbrication avec le `<html>` produit par le layout Payload
// (`(payload)/layout.tsx`), qui utilise `RootLayout` de `@payloadcms/next`.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={inter.variable}>
      <body>
        <OrganizationJsonLd />
        <div className="flex min-h-screen flex-col">
          <a href="#main" className="skip-link">
            Aller au contenu
          </a>
          <AlertBanner />
          <SiteHeader />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </div>
      </body>
    </html>
  )
}
