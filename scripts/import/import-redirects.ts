import { readCsv } from '../lib/csv'
import { MATRIX_CSV, NEWS_DUP_CSV } from '../lib/paths'
import { getScriptPayload } from '../lib/payloadScript'
import { redirectTargetFromMatrixRow } from '../lib/redirectTarget'
import { hyphenSlugFromNouvelleSegment, nouvelleSegment, pathnameFromUrl } from '../lib/urls'

async function upsertRedirect(
  payload: Awaited<ReturnType<typeof getScriptPayload>>,
  from: string,
  to: string,
  sourceType: 'matrix' | 'news_duplicate' | 'manual' | 'next_mirror',
  notes?: string,
) {
  if (from === to) return
  const found = await payload.find({
    collection: 'redirects',
    where: { from: { equals: from } },
    limit: 1,
    overrideAccess: true,
  })
  const data = {
    from,
    to,
    permanent: true,
    active: true,
    sourceType,
    notes: notes || '',
  }
  if (found.docs[0]) {
    await payload.update({
      collection: 'redirects',
      id: found.docs[0].id,
      data,
      overrideAccess: true,
    })
  } else {
    await payload.create({
      collection: 'redirects',
      data,
      overrideAccess: true,
    })
  }
}

async function main() {
  const payload = await getScriptPayload()
  let n = 0

  await upsertRedirect(payload, '/page/accueil', '/', 'next_mirror', 'Miroir config Next — accueil canonique sur /')

  const { rows: matrix } = readCsv(MATRIX_CSV)
  for (const row of matrix) {
    if (row['action'] === 'remove') continue
    if (row['target_collection'] === 'none') continue
    const from = pathnameFromUrl(row['legacy_url'])
    if (from === '/') continue
    const to = redirectTargetFromMatrixRow(row)
    if (!to) continue
    if (from === to) continue
    await upsertRedirect(payload, from, to, 'matrix', row['notes'] || '')
    n++
  }

  const { rows: dups } = readCsv(NEWS_DUP_CSV)
  for (const row of dups) {
    const canon = (row['canonical_url'] || '').trim()
    const canonPath = pathnameFromUrl(canon)
    const seg = nouvelleSegment(canon)
    const slug = seg ? hyphenSlugFromNouvelleSegment(seg) : ''
    const target = slug ? `/actualites/${slug}` : '/actualites'
    const variants = (row['variant_urls'] || '').split(';')
    for (const v of variants) {
      const u = v.trim()
      if (!u || u === canon) continue
      const vp = pathnameFromUrl(u)
      if (vp === target) continue
      await upsertRedirect(
        payload,
        vp,
        target,
        'news_duplicate',
        `Groupe ${row['duplicate_group_id'] || ''}`,
      )
      n++
    }
    if (canonPath !== target) {
      await upsertRedirect(payload, canonPath, target, 'news_duplicate', 'Canon vers slug Next')
      n++
    }
  }

  console.log(`[import-redirects] ${n} redirection(s) upsertée(s).`)
  process.exit(0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
