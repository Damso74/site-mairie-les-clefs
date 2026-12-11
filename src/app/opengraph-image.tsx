import { ImageResponse } from 'next/og'

import { SITE } from '@/lib/site'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const dynamic = 'force-static'
export const alt = SITE.name

/** Image OG générique pour le partage social (sobre, institutionnelle). */
export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background:
            'linear-gradient(135deg, #1d4673 0%, #16365a 50%, #0f2540 100%)',
          padding: '64px 72px',
          fontFamily: 'system-ui, sans-serif',
          color: '#fff',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            fontSize: 24,
            textTransform: 'uppercase',
            letterSpacing: 2,
            opacity: 0.85,
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              background: '#fff',
              color: '#1d4673',
              borderRadius: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: -1,
            }}
          >
            MC
          </div>
          Commune des Clefs
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 84, fontWeight: 700, letterSpacing: -2, lineHeight: 1 }}>
            {SITE.name}
          </div>
          <div style={{ fontSize: 28, opacity: 0.9, maxWidth: 900, lineHeight: 1.3 }}>
            {SITE.description}
          </div>
        </div>
      </div>
    ),
    size,
  )
}
