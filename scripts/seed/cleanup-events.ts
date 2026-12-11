/**
 * Nettoyage des événements "fantômes" issus de l'import legacy :
 *   - le hub `agenda-legacy-hub`
 *   - les pages "mois" /agenda/YYYY-MM (slugs comme 2026-03)
 *
 * Ces entrées sont juste des pages de navigation de l'ancien site, sans
 * contenu éditorial. Elles polluent la section "Événements récents" avec
 * des titres du type "Commune des Aravis ... - Mois".
 *
 * Les vrais événements (contenu rédigé dans l'admin) ne sont pas touchés.
 */
import { getScriptPayload } from '../lib/payloadScript'

/** Retourne true si un event est un fantôme à supprimer. */
function isGhost(e: {
  slug: string
  sourceKind?: string | null
  title?: string | null
}): boolean {
  if (e.sourceKind === 'legacy_hub') return true
  if (/^\d{4}-\d{2}$/.test(e.slug)) return true // format "2026-05"
  if ((e.title ?? '').match(/France\s*-\s*Mois\b/i)) return true
  return false
}

async function main() {
  const payload = await getScriptPayload()
  const res = await payload.find({
    collection: 'events',
    limit: 500,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })

  const deletions: Array<{ id: number; slug: string; title: string }> = []
  for (const ev of res.docs) {
    if (isGhost(ev)) {
      await payload.delete({
        collection: 'events',
        id: ev.id,
        overrideAccess: true,
      })
      deletions.push({ id: ev.id, slug: ev.slug, title: ev.title })
      console.log(`  × supprimé  #${ev.id}  ${ev.slug}`)
    }
  }

  console.log(`\n[cleanup-events] ${deletions.length} événement(s) fantôme(s) supprimé(s).`)
  console.log(`[cleanup-events] ${res.docs.length - deletions.length} événement(s) réel(s) conservé(s).`)
  process.exit(0)
}

main().catch((e) => {
  console.error('[cleanup-events] ERREUR :', e)
  process.exit(1)
})
