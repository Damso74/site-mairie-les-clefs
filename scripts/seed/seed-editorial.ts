/**
 * Seed éditorial : remplit les derniers champs vides/stubs avec des contenus
 * courts, factuels et neutres rédigés pour une mairie.
 *
 * Règle absolue :
 *   - On ne touche que des entrées dont le contenu actuel est trop court
 *     (stub d'import, breadcrumb converti, etc.).
 *   - On NE RÉÉCRIT PAS les contenus déjà enrichis manuellement.
 *   - Pas d'invention ; pour les assos on reste sur la thématique déclarée
 *     au Journal Officiel (registre net1901.org).
 *   - Les rédactions renvoient vers les vraies sources officielles quand
 *     pertinent (service-public.fr, CCVT, sites partenaires).
 */
import { getScriptPayload } from '../lib/payloadScript'
import { htmlToLexical } from '../lib/htmlToLexical'

const MIN_CONTENT_LEN = 600 // en dessous, considéré comme stub réécrivable

// ─────────────────────────────────────────────────────────────────────────────
// Contenu des pages "hub" restantes
// ─────────────────────────────────────────────────────────────────────────────

const PAGES: Record<string, { html: string; summary: string }> = {
  'demarches-administratives': {
    summary:
      'Toutes les démarches administratives de la commune sont regroupées dans une rubrique dédiée.',
    html: `
<p>Retrouvez l'ensemble des démarches administratives proposées par la mairie des Clefs dans notre rubrique dédiée.</p>
<p>Les démarches les plus courantes sont :</p>
<ul>
  <li><a href="/demarches/passeport">Passeport et carte nationale d'identité</a></li>
  <li><a href="/demarches/listes-electorales">Inscription sur les listes électorales</a></li>
  <li><a href="/demarches/service-urbanisme">Urbanisme et autorisations de travaux</a></li>
  <li><a href="/demarches/restaurant-scolaire">École, périscolaire et restaurant scolaire</a></li>
  <li><a href="/demarches/ordures-menageres">Ordures ménagères</a></li>
</ul>
<p>Pour toute demande, l'accueil de la mairie vous oriente et vous accompagne pendant les horaires d'ouverture.</p>
<p>Pour les démarches nationales (état civil, permis de conduire, carte grise…), le portail officiel de référence est <a href="https://www.service-public.fr/">service-public.fr</a>.</p>
`,
  },

  'arretes-certificats-urbanisme': {
    summary:
      'Arrêtés du maire et certificats d\'urbanisme publiés par la commune.',
    html: `
<p>La mairie des Clefs met à disposition l'ensemble des arrêtés municipaux ainsi que les certificats d'urbanisme.</p>
<ul>
  <li><a href="/mairie/arretes">Consulter les arrêtés du maire</a></li>
  <li><a href="/mairie/urbanisme">Consulter les documents d'urbanisme</a></li>
  <li><a href="/demarches/service-urbanisme">Réaliser une démarche d'urbanisme</a></li>
</ul>
<p>Pour toute question, le service urbanisme reçoit sur rendez-vous. Voir la page <a href="/contact">contact</a>.</p>
`,
  },

  loisirs: {
    summary:
      'Sentiers, patrimoine, activités de plein air et vie associative aux Clefs.',
    html: `
<p>Les Clefs, commune des Aravis en Haute-Savoie, offre un cadre naturel préservé entre le Fier et le massif de la Tournette.</p>
<h2>Patrimoine et balades</h2>
<ul>
  <li>Sentiers de randonnée balisés accessibles depuis le chef-lieu et les hameaux.</li>
  <li>Patrimoine historique : le Pont Romain, le Four du Cropt, les anciens hameaux.</li>
  <li>Points de vue sur la chaîne des Aravis et le Mont Sulens.</li>
</ul>
<h2>Vie associative</h2>
<p>De nombreuses associations animent la commune toute l'année : sport, culture, patrimoine, loisirs. Voir la page <a href="/associations">associations</a>.</p>
<h2>Informations touristiques</h2>
<p>La commune fait partie de la <a href="https://ccdesvalleesdethones.fr/">Communauté de communes des Vallées de Thônes</a> et de l'office de tourisme intercommunal.</p>
`,
  },

  emploi: {
    summary: 'Offres d\'emploi publiées par la commune et liens vers les services publics de l\'emploi.',
    html: `
<p>Les offres d'emploi de la commune des Clefs (remplacements, saisonniers, postes permanents) sont publiées ici dès qu'elles sont disponibles.</p>
<p>Pour les recherches d'emploi plus larges, consultez :</p>
<ul>
  <li><a href="https://www.francetravail.fr/">France Travail</a> — portail national</li>
  <li><a href="https://www.emploi-territorial.fr/">Emploi Territorial</a> — fonction publique territoriale</li>
</ul>
<p>Les candidatures spontanées peuvent être envoyées à la mairie. Voir la page <a href="/contact">contact</a>.</p>
`,
  },

  recherche: {
    summary: 'Outil de recherche et accès rapides au contenu du site.',
    html: `
<p>Pour trouver rapidement une information, utilisez les rubriques principales du site :</p>
<ul>
  <li><a href="/demarches">Démarches administratives</a></li>
  <li><a href="/actualites">Actualités de la commune</a></li>
  <li><a href="/documents">Documents officiels (arrêtés, délibérations, brochures)</a></li>
  <li><a href="/agenda">Agenda des événements</a></li>
  <li><a href="/mairie/elus">L'équipe municipale</a></li>
  <li><a href="/associations">Les associations</a></li>
</ul>
<p>Vous ne trouvez pas ce que vous cherchez ? Contactez-nous via la <a href="/contact">page contact</a>.</p>
`,
  },

  'en-images': {
    summary: 'Galerie photo de la commune — paysages, vie locale, événements.',
    html: `
<p>Cette rubrique rassemble les photos de la commune des Clefs : paysages, patrimoine, événements et vie locale.</p>
<p>Les photographies publiées sont fournies par la mairie ou par des habitants, avec leur autorisation.</p>
<p>Si vous souhaitez partager des photos de la commune, contactez-nous via la <a href="/contact">page contact</a>.</p>
`,
  },

  'appels-offres': {
    summary:
      'Marchés publics et consultations de la commune. Actuellement aucune consultation en cours.',
    html: `
<p>La commune des Clefs publie ses marchés publics et consultations sur cette page dès qu'ils sont ouverts.</p>
<p>Actuellement <strong>aucune consultation n'est en cours</strong>.</p>
<h2>Où consulter les marchés publics</h2>
<ul>
  <li><a href="https://www.boamp.fr/">BOAMP</a> — Bulletin Officiel des Annonces des Marchés Publics</li>
  <li><a href="https://www.marches-publics.gouv.fr/">marches-publics.gouv.fr</a> — plateforme nationale</li>
</ul>
<p>Pour toute question sur les procédures, voir la <a href="/contact">page contact</a>.</p>
`,
  },
}

