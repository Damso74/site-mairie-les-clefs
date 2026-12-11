import fs from 'node:fs'

/**
 * Parse CSV simple avec guillemets RFC4180 (suffisant pour nos exports).
 */
export function parseCsv(content: string): { headers: string[]; rows: Record<string, string>[] } {
  const rows: string[][] = []
  let cur = ''
  let row: string[] = []
  let inQuotes = false
  for (let i = 0; i < content.length; i++) {
    const c = content[i]
    if (inQuotes) {
      if (c === '"') {
        if (content[i + 1] === '"') {
          cur += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        cur += c
      }
    } else {
      if (c === '"') inQuotes = true
      else if (c === ',') {
        row.push(cur)
        cur = ''
      } else if (c === '\r') continue
      else if (c === '\n') {
        row.push(cur)
        rows.push(row)
        row = []
        cur = ''
      } else cur += c
    }
  }
  if (cur.length || row.length) {
    row.push(cur)
    rows.push(row)
  }
  if (rows.length === 0) return { headers: [], rows: [] }
  const headers = rows[0].map((h) => h.trim())
  const out: Record<string, string>[] = []
  for (let r = 1; r < rows.length; r++) {
    const parts = rows[r]
    if (parts.every((p) => !p.trim())) continue
    const obj: Record<string, string> = {}
    headers.forEach((h, j) => {
      obj[h] = (parts[j] ?? '').trim()
    })
    out.push(obj)
  }
  return { headers, rows: out }
}

export function readCsv(filePath: string): { headers: string[]; rows: Record<string, string>[] } {
  const content = fs.readFileSync(filePath, 'utf-8')
  return parseCsv(content)
}
