import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { ImageResponse } from 'next/og'

export const size = { width: 32, height: 32 }
export const contentType = 'image/png'
export const dynamic = 'force-static'

/** Favicon : blason officiel de la commune des Clefs, fond transparent. */
export default async function Icon() {
  const blason = await readFile(
    path.join(process.cwd(), 'src', 'assets', 'blason-les-clefs.png'),
  )
  const blasonSrc = `data:image/png;base64,${blason.toString('base64')}`

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'transparent',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={blasonSrc}
          alt=""
          width={32}
          height={32}
          style={{ objectFit: 'contain' }}
        />
      </div>
    ),
    size,
  )
}