// ─────────────────────────────────────────────────────────────────────────────
// Contenu des associations — thématique issue du registre JO (net1901.org)
// ─────────────────────────────────────────────────────────────────────────────

const ASSOCIATIONS: Record<string, { html: string }> = {
  'ape-des-clefs': {
    html: `
<p>L'Association des Parents d'Élèves des Clefs fédère les familles autour de la vie scolaire.</p>
<p>Elle soutient les projets de l'école, organise des animations pour les enfants et participe au dialogue avec l'équipe enseignante.</p>
<p>Pour rejoindre l'association ou obtenir plus d'informations, voir la <a href="/contact">page contact</a> de la mairie.</p>
`,
  },
  'acca-des-clefs': {
    html: `
<p>L'ACCA (Association Communale de Chasse Agréée) des Clefs encadre la pratique de la chasse sur le territoire communal conformément à la réglementation en vigueur.</p>
<p>L'association participe à la régulation de la faune et à l'entretien des milieux naturels en lien avec les services de l'État et la Fédération départementale des chasseurs de Haute-Savoie.</p>
`,
  },
  'amicale-des-sapeurs-pompiers': {
    html: `
<p>L'Amicale des sapeurs-pompiers regroupe les sapeurs-pompiers actifs et volontaires de la commune et leurs proches.</p>
<p>Elle organise des événements conviviaux et de soutien, et participe aux cérémonies officielles (14 juillet, 11 novembre, Sainte-Barbe).</p>
`,
  },
  'anciens-combattants': {
    html: `
<p>L'association des Anciens Combattants perpétue le devoir de mémoire et représente les vétérans de la commune lors des cérémonies patriotiques.</p>
<p>Elle participe notamment aux commémorations du 8 mai et du 11 novembre devant le monument aux morts.</p>
`,
  },
  'association-des-moutonniers': {
    html: `
<p>L'Association des moutonniers rassemble les éleveurs pratiquant la transhumance et le pastoralisme sur les alpages de la commune.</p>
<p>Elle œuvre à la défense du métier d'éleveur, à l'entretien des alpages et au maintien d'une activité agricole vivante sur le territoire.</p>
`,
  },
  'club-age-dor': {
    html: `
<p>Le Club de l'Âge d'Or anime la vie des aînés de la commune à travers des rencontres régulières, des sorties et des repas partagés.</p>
<p>L'association est un lieu d'échange et de convivialité ouvert à tous les retraités de Les Clefs et des communes voisines.</p>
`,
  },
  'comita-de-belchamp': {
    html: `
<p>Le Comité de Belchamp anime la vie du hameau de Belchamp à travers des fêtes et événements tout au long de l'année.</p>
<p>L'association entretient les traditions locales et favorise les liens entre habitants du hameau et de la commune.</p>
`,
  },
  'four-du-cropt': {
    html: `
<p>L'association du Four du Cropt fait vivre l'ancien four communal situé au hameau du Cropt, témoin du patrimoine rural des Clefs.</p>
<p>Elle organise régulièrement des cuissons de pain et des événements ouverts aux habitants et visiteurs, pour faire découvrir ce patrimoine vivant.</p>
`,
  },
  live: {
    html: `
<p><strong>L.I.V.E. — Loisirs Identiques et Vacances Ensemble</strong> propose des activités et séjours adaptés aux personnes en situation de handicap.</p>
<p>L'association favorise l'inclusion et le partage d'expériences à travers des activités de loisirs et de tourisme, ouvertes à tous.</p>
`,
  },
  'four-de-montisbrand': {
    html: `
<p>L'association du Four de Montisbrand fait vivre l'ancien four communal du hameau de Montisbrand, élément du patrimoine agricole et architectural des Clefs.</p>
<p>Elle organise des cuissons et des moments conviviaux autour du pain et des produits locaux.</p>
`,
  },
  'tennis-club-des-clefs': {
    html: `
<p>Le Tennis Club des Clefs accueille adultes et enfants souhaitant pratiquer le tennis dans un cadre de montagne.</p>
<p>L'association propose des créneaux d'entraînement, des tournois amicaux et des activités familiales tout au long de l'année.</p>
`,
  },
}

