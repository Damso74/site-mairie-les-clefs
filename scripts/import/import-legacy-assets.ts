/**
 * Récupère les images utiles encore disponibles côté legacy et les rattache
 * aux bonnes entrées Payload — UNIQUEMENT si le champ cible est vide.
 *
 * Couvre :
 *  - Home hero (1 image candidate depuis /images/home/...)
 *  - Photos élus (matching par nom)
 *  - Logos associations (matching par slug/titre)
 *
 * Non destructif, idempotent (dedup par `media.legacyUrl`).
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { readCsv } from '../lib/csv'
import { upsertLegacyMedia } from '../lib/legacy-fetch'
import { pickBestMatch } from '../lib/match'
import { getScriptPayload } from '../lib/payloadScript'

const IMAGES_CSV = 'legacy/outputs/image_urls.csv'

type RecoveryItem =
  | { kind: 'home-hero'; url: string; mediaId?: number; action: 'set' | 'kept' | 'failed'; detail?: string }
  | { kind: 'site-logo'; url: string; mediaId?: number; action: 'set' | 'kept' | 'failed'; detail?: string }
  | { kind: 'elu'; url: string; slug: string; name: string; mediaId?: number; action: 'set' | 'kept' | 'failed' | 'no-match'; score?: number; detail?: string }
  | { kind: 'association'; url: string; slug: string; title: string; mediaId?: number; action: 'set' | 'kept' | 'failed' | 'no-match' | 'skipped-generic'; score?: number; detail?: string }

function loadImageUrls(): string[] {
  const { rows } = readCsv(IMAGES_CSV)
  return rows.map((r) => r['url']).filter((u): u is string => typeof u === 'string' && u.length > 0)
}

function filter(prefix: string, urls: string[]): string[] {
  return urls.filter((u) => {
    try {
      return new URL(u).pathname.startsWith(prefix)
    } catch {
      return false
    }
  })
}

/** URLs candidates pour le logo/blason de la commune, par ordre de préférence. */
const LOGO_CANDIDATES = [
  'https://www.mairiedesclefs.fr/source/design/lesclefs-blason.png',
  'https://www.mairiedesclefs.fr/images/design/main-logo-big.png',
  'https://www.mairiedesclefs.fr/images/design/main-logo.png',
] as const

async function handleSiteLogo(
  payload: Awaited<ReturnType<typeof getScriptPayload>>,
  items: RecoveryItem[],
) {
  const settings = await payload.findGlobal({ slug: 'site-settings' })
  if (settings?.logo) {
    items.push({
      kind: 'site-logo',
      url: '(n/a)',
      action: 'kept',
      detail: 'logo déjà défini',
    })
    return
  }
  for (const candidate of LOGO_CANDIDATES) {
    const media = await upsertLegacyMedia(
      payload,
      candidate,
      'Blason de la commune des Clefs',
    )
    if (!media) continue
    await payload.updateGlobal({
      slug: 'site-settings',
      data: { logo: media.id },
      overrideAccess: true,
    })
    items.push({ kind: 'site-logo', url: candidate, mediaId: media.id, action: 'set' })
    return
  }
  items.push({
    kind: 'site-logo',
    url: '(none)',
    action: 'failed',
    detail: 'aucun candidat legacy accessible',
  })
}

async function handleHomeHero(
  payload: Awaited<ReturnType<typeof getScriptPayload>>,
  homeUrls: string[],
  items: RecoveryItem[],
) {
  const home = await payload.findGlobal({ slug: 'home-page' })
  const hero = home?.hero
  const current = hero && typeof hero === 'object' && 'image' in hero ? hero.image : null
  if (current) {
    // Déjà une image → on ne touche à rien (même règle pour tous les champs).
    items.push({
      kind: 'home-hero',
      url: '(n/a)',
      action: 'kept',
      detail: 'hero.image déjà défini',
    })
    return
  }
  // Candidat : on prend le premier `lesclefs*.jpg` qui décrit la commune.
  const candidate =
    homeUrls.find((u) => /lesclefs\d*\.jpe?g$/i.test(u)) ?? homeUrls[0]
  if (!candidate) {
    items.push({ kind: 'home-hero', url: '(none)', action: 'failed', detail: 'aucune image home dispo' })
    return
  }
  const media = await upsertLegacyMedia(payload, candidate, 'Les Clefs — vue de la commune')
  if (!media) {
    items.push({ kind: 'home-hero', url: candidate, action: 'failed', detail: 'fetch échoué' })
    return
  }
  await payload.updateGlobal({
    slug: 'home-page',
    data: {
      hero: {
        ...(hero && typeof hero === 'object' ? hero : {}),
        image: media.id,
      },
    },
    overrideAccess: true,
  })
  items.push({ kind: 'home-hero', url: candidate, mediaId: media.id, action: 'set' })
}

