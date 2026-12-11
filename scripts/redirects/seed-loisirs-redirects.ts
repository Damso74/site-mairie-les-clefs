/**
 * Crée ou met à jour les redirections 301 pour la page « Loisirs » :
 *   /page/loisirs → /loisirs   (legacy WordPress, court-circuite /p/loisirs)
 *   /p/loisirs    → /loisirs   (ancienne URL Payload, canonique maintenant)
 *
 * Idempotent : si une entrée existe déjà avec le bon `from`, on ne met à jour
 * que `to` (et `active=true`). Sinon on crée. Pas de duplicate.
 *
 * Après exécution : `npm run redirects:export` pour régénérer la snapshot
 * consommée par `src/middleware.ts`.
 */
import { getScriptPayload } from '../lib/payloadScript'

type RedirectPlan = {
  from: string
  to: string
  notes: string
}

const PLAN: RedirectPlan[] = [
  {
    from: '/page/loisirs',
    to: '/loisirs',
    notes: 'Legacy WordPress → URL courte /loisirs (ex-cible : /p/loisirs).',
  },
  {
    from: '/p/loisirs',
    to: '/loisirs',
    notes: 'Ancienne URL générique /p/ → URL dédiée /loisirs.',
  },
]

async function main() {
  const payload = await getScriptPayload()
  const actions: string[] = []

  for (const plan of PLAN) {
    const found = await payload.find({
      collection: 'redirects',
      where: { from: { equals: plan.from } },
      limit: 1,
      overrideAccess: true,
    })
    const existing = found.docs[0]
    if (existing) {
      if (existing.to === plan.to && existing.active !== false) {
        actions.push(`${plan.from} → ${plan.to} : déjà en place`)
        continue
      }
      await payload.update({
        collection: 'redirects',
        id: existing.id,
        data: {
          to: plan.to,
          active: true,
          permanent: true,
          notes: plan.notes,
        },
        overrideAccess: true,
      })
      actions.push(`${plan.from} → ${plan.to} : mise à jour`)
    } else {
      await payload.create({
        collection: 'redirects',
        data: {
          from: plan.from,
          to: plan.to,
          permanent: true,
          active: true,
          notes: plan.notes,
        },
        overrideAccess: true,
      })
      actions.push(`${plan.from} → ${plan.to} : créée`)
    }
  }

  console.log('[redirects:seed-loisirs]')
  for (const a of actions) console.log('  •', a)
  console.log('\n👉 Pense à exécuter : npm run redirects:export')
  process.exit(0)
}

main().catch((e) => {
  console.error('[redirects:seed-loisirs] ERREUR :', e)
  process.exit(1)
})
