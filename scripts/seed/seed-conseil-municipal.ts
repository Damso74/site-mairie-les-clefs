/**
 * Crée (ou met à jour) le prochain conseil municipal dans l'agenda et active
 * le bandeau d'alerte global qui pointe vers la fiche.
 *
 * Paramètres par défaut : 23/04/2026 à 20h00, mairie des Clefs, convocation
 * déjà présente dans `media` (filename = 20260423-convocation.pdf).
 *
 * Idempotent : recrée la fiche si absente, la met à jour sinon.
 */
import { htmlToLexical } from '../lib/htmlToLexical'
import { getScriptPayload } from '../lib/payloadScript'

const SLUG = 'conseil-municipal-2026-04-23'
const DATE_START = '2026-04-23T20:00:00.000Z'
const LOCATION = 'Mairie des Clefs'
const CONVOCATION_FILENAME = '20260423-convocation.pdf'

const TITLE = 'Conseil municipal — séance du 23 avril 2026'

const CONTENT_HTML = [
  '<h2>Informations pratiques</h2>',
  "<p>La prochaine séance du conseil municipal des Clefs se tiendra le <strong>jeudi 23 avril 2026 à 20 h 00</strong>, dans la salle du conseil de la mairie.</p>",
  '<h2>Ordre du jour</h2>',
  "<p>L'ordre du jour détaillé est disponible dans la <strong>convocation du maire</strong> ci-dessous.</p>",
  '<h2>Séance publique</h2>',
  '<p>Les séances du conseil municipal sont <strong>publiques</strong>. Les habitants peuvent assister librement aux débats, sans inscription préalable. Un espace est prévu dans la salle.</p>',
  "<p>Merci de respecter le silence pendant les délibérations : le public n'intervient pas dans les échanges du conseil.</p>",
  '<h2>Et après la séance ?</h2>',
  "<p>Le <strong>compte rendu</strong> de la séance est publié sur le site de la mairie dans les jours qui suivent, dans la rubrique <a href=\"/mairie/conseils-municipaux\">Conseils municipaux</a>. Les délibérations y sont consultables individuellement.</p>",
].join('')

async function main() {
  const payload = await getScriptPayload()

  // 1. Retrouver la convocation dans `media`
  const mediaRes = await payload.find({
    collection: 'media',
    where: { filename: { equals: CONVOCATION_FILENAME } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const convocation = mediaRes.docs[0] as unknown as { id: number } | undefined
  if (!convocation) {
    console.log(
      `  ⚠ Convocation "${CONVOCATION_FILENAME}" introuvable dans media — l'événement sera créé sans pièce jointe.`,
    )
  }

  // 2. Créer ou mettre à jour l'événement
  const existing = await payload.find({
    collection: 'events',
    where: { slug: { equals: SLUG } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })

  const data: Record<string, unknown> = {
    title: TITLE,
    slug: SLUG,
    start: DATE_START,
    location: LOCATION,
    content: htmlToLexical(CONTENT_HTML),
    sourceKind: 'editorial',
    _status: 'published',
  }

  if (convocation) {
    data.attachments = [
      {
        file: convocation.id,
        label: 'Convocation du maire — séance du 23 avril 2026',
        description:
          "Ordre du jour complet de la séance, signé par le maire. Ce document vaut convocation officielle des conseillers municipaux.",
      },
    ]
  }

  const doc = existing.docs[0] as unknown as { id: number } | undefined
  if (doc) {
    await payload.update({
      collection: 'events',
      id: doc.id,
      data: data as never,
      overrideAccess: true,
    })
    console.log(`  ✓ ${SLUG} : mis à jour`)
  } else {
    await payload.create({
      collection: 'events',
      data: data as never,
      overrideAccess: true,
    })
    console.log(`  ✓ ${SLUG} : créé`)
  }

  // 3. Activer l'AlertBanner
  await payload.updateGlobal({
    slug: 'alert-banner',
    data: {
      enabled: true,
      severity: 'info',
      message: htmlToLexical(
        '<p>Prochain <strong>conseil municipal</strong> le jeudi 23 avril 2026 à 20 h 00, en mairie. Séance publique, ordre du jour et convocation disponibles sur la fiche.</p>',
      ) as never,
      linkLabel: 'Voir la séance',
      linkHref: `/agenda/${SLUG}`,
    } as never,
    overrideAccess: true,
  })
  console.log('  ✓ alert-banner : activé')

  process.exit(0)
}

main().catch((e) => {
  console.error('[seed-conseil-municipal] ERREUR :', e)
  process.exit(1)
})
