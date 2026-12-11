/**
 * Polissage éditorial final :
 *   - site-settings.openingHours : restructuration propre (était une suite
 *     de paragraphes sans liste, avec "Fermé" orphelin).
 *   - home-page.hero.heading / hero.subheading : remplacement du stub
 *     "Bienvenue aux Clefs / Site en cours de migration".
 *   - home-page.intro : rédaction d'une intro éditoriale sobre de 3
 *     paragraphes (les blocs "highlightBlocks" sont touchés séparément si
 *     utiles plus tard).
 *   - news : nettoyage des chapôs abîmés (entités HTML, ???, ponctuation
 *     coupée) sur les 5 actualités les plus récentes.
 *
 * Idempotent : on écrase toujours les champs ciblés. Si vous avez enrichi
 * manuellement après coup, ne relancez pas ce script sans vérifier.
 */
import { htmlToLexical } from '../lib/htmlToLexical'
import { getScriptPayload } from '../lib/payloadScript'

// -------- site-settings.openingHours --------

const OPENING_HOURS_HTML = [
  '<p><strong>Le secrétariat est ouvert au public :</strong></p>',
  '<ul>',
  '<li>lundi : 14 h 00 – 17 h 30</li>',
  '<li>mardi : 14 h 00 – 17 h 30</li>',
  '<li>jeudi : 14 h 00 – 17 h 30</li>',
  '</ul>',
  '<p><strong>Fermé</strong> le mercredi, le vendredi et le week-end.</p>',
].join('')

// -------- home-page --------

const HERO_HEADING = 'Bienvenue à la mairie des Clefs'
const HERO_SUBHEADING =
  "Informations pratiques, démarches administratives, actualités et vie locale de la commune des Clefs, en Haute-Savoie."

const HOME_INTRO_HTML = [
  "<p>Située à l’entrée des Aravis, à 25 minutes d’Annecy, la commune des Clefs accueille ses habitants et ses visiteurs dans un cadre préservé de moyenne montagne. Ce site rassemble les informations pratiques, les démarches administratives et l’actualité de la vie communale.</p>",
  "<p>Les équipes de la mairie et les élus restent à votre écoute pour toute question. N’hésitez pas à consulter la page <a href=\"/contact\">contact</a> pour les horaires d’accueil et les coordonnées des services, ou à parcourir la rubrique <a href=\"/demarches\">démarches</a> pour trouver rapidement le service dont vous avez besoin.</p>",
].join('')

// -------- news excerpts à nettoyer --------

type NewsFix = { slug: string; excerpt: string }
const NEWS_FIXES: NewsFix[] = [
  {
    slug: '84-20260227-natura2000',
    excerpt:
      "La CCVT a organisé deux animations gratuites en mars dans le cadre du programme Natura 2000, dont une conférence « La biodiversité de nos montagnes » le 10 mars à l’Espace 1.2.3 d’Alex.",
  },
  {
    slug: '26-20260220-broyage-dechets-verts',
    excerpt:
      "Du 2 mars au 29 mai 2026, profitez du service de broyage à domicile pour valoriser vos déchets verts directement chez vous.",
  },
  {
    slug: '83-20260211-route-manigod',
    excerpt:
      "La route de Manigod est rouverte à la circulation depuis le 11 février 2026, 17 h, après une purge et le passage d’un expert.",
  },
  {
    slug: '82-20260204-balades-thermographiques',
    excerpt:
      "Caméra à la main, participez gratuitement à une balade thermographique organisée par la CCVT pour mieux comprendre l’isolation de votre logement.",
  },
  {
    slug: '81-20260115-po-cfmm',
    excerpt:
      "La MFR des Métiers de la Montagne (CFMM) organise une journée portes ouvertes le samedi 31 janvier 2026 de 9 h à 17 h 30.",
  },
]

async function main() {
  const payload = await getScriptPayload()

  // 1. Opening hours
  const settings = (await payload.findGlobal({ slug: 'site-settings' })) as unknown as {
    id: number
  }
  await payload.updateGlobal({
    slug: 'site-settings',
    data: {
      openingHours: htmlToLexical(OPENING_HOURS_HTML),
    } as never,
    overrideAccess: true,
  })
  console.log(`  ✓ site-settings.openingHours : restructuré`)

  // 2. Home page hero + intro
  await payload.updateGlobal({
    slug: 'home-page',
    data: {
      hero: {
        heading: HERO_HEADING,
        subheading: HERO_SUBHEADING,
      },
      intro: htmlToLexical(HOME_INTRO_HTML),
    } as never,
    overrideAccess: true,
  })
  console.log(`  ✓ home-page : hero + intro`)

  // 3. News excerpts
  let newsFixed = 0
  for (const fix of NEWS_FIXES) {
    const res = await payload.find({
      collection: 'news',
      where: { slug: { equals: fix.slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const n = res.docs[0] as unknown as { id: number } | undefined
    if (!n) {
      console.log(`  ? ${fix.slug} : introuvable`)
      continue
    }
    await payload.update({
      collection: 'news',
      id: n.id,
      data: {
        excerpt: fix.excerpt,
        _status: 'published',
      } as never,
      overrideAccess: true,
    })
    newsFixed++
    console.log(`  ✓ ${fix.slug} : chapô nettoyé`)
  }
  console.log(`\n  ${newsFixed} actualité(s) mise(s) à jour.`)

  // Silencer l'avertissement TypeScript sur settings non lu
  void settings

  process.exit(0)
}

main().catch((e) => {
  console.error('[seed-editorial-home] ERREUR :', e)
  process.exit(1)
})