async function handleElus(
  payload: Awaited<ReturnType<typeof getScriptPayload>>,
  elusUrls: string[],
  items: RecoveryItem[],
) {
  const elus = await payload.find({
    collection: 'elected-officials',
    limit: 200,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })

  for (const elu of elus.docs) {
    if (elu.photo) {
      items.push({
        kind: 'elu',
        slug: elu.slug,
        name: elu.name,
        url: '(n/a)',
        action: 'kept',
        detail: 'photo déjà définie',
      })
      continue
    }
    // Matching sur le nom de fichier vs le nom de l'élu.
    const best = pickBestMatch(elu.name, elusUrls, (u) => path.basename(new URL(u).pathname, path.extname(new URL(u).pathname)), 0.5)
    if (!best) {
      items.push({ kind: 'elu', slug: elu.slug, name: elu.name, url: '(none)', action: 'no-match' })
      continue
    }
    const media = await upsertLegacyMedia(payload, best.match, `Photo de ${elu.name}`)
    if (!media) {
      items.push({
        kind: 'elu',
        slug: elu.slug,
        name: elu.name,
        url: best.match,
        action: 'failed',
        score: best.score,
        detail: 'fetch échoué',
      })
      continue
    }
    await payload.update({
      collection: 'elected-officials',
      id: elu.id,
      data: { photo: media.id },
      overrideAccess: true,
    })
    items.push({
      kind: 'elu',
      slug: elu.slug,
      name: elu.name,
      url: best.match,
      mediaId: media.id,
      action: 'set',
      score: best.score,
    })
  }
}

async function handleAssociations(
  payload: Awaited<ReturnType<typeof getScriptPayload>>,
  assoUrls: string[],
  items: RecoveryItem[],
) {
  // On ignore les fichiers génériques (base-assos.jpg, etc.).
  const GENERIC = new Set(['base-assos'])
  const useful = assoUrls.filter((u) => {
    const base = path.basename(new URL(u).pathname, path.extname(new URL(u).pathname))
    return !GENERIC.has(base.toLowerCase())
  })

  const assos = await payload.find({
    collection: 'associations',
    limit: 200,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })

  for (const a of assos.docs) {
    if (a.logo) {
      items.push({
        kind: 'association',
        slug: a.slug,
        title: a.title,
        url: '(n/a)',
        action: 'kept',
        detail: 'logo déjà défini',
      })
      continue
    }
    // Matching : compare tokens du slug + titre à ceux du nom de fichier.
    const searchKey = `${a.slug} ${a.title}`
    const best = pickBestMatch(
      searchKey,
      useful,
      (u) => path.basename(new URL(u).pathname, path.extname(new URL(u).pathname)),
      0.5,
    )
    if (!best) {
      items.push({
        kind: 'association',
        slug: a.slug,
        title: a.title,
        url: '(none)',
        action: 'no-match',
      })
      continue
    }
    const media = await upsertLegacyMedia(payload, best.match, `Logo — ${a.title}`)
    if (!media) {
      items.push({
        kind: 'association',
        slug: a.slug,
        title: a.title,
        url: best.match,
        action: 'failed',
        score: best.score,
        detail: 'fetch échoué',
      })
      continue
    }
    await payload.update({
      collection: 'associations',
      id: a.id,
      data: { logo: media.id },
      overrideAccess: true,
    })
    items.push({
      kind: 'association',
      slug: a.slug,
      title: a.title,
      url: best.match,
      mediaId: media.id,
      action: 'set',
      score: best.score,
    })
  }
}

async function main() {
  const payload = await getScriptPayload()
  const urls = loadImageUrls()
  const homeUrls = filter('/images/home/', urls)
  const elusUrls = filter('/images/elus/', urls)
  const assoUrls = filter('/images/associations/', urls)

  console.log(
    `[import-legacy-assets] home=${homeUrls.length}, élus=${elusUrls.length}, assos=${assoUrls.length}`,
  )

  const items: RecoveryItem[] = []
  await handleSiteLogo(payload, items)
  await handleHomeHero(payload, homeUrls, items)
  await handleElus(payload, elusUrls, items)
  await handleAssociations(payload, assoUrls, items)

  const byAction = items.reduce<Record<string, number>>((acc, it) => {
    acc[it.action] = (acc[it.action] ?? 0) + 1
    return acc
  }, {})
  console.log('[import-legacy-assets] Récap :', byAction)

  const report = {
    at: new Date().toISOString(),
    counts: {
      homeUrls: homeUrls.length,
      elusUrls: elusUrls.length,
      assoUrls: assoUrls.length,
    },
    byAction,
    items,
  }
  const out = path.join('docs', 'legacy-recovery-report.assets.json')
  await mkdir(path.dirname(out), { recursive: true })
  await writeFile(out, JSON.stringify(report, null, 2), 'utf8')
  console.log(`[import-legacy-assets] Rapport → ${out}`)

  process.exit(0)
}

main().catch((e) => {
  console.error('[import-legacy-assets] ERREUR :', e)
  process.exit(1)
})
