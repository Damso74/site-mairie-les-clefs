export function pathnameFromUrl(url: string): string {
  try {
    const u = new URL(url)
    let p = u.pathname || '/'
    if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1)
    return p
  } catch {
    return '/'
  }
}

/** Segment /nouvelle/{id} */
export function nouvelleSegment(url: string): string | null {
  const p = pathnameFromUrl(url)
  const m = p.match(/\/nouvelle\/([^/]+)/)
  return m ? m[1] : null
}

export function hyphenSlugFromNouvelleSegment(segment: string): string {
  return segment.replace(/_/g, '-').replace(/-+/g, '-')
}

export function parseDateFromNouvelleSegment(segment: string): Date | null {
  const m = segment.match(/[_-](\d{8})[_-]/)
  if (!m) return null
  const d = m[1]
  const y = Number(d.slice(0, 4))
  const mo = Number(d.slice(4, 6)) - 1
  const day = Number(d.slice(6, 8))
  return new Date(y, mo, day, 12, 0, 0)
}
