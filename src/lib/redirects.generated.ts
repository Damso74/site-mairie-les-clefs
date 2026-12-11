/**
 * Snapshot générée par `npm run redirects:export` — NE PAS ÉDITER À LA MAIN.
 * Source : collection Payload `redirects` (active = true).
 * Utilisée par `middleware.ts` pour appliquer les redirections au runtime
 * sans requête DB (compatible Edge, rapide, résilient).
 */
export type RedirectEntry = {
  from: string
  to: string
  permanent: boolean
}

export const REDIRECTS: ReadonlyArray<RedirectEntry> = [
  {
    "from": "/agent/1",
    "to": "/mairie/agents/1",
    "permanent": true
  },
  {
    "from": "/agent/10",
    "to": "/mairie/agents/10",
    "permanent": true
  },
  {
    "from": "/agent/11",
    "to": "/mairie/agents/11",
    "permanent": true
  },
  {
    "from": "/agent/2",
    "to": "/mairie/agents/2",
    "permanent": true
  },
  {
    "from": "/agent/3",
    "to": "/mairie/agents/3",
    "permanent": true
  },
  {
    "from": "/agent/5",
    "to": "/mairie/agents/5",
    "permanent": true
  },
  {
    "from": "/agent/7",
    "to": "/mairie/agents/7",
    "permanent": true
  },
  {
    "from": "/agent/8",
    "to": "/mairie/agents/8",
    "permanent": true
  },
  {
    "from": "/agent/9",
    "to": "/mairie/agents/9",
    "permanent": true
  },
  {
    "from": "/association/acca-des-clefs",
    "to": "/associations/acca-des-clefs",
    "permanent": true
  },
  {
    "from": "/association/amicale-des-sapeurs-pompiers",
    "to": "/associations/amicale-des-sapeurs-pompiers",
    "permanent": true
  },
  {
    "from": "/association/anciens-combattants",
    "to": "/associations/anciens-combattants",
    "permanent": true
  },
  {
    "from": "/association/ape-des-clefs",
    "to": "/associations/ape-des-clefs",
    "permanent": true
  },
  {
    "from": "/association/association-des-moutonniers",
    "to": "/associations/association-des-moutonniers",
    "permanent": true
  },
  {
    "from": "/association/club-age-dor",
    "to": "/associations/club-age-dor",
    "permanent": true
  },
  {
    "from": "/association/comita-de-belchamp",
    "to": "/associations/comita-de-belchamp",
    "permanent": true
  },
  {
    "from": "/association/four-de-montisbrand",
    "to": "/associations/four-de-montisbrand",
    "permanent": true
  },
  {
    "from": "/association/four-du-cropt",
    "to": "/associations/four-du-cropt",
    "permanent": true
  },
  {
    "from": "/association/live",
    "to": "/associations/live",
    "permanent": true
  },
  {
    "from": "/association/tennis-club-des-clefs",
    "to": "/associations/tennis-club-des-clefs",
    "permanent": true
  },
  {
    "from": "/brochure/clefs-info-2",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/brochure/clefs-info-3",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/brochure/clefs-info-4",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/brochure/clefs-info-5",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/brochure/clefs-info-6",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/brochure/clefs-info-7",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/commission/agriculture-environnement-pastoralisme",
    "to": "/mairie/commissions/agriculture-environnement-pastoralisme",
    "permanent": true
  },
  {
    "from": "/commission/appel-offres",
    "to": "/mairie/commissions/appel-offres",
    "permanent": true
  },
  {
    "from": "/commission/association-communes-forestieres-haute-savoie",
    "to": "/mairie/commissions/association-communes-forestieres-haute-savoie",
    "permanent": true
  },
  {
    "from": "/commission/association-communes-forestieres-serraval",
    "to": "/mairie/commissions/association-communes-forestieres-serraval",
    "permanent": true
  },
  {
    "from": "/commission/batiments",
    "to": "/mairie/commissions/batiments",
    "permanent": true
  },
  {
    "from": "/commission/ccas",
    "to": "/mairie/commissions/ccas",
    "permanent": true
  },
  {
    "from": "/commission/ccvt",
    "to": "/mairie/commissions/ccvt",
    "permanent": true
  },
  {
    "from": "/commission/communication",
    "to": "/mairie/commissions/communication",
    "permanent": true
  },
  {
    "from": "/commission/correspondant-defense",
    "to": "/mairie/commissions/correspondant-defense",
    "permanent": true
  },
  {
    "from": "/commission/dechets",
    "to": "/mairie/commissions/dechets",
    "permanent": true
  },
  {
    "from": "/commission/finances",
    "to": "/mairie/commissions/finances",
    "permanent": true
  },
  {
    "from": "/commission/forets",
    "to": "/mairie/commissions/forets",
    "permanent": true
  },
  {
    "from": "/commission/liste-electorale",
    "to": "/mairie/commissions/liste-electorale",
    "permanent": true
  },
  {
    "from": "/commission/o-des-aravis",
    "to": "/mairie/commissions/o-des-aravis",
    "permanent": true
  },
  {
    "from": "/commission/office-tourisme",
    "to": "/mairie/commissions/office-tourisme",
    "permanent": true
  },
  {
    "from": "/commission/routes",
    "to": "/mairie/commissions/routes",
    "permanent": true
  },
  {
    "from": "/commission/scolaire",
    "to": "/mairie/commissions/scolaire",
    "permanent": true
  },
  {
    "from": "/commission/securite",
    "to": "/mairie/commissions/securite",
    "permanent": true
  },
  {
    "from": "/commission/sentiers",
    "to": "/mairie/commissions/sentiers",
    "permanent": true
  },
  {
    "from": "/commission/sia",
    "to": "/mairie/commissions/sia",
    "permanent": true
  },
  {
    "from": "/commission/siev",
    "to": "/mairie/commissions/siev",
    "permanent": true
  },
  {
    "from": "/commission/transports",
    "to": "/mairie/commissions/transports",
    "permanent": true
  },
  {
    "from": "/commission/urbanisme",
    "to": "/mairie/commissions/urbanisme",
    "permanent": true
  },
  {
    "from": "/conseil/2022-06-30",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2022-09-26",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2022-12-14",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2023-02-02",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2023-02-13",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2023-02-28",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2023-04-05",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2023-05-04",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2023-06-15",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2023-09-14",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2023-10-26",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2023-12-07",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2024-01-18",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2024-02-22",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2024-04-11",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2024-04-25",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2024-06-18",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2024-09-19",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2024-11-07",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2024-12-16",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2025-03-13",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2025-04-10",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2025-05-22",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2025-07-10",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2025-09-25",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2025-11-06",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2025-12-15",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2026-02-26",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2026-03-20",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/conseil/2026-04-23",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/demarche/ape",
    "to": "/demarches/ape",
    "permanent": true
  },
  {
    "from": "/demarche/assistantes-sociales",
    "to": "/demarches/assistantes-sociales",
    "permanent": true
  },
  {
    "from": "/demarche/carte-nationale-identite",
    "to": "/demarches/carte-nationale-identite",
    "permanent": true
  },
  {
    "from": "/demarche/creche",
    "to": "/demarches/creche",
    "permanent": true
  },
  {
    "from": "/demarche/dematerialisation-urbanisme",
    "to": "/demarches/dematerialisation-urbanisme",
    "permanent": true
  },
  {
    "from": "/demarche/ecole",
    "to": "/demarches/ecole",
    "permanent": true
  },
  {
    "from": "/demarche/listes-electorales",
    "to": "/demarches/listes-electorales",
    "permanent": true
  },
  {
    "from": "/demarche/location-salle-fetes",
    "to": "/demarches/location-salle-fetes",
    "permanent": true
  },
  {
    "from": "/demarche/location-salle-polyvalente",
    "to": "/demarches/location-salle-polyvalente",
    "permanent": true
  },
  {
    "from": "/demarche/o-des-aravis",
    "to": "/demarches/o-des-aravis",
    "permanent": true
  },
  {
    "from": "/demarche/ordures-menageres",
    "to": "/demarches/ordures-menageres",
    "permanent": true
  },
  {
    "from": "/demarche/passeport",
    "to": "/demarches/passeport",
    "permanent": true
  },
  {
    "from": "/demarche/periscolaire",
    "to": "/demarches/periscolaire",
    "permanent": true
  },
  {
    "from": "/demarche/restaurant-scolaire",
    "to": "/demarches/restaurant-scolaire",
    "permanent": true
  },
  {
    "from": "/demarche/ret",
    "to": "/demarches/ret",
    "permanent": true
  },
  {
    "from": "/demarche/rpe",
    "to": "/demarches/rpe",
    "permanent": true
  },
  {
    "from": "/demarche/service-urbanisme",
    "to": "/demarches/service-urbanisme",
    "permanent": true
  },
  {
    "from": "/demarche/sia-fier-et-nom",
    "to": "/demarches/sia-fier-et-nom",
    "permanent": true
  },
  {
    "from": "/demarche/transport-scolaire",
    "to": "/demarches/transport-scolaire",
    "permanent": true
  },
  {
    "from": "/elu/1",
    "to": "/mairie/elus/1",
    "permanent": true
  },
  {
    "from": "/elu/2",
    "to": "/mairie/elus/2",
    "permanent": true
  },
  {
    "from": "/elu/3",
    "to": "/mairie/elus/3",
    "permanent": true
  },
  {
    "from": "/elu/4",
    "to": "/mairie/elus/4",
    "permanent": true
  },
  {
    "from": "/elu/5",
    "to": "/mairie/elus/5",
    "permanent": true
  },
  {
    "from": "/elu/6",
    "to": "/mairie/elus/6",
    "permanent": true
  },
  {
    "from": "/images/associations/ape.jpg",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/images/associations/base-assos.jpg",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/images/associations/live.jpg",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/images/design/main-logo-big.png",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/images/design/main-logo.png",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/images/elus/lesclefs-elodie-corbineau.jpg",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/images/elus/lesclefs-florence-meyzie.jpg",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/images/elus/lesclefs-frederic-perrissin-fabert.jpg",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/images/elus/lesclefs-sebastien-briand.jpg",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/images/elus/lesclefs-xavier-albanel.jpg",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/images/home/bus.jpg",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/images/home/lesclefs1.jpg",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/images/home/lesclefs3.jpg",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/nouvelle/10_20250926_alerte-secheresse",
    "to": "/actualites/10-20250926-alerte-secheresse",
    "permanent": true
  },
  {
    "from": "/nouvelle/11_20230707_arrete-incendies",
    "to": "/actualites/11-20230707-arrete-incendies",
    "permanent": true
  },
  {
    "from": "/nouvelle/12_20230811_aides-bonus-velo",
    "to": "/actualites/12-20230811-aides-bonus-velo",
    "permanent": true
  },
  {
    "from": "/nouvelle/13_20230621_circulation-mai-juin",
    "to": "/actualites/13-20230621-circulation-mai-juin",
    "permanent": true
  },
  {
    "from": "/nouvelle/14_20230923_un-dimanche-a-la-chasse",
    "to": "/actualites/14-20230923-un-dimanche-a-la-chasse",
    "permanent": true
  },
  {
    "from": "/nouvelle/15_20230923_region-transport",
    "to": "/actualites/15-20230923-region-transport",
    "permanent": true
  },
  {
    "from": "/nouvelle/16_20230930_hsre",
    "to": "/actualites/16-20230930-hsre",
    "permanent": true
  },
  {
    "from": "/nouvelle/17_20240921_octobrerose",
    "to": "/actualites/17-20240921-octobrerose",
    "permanent": true
  },
  {
    "from": "/nouvelle/18_20231023_circulation-octobre",
    "to": "/actualites/18-20231023-circulation-octobre",
    "permanent": true
  },
  {
    "from": "/nouvelle/19_20231107_circulation-novembre",
    "to": "/actualites/19-20231107-circulation-novembre",
    "permanent": true
  },
  {
    "from": "/nouvelle/20_20231211_monoxyde-de-carbone",
    "to": "/actualites/20-20231211-monoxyde-de-carbone",
    "permanent": true
  },
  {
    "from": "/nouvelle/21_20240104_voeux-2024",
    "to": "/actualites/21-20240104-voeux-2024",
    "permanent": true
  },
  {
    "from": "/nouvelle/22_20240104_securite-bus",
    "to": "/actualites/22-20240104-securite-bus",
    "permanent": true
  },
  {
    "from": "/nouvelle/23_20240104_navettes-hiver",
    "to": "/actualites/23-20240104-navettes-hiver",
    "permanent": true
  },
  {
    "from": "/nouvelle/24_20240114_recensement",
    "to": "/actualites/24-20240114-recensement",
    "permanent": true
  },
  {
    "from": "/nouvelle/25_20240114_pcs",
    "to": "/actualites/25-20240114-pcs",
    "permanent": true
  },
  {
    "from": "/nouvelle/26_20260220_broyage-dechets-verts",
    "to": "/actualites/26-20260220-broyage-dechets-verts",
    "permanent": true
  },
  {
    "from": "/nouvelle/26-20260220-broyage-dechets-verts",
    "to": "/actualites/26-20260220-broyage-dechets-verts",
    "permanent": true
  },
  {
    "from": "/nouvelle/27_20240306_consultations-journee-droits-femmes",
    "to": "/actualites/27-20240306-consultations-journee-droits-femmes",
    "permanent": true
  },
  {
    "from": "/nouvelle/28_20240322_brulage-vegetaux",
    "to": "/actualites/28-20240322-brulage-vegetaux",
    "permanent": true
  },
  {
    "from": "/nouvelle/29_20250416_journee-fiscalistes",
    "to": "/actualites/29-20250416-journee-fiscalistes",
    "permanent": true
  },
  {
    "from": "/nouvelle/30_20240606_criterium2024",
    "to": "/actualites/30-20240606-criterium2024",
    "permanent": true
  },
  {
    "from": "/nouvelle/31_20240606_vote-europeennes",
    "to": "/actualites/31-20240606-vote-europeennes",
    "permanent": true
  },
  {
    "from": "/nouvelle/32_20240606_extincteurs",
    "to": "/actualites/32-20240606-extincteurs",
    "permanent": true
  },
  {
    "from": "/nouvelle/33_20240620_fermeture-mairie",
    "to": "/actualites/33-20240620-fermeture-mairie",
    "permanent": true
  },
  {
    "from": "/nouvelle/34_20240921_travaux",
    "to": "/actualites/34-20240921-travaux",
    "permanent": true
  },
  {
    "from": "/nouvelle/35_20240925_mobilites",
    "to": "/actualites/35-20240925-mobilites",
    "permanent": true
  },
  {
    "from": "/nouvelle/36_20241025_appartement",
    "to": "/actualites/36-20241025-appartement",
    "permanent": true
  },
  {
    "from": "/nouvelle/37_20241123_y62",
    "to": "/actualites/37-20241123-y62",
    "permanent": true
  },
  {
    "from": "/nouvelle/38_20241217_fermeture-mairie",
    "to": "/actualites/38-20241217-fermeture-mairie",
    "permanent": true
  },
  {
    "from": "/nouvelle/39_20241217_voeux-2025",
    "to": "/actualites/39-20241217-voeux-2025",
    "permanent": true
  },
  {
    "from": "/nouvelle/40_20241217_navettes-hiver",
    "to": "/actualites/40-20241217-navettes-hiver",
    "permanent": true
  },
  {
    "from": "/nouvelle/42_20250217_inscription-ecole-2526",
    "to": "/actualites/42-20250217-inscription-ecole-2526",
    "permanent": true
  },
  {
    "from": "/nouvelle/43_20250304_avis-appel-public-concurrence",
    "to": "/actualites/43-20250304-avis-appel-public-concurrence",
    "permanent": true
  },
  {
    "from": "/nouvelle/44_20250307_reunion-scot",
    "to": "/actualites/44-20250307-reunion-scot",
    "permanent": true
  },
  {
    "from": "/nouvelle/45_20250401_oura",
    "to": "/actualites/45-20250401-oura",
    "permanent": true
  },
  {
    "from": "/nouvelle/46_20250408_emploi",
    "to": "/actualites/46-20250408-emploi",
    "permanent": true
  },
  {
    "from": "/nouvelle/47_20250411_aravis-bus-paques",
    "to": "/actualites/47-20250411-aravis-bus-paques",
    "permanent": true
  },
  {
    "from": "/nouvelle/48_20250411_conseilcommunautaire",
    "to": "/actualites/48-20250411-conseilcommunautaire",
    "permanent": true
  },
  {
    "from": "/nouvelle/49_20250416_activites-seniors",
    "to": "/actualites/49-20250416-activites-seniors",
    "permanent": true
  },
  {
    "from": "/nouvelle/50_20250505_trophee-femmes",
    "to": "/actualites/50-20250505-trophee-femmes",
    "permanent": true
  },
  {
    "from": "/nouvelle/51_20250507_circulation-mai",
    "to": "/actualites/51-20250507-circulation-mai",
    "permanent": true
  },
  {
    "from": "/nouvelle/52_20250508_fete-nature-2025",
    "to": "/actualites/52-20250508-fete-nature-2025",
    "permanent": true
  },
  {
    "from": "/nouvelle/53_20250509_hotel-entreprises",
    "to": "/actualites/53-20250509-hotel-entreprises",
    "permanent": true
  },
  {
    "from": "/nouvelle/54_20250512_transport-scolaire",
    "to": "/actualites/54-20250512-transport-scolaire",
    "permanent": true
  },
  {
    "from": "/nouvelle/55_20250522_fetemusique",
    "to": "/actualites/55-20250522-fetemusique",
    "permanent": true
  },
  {
    "from": "/nouvelle/56_20250523_lerepere",
    "to": "/actualites/56-20250523-lerepere",
    "permanent": true
  },
  {
    "from": "/nouvelle/57_20250611_parking-relais-plan-bois",
    "to": "/actualites/57-20250611-parking-relais-plan-bois",
    "permanent": true
  },
  {
    "from": "/nouvelle/59_20250613_route-sulens",
    "to": "/actualites/59-20250613-route-sulens",
    "permanent": true
  },
  {
    "from": "/nouvelle/6_20230329_rallye-faverges",
    "to": "/actualites/6-20230329-rallye-faverges",
    "permanent": true
  },
  {
    "from": "/nouvelle/60_20251202_ccvt-bus-2526",
    "to": "/actualites/60-20251202-ccvt-bus-2526",
    "permanent": true
  },
  {
    "from": "/nouvelle/61_20250703_alpage-ecole",
    "to": "/actualites/61-20250703-alpage-ecole",
    "permanent": true
  },
  {
    "from": "/nouvelle/62_20250712_desserte-des-cols",
    "to": "/actualites/62-20250712-desserte-des-cols",
    "permanent": true
  },
  {
    "from": "/nouvelle/63_20250721_dermatose",
    "to": "/actualites/63-20250721-dermatose",
    "permanent": true
  },
  {
    "from": "/nouvelle/64_20250915_nos-vallees",
    "to": "/actualites/64-20250915-nos-vallees",
    "permanent": true
  },
  {
    "from": "/nouvelle/65_20250915_events-ccvt",
    "to": "/actualites/65-20250915-events-ccvt",
    "permanent": true
  },
  {
    "from": "/nouvelle/66_20250921_enquete-publique",
    "to": "/actualites/66-20250921-enquete-publique",
    "permanent": true
  },
  {
    "from": "/nouvelle/67_20250923_ateliers-api",
    "to": "/actualites/67-20250923-ateliers-api",
    "permanent": true
  },
  {
    "from": "/nouvelle/68_20250923_journees-france-services",
    "to": "/actualites/68-20250923-journees-france-services",
    "permanent": true
  },
  {
    "from": "/nouvelle/69_20251010_dimanche-chasse",
    "to": "/actualites/69-20251010-dimanche-chasse",
    "permanent": true
  },
  {
    "from": "/nouvelle/7_20230621_circulation-mai-juin",
    "to": "/actualites/7-20230621-circulation-mai-juin",
    "permanent": true
  },
  {
    "from": "/nouvelle/70_20251022_defi-declics",
    "to": "/actualites/70-20251022-defi-declics",
    "permanent": true
  },
  {
    "from": "/nouvelle/71_20251121_mieux-vivre-en-milieu-rural",
    "to": "/actualites/71-20251121-mieux-vivre-en-milieu-rural",
    "permanent": true
  },
  {
    "from": "/nouvelle/72_20251126_monoxyde-de-carbone",
    "to": "/actualites/72-20251126-monoxyde-de-carbone",
    "permanent": true
  },
  {
    "from": "/nouvelle/73_20251126_elagage",
    "to": "/actualites/73-20251126-elagage",
    "permanent": true
  },
  {
    "from": "/nouvelle/74_20251215_pcaet",
    "to": "/actualites/74-20251215-pcaet",
    "permanent": true
  },
  {
    "from": "/nouvelle/75_20251219_fermeture-mairie",
    "to": "/actualites/75-20251219-fermeture-mairie",
    "permanent": true
  },
  {
    "from": "/nouvelle/76_20251221_voeux-2026",
    "to": "/actualites/76-20251221-voeux-2026",
    "permanent": true
  },
  {
    "from": "/nouvelle/77_20251221_travaux-janvier2026",
    "to": "/actualites/77-20251221-travaux-janvier2026",
    "permanent": true
  },
  {
    "from": "/nouvelle/78_20251221_enquete-scot",
    "to": "/actualites/78-20251221-enquete-scot",
    "permanent": true
  },
  {
    "from": "/nouvelle/79_20260107_travaux-janvier2026-annulation",
    "to": "/actualites/79-20260107-travaux-janvier2026-annulation",
    "permanent": true
  },
  {
    "from": "/nouvelle/8_20240606_ccvt-bus-24",
    "to": "/actualites/8-20240606-ccvt-bus-24",
    "permanent": true
  },
  {
    "from": "/nouvelle/80_20260107_programme-foyer",
    "to": "/actualites/80-20260107-programme-foyer",
    "permanent": true
  },
  {
    "from": "/nouvelle/81_20260115_po-cfmm",
    "to": "/actualites/81-20260115-po-cfmm",
    "permanent": true
  },
  {
    "from": "/nouvelle/81-20260115-po-cfmm",
    "to": "/actualites/81-20260115-po-cfmm",
    "permanent": true
  },
  {
    "from": "/nouvelle/82_20260204_balades-thermographiques",
    "to": "/actualites/82-20260204-balades-thermographiques",
    "permanent": true
  },
  {
    "from": "/nouvelle/82-20260204-balades-thermographiques",
    "to": "/actualites/82-20260204-balades-thermographiques",
    "permanent": true
  },
  {
    "from": "/nouvelle/83_20260211_route-manigod",
    "to": "/actualites/83-20260211-route-manigod",
    "permanent": true
  },
  {
    "from": "/nouvelle/83-20260211-route-manigod",
    "to": "/actualites/83-20260211-route-manigod",
    "permanent": true
  },
  {
    "from": "/nouvelle/84_20260227_natura2000",
    "to": "/actualites/84-20260227-natura2000",
    "permanent": true
  },
  {
    "from": "/nouvelle/84-20260227-natura2000",
    "to": "/actualites/84-20260227-natura2000",
    "permanent": true
  },
  {
    "from": "/nouvelle/9_20230706_tour-de-france",
    "to": "/actualites/9-20230706-tour-de-france",
    "permanent": true
  },
  {
    "from": "/p/loisirs",
    "to": "/loisirs",
    "permanent": true
  },
  {
    "from": "/page/accueil",
    "to": "/",
    "permanent": true
  },
  {
    "from": "/page/actualites",
    "to": "/actualites",
    "permanent": true
  },
  {
    "from": "/page/agenda",
    "to": "/agenda",
    "permanent": true
  },
  {
    "from": "/page/agents-municipaux",
    "to": "/mairie/agents",
    "permanent": true
  },
  {
    "from": "/page/appels-offres",
    "to": "/p/appels-offres",
    "permanent": true
  },
  {
    "from": "/page/arretes-certificats-urbanisme",
    "to": "/p/arretes-certificats-urbanisme",
    "permanent": true
  },
  {
    "from": "/page/arretes-maire",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/page/arretes-maire-2022",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/page/arretes-maire-2023",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/page/arretes-maire-2024",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/page/arretes-maire-2025",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/page/arretes-maire-2026",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/page/associations",
    "to": "/associations",
    "permanent": true
  },
  {
    "from": "/page/blason-des-clefs",
    "to": "/village/blason",
    "permanent": true
  },
  {
    "from": "/page/brochures-journaux",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/page/commissions-thematiques",
    "to": "/mairie/commissions",
    "permanent": true
  },
  {
    "from": "/page/conseils-et-deliberations",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/page/demarches-administratives",
    "to": "/p/demarches-administratives",
    "permanent": true
  },
  {
    "from": "/page/elus",
    "to": "/mairie/elus",
    "permanent": true
  },
  {
    "from": "/page/emploi",
    "to": "/p/emploi",
    "permanent": true
  },
  {
    "from": "/page/en-images",
    "to": "/village/en-images",
    "permanent": true
  },
  {
    "from": "/page/histoire",
    "to": "/village/histoire",
    "permanent": true
  },
  {
    "from": "/page/horaires-contact",
    "to": "/contact",
    "permanent": true
  },
  {
    "from": "/page/liens-numeros-utiles",
    "to": "/p/liens-numeros-utiles",
    "permanent": true
  },
  {
    "from": "/page/loisirs",
    "to": "/loisirs",
    "permanent": true
  },
  {
    "from": "/page/nouvelles",
    "to": "/actualites",
    "permanent": true
  },
  {
    "from": "/page/recherche",
    "to": "/p/recherche",
    "permanent": true
  },
  {
    "from": "/page/subventions",
    "to": "/p/subventions",
    "permanent": true
  },
  {
    "from": "/page/urbanisme-2024",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/page/urbanisme-2025",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/page/urbanisme-2026",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/page/urbanisme-avant-2024",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/conseils/convocations/2026/20260423-convocation.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/design/cd74.png",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/design/lesclefs-blason.png",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2023/2023-001.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2023/2023-002.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2023/2023-003.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2023/2023-004.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2024/2024-001.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2024/2024-002.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2024/2024-004.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2024/2024-005.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2024/2024-006.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2025/2025-001.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2025/2025-002.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2025/2025-003.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2025/2025-004.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2025/2025-005.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2025/2025-006.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2025/2025-007.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2025/2025-025%20.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2025/2025-026.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2025/2025-027.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2025/2025-028.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2025/2025-031-annexe.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2025/2025-031.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2026/2026-001.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2026/2026-002-AM.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2026/2026-002.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2026/2026-003-AM.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2026/2026-004-AM.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2026/2026-004.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2026/2026-005-AM.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2026/2026-005-AV.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2026/2026-006-AM.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2026/2026-006.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2026/2026-007-AM.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2026/2026-007-AV.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2026/2026-008-AM.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2026/2026-008.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2026/2026-009.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2026/2026-010-AMU.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2026/2026-011.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2026/2026-012.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2026/alignement-2026-001.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/arretes-maire/2026/annexe-alignement-2026-001.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/clefs-info/clefs-info.jpg",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/news/2023/lesclefs-travaux.jpg",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/news/2026/AFFICHE-JPO-janvier-26.jpg",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/news/2026/Balade_thermo-Affiche.jpg",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/news/2026/broyage2026.jpg",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/news/2026/essai-foyer-25.png",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/news/2026/foyer-ados-jan-fev-2026.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/news/2026/inscription-foyer-ados.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/news/2026/ludotheque.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/news/2026/natura2000%20(1).png",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/news/2026/natura2000%20(2).png",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0001.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0002.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0003.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0004.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0005.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0006.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0007.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0008.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0009.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0010.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0011.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0012.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0013.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0014.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0015.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0016.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0017.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0018.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0019.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0020.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0021.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0022.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0024.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0031.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2024/cu/CU07407924X0032.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU07407923X0020_refusprorogation.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU07407924X00033.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU07407924X0023.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU07407924X0025.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU07407924X0026.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU07407924X0027.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU07407924X0028.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU07407924X0029.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU07407924X0030.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500001.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500002.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500002bis.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500003.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500004.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500005.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500006.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500007.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500008.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500009.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500010.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500011.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500012.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500013.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500014.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500015.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500016.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500017.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500018.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500019.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500023.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500024.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500025.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500026.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500027.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500028.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/CU0740792500029.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/cu/Retrait_CU0740792500002.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/pa/ARRETE_AT07407924X0001_MAIRIE_DE_LES_CLEFS.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2025/pa/ARRETE_AT0740792500001_MAIRIE_DE_LES_CLEFS.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2026/cu/CU0740792600001.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2026/cu/CU0740792600002.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2026/cu/CU0740792600003.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2026/cu/CU0740792600004.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2026/cu/CU0740792600005.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2026/cu/CU0740792600006.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2026/cu/CU0740792600007.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2026/cu/CU0740792600008.pdf",
    "to": "/documents",
    "permanent": true
  },
  {
    "from": "/source/documents/urba/2026/cu/CU0740792600009.pdf",
    "to": "/documents",
    "permanent": true
  }
] as const

/** Recherche O(1) par chemin source normalisé. */
export const REDIRECT_MAP: ReadonlyMap<string, RedirectEntry> = new Map(
  REDIRECTS.map((r) => [r.from, r]),
)
