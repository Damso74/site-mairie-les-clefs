import type { Metadata, Viewport } from 'next'
import React from 'react'

import { SITE, SITE_INDEXABLE } from '@/lib/site'

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: SITE.name,
    template: `%s — ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.name }],
  keywords: ['mairie', 'Les Clefs', 'Haute-Savoie', 'commune', 'démarches', 'actualités'],
  openGraph: {
    type: 'website',
    locale: SITE.locale,
    url: SITE.url,
    siteName: SITE.name,
    title: SITE.name,
    description: SITE.description,
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE.name,
    description: SITE.description,
  },
  robots: {
    index: SITE_INDEXABLE,
    follow: SITE_INDEXABLE,
    googleBot: { index: SITE_INDEXABLE, follow: SITE_INDEXABLE, 'max-image-preview': 'large' },
  },
  // Pas de canonical global : chaque route qui le nécessite le définit elle-
  // même via `generateMetadata`. Un canonical global "/" serait INCORRECT
  // pour les pages détail (/actualites/xxx, /demarches/xxx) et noierait leur
  // indexation.
}

export const viewport: Viewport = {
  themeColor: SITE.themeColor,
  width: 'device-width',
  initialScale: 1,
}

// Next.js impose un layout racine, mais puisque Payload (`(payload)/layout.tsx`)
// rend son propre `<html>`, le layout racine ne peut PAS envelopper le contenu
// dans `<html><body>` sans provoquer une imbrication invalide. On délègue donc
// le rendu de `<html>/<body>` au layout de chaque route group (voir
// `(site)/layout.tsx`).
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children
}