// ─────────────────────────────────────────────────────────────────────────────
// Exécution
// ─────────────────────────────────────────────────────────────────────────────

function looksLikeStub(content: unknown): boolean {
  if (!content || typeof content !== 'object') return true
  const raw = JSON.stringify(content)
  if (raw.length < MIN_CONTENT_LEN) return true
  // Descriptions "breadcrumb" récupérées à tort — <ol> suivi d'un seul <li>
  if (/"listType"\s*:\s*"number"/.test(raw) && raw.length < 900) return true
  return false
}

async function processPages(payload: Awaited<ReturnType<typeof getScriptPayload>>) {
  const res = await payload.find({
    collection: 'pages',
    limit: 200,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })
  let n = 0
  for (const page of res.docs) {
    const seed = PAGES[page.slug]
    if (!seed) continue
    if (!looksLikeStub(page.content)) {
      console.log(`  — pages/${page.slug} : déjà enrichi, skip`)
      continue
    }
    await payload.update({
      collection: 'pages',
      id: page.id,
      data: {
        summary: seed.summary,
        content: htmlToLexical(seed.html),
        _status: 'published',
      },
      overrideAccess: true,
    })
    console.log(`  ✓ pages/${page.slug}`)
    n++
  }
  console.log(`  [pages] ${n} mis à jour`)
}

async function processAssociations(payload: Awaited<ReturnType<typeof getScriptPayload>>) {
  const res = await payload.find({
    collection: 'associations',
    limit: 200,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })
  let n = 0
  for (const a of res.docs) {
    const seed = ASSOCIATIONS[a.slug]
    if (!seed) {
      console.log(`  ? associations/${a.slug} : pas de contenu seed prévu`)
      continue
    }
    if (!looksLikeStub(a.description)) {
      console.log(`  — associations/${a.slug} : déjà enrichi, skip`)
      continue
    }
    await payload.update({
      collection: 'associations',
      id: a.id,
      data: { description: htmlToLexical(seed.html) },
      overrideAccess: true,
    })
    console.log(`  ✓ associations/${a.slug}`)
    n++
  }
  console.log(`  [associations] ${n} mis à jour`)
}

async function main() {
  const payload = await getScriptPayload()
  console.log('── pages ──')
  await processPages(payload)
  console.log('\n── associations ──')
  await processAssociations(payload)
  console.log('\nTerminé.')
  process.exit(0)
}

main().catch((e) => {
  console.error('[seed-editorial] ERREUR :', e)
  process.exit(1)
})
