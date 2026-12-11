export function cleanLegacyTitle(raw: string): string {
  let t = raw.trim()
  t = t.replace(/^Mairie des Clefs[^—–-]*[—–-]\s*/i, '')
  t = t.replace(/^[^—–-]*[—–-]\s*France[^—–-]*[—–-]\s*/i, '')
  t = t.replace(/^Nouvelle\s*[—–-]\s*/i, '')
  t = t.replace(/^Démarche\s*[—–-]\s*/i, '')
  t = t.replace(/^Page\s*[—–-]\s*/i, '')
  return t.trim() || raw.trim()
}

export function extractPersonName(title: string, kind: 'elu' | 'agent' | 'commission'): string {
  const t = cleanLegacyTitle(title)
  const patterns: RegExp[] = []
  if (kind === 'elu') patterns.push(/Élu\s*[—–-]\s*(.+)$/i)
  if (kind === 'agent') patterns.push(/Agent\s*[—–-]\s*(.+)$/i)
  if (kind === 'commission') patterns.push(/Commission\s*[—–-]\s*(.+)$/i)
  for (const p of patterns) {
    const m = t.match(p)
    if (m?.[1]) return m[1].trim()
  }
  return t
}
