import { publicPathForPageSlug } from './pageRoutes'
import { hyphenSlugFromNouvelleSegment, nouvelleSegment, pathnameFromUrl } from './urls'

/**
 * Calcule la cible de redirection pour une ligne de matrice (chemins relatifs).
 */
export function redirectTargetFromMatrixRow(row: Record<string, string>): string | null {
  const tc = row['target_collection']
  const st = row['target_subtype'] || ''
  const url = row['legacy_url']
  const p = pathnameFromUrl(url)

  if (tc === 'none' || tc === '') return null
  if (row['legacy_status_code'] !== '200' && row['legacy_status_code'] !== '302') return null

  if (tc === 'homePage' || p === '/page/accueil') return '/'
  if (tc === 'siteSettings' && st === 'contact') return '/contact'

  if (tc === 'pages' && p.startsWith('/page/')) {
    const slug = p.replace(/^\/page\//, '')
    if (slug === 'accueil') return '/'
    return publicPathForPageSlug(slug)
  }

  if (tc === 'procedures' && p.startsWith('/demarche/')) {
    return `/demarches/${p.replace(/^\/demarche\//, '')}`
  }

  if (tc === 'news') {
    if (p.startsWith('/nouvelle/')) {
      const seg = nouvelleSegment(url)
      if (seg) return `/actualites/${hyphenSlugFromNouvelleSegment(seg)}`
    }
    if (p.includes('/page/actualites') || p.includes('/page/nouvelles')) return '/actualites'
    return '/actualites'
  }

  if (tc === 'events') {
    if (p.includes('/page/agenda')) return '/agenda'
    if (p.startsWith('/agenda/')) return `/agenda/${p.replace(/^\/agenda\//, '')}`
    return '/agenda'
  }

  if (tc === 'documents') {
    return '/documents'
  }

  if (tc === 'electedOfficials') {
    if (p === '/page/elus') return '/mairie/elus'
    if (p.startsWith('/elu/')) return `/mairie/elus/${p.replace(/^\/elu\//, '')}`
    return '/mairie/elus'
  }

  if (tc === 'municipalStaff') {
    if (p === '/page/agents-municipaux') return '/mairie/agents'
    if (p.startsWith('/agent/')) return `/mairie/agents/${p.replace(/^\/agent\//, '')}`
    return '/mairie/agents'
  }

  if (tc === 'commissions') {
    if (p.includes('commissions-thematiques')) return '/mairie/commissions'
    if (p.startsWith('/commission/')) return `/mairie/commissions/${p.replace(/^\/commission\//, '')}`
    return '/mairie/commissions'
  }

  if (tc === 'associations') {
    if (p.includes('/page/associations')) return '/associations'
    if (p.startsWith('/association/')) return `/associations/${p.replace(/^\/association\//, '')}`
    return '/associations'
  }

  if (tc === 'media') return '/documents'

  return null
}
