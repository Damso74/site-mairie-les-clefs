# Stratégie de redirections (legacy → Next)

## Principes

1. **Pas de 302 sur `/`** sur le nouveau site : la racine répond **200** (home).
2. **`/page/accueil` → `/`** en **301** (Next `redirects` + entrée `redirects` en base pour traçabilité).
3. **Domaine unique** : toutes les URLs publiques générées utilisent `NEXT_PUBLIC_SITE_URL` (ex. `https://www.mairiedesclefs.fr`). Redirection apex → `www` (middleware ou hébergeur — à trancher en déploiement).

## Familles d’URL legacy → cible

| Famille legacy | Cible | Mode |
|----------------|-------|------|
| `/` (302 ancien site) | `/` | Ne pas reproduire le 302 ; la home est `/`. |
| `/page/accueil` | `/` | 301 |
| `/page/*` (pages institutionnelles) | `/village/*`, `/mairie/*`, `/contact`, etc. | 301 par table de correspondance (slug `pages` + `redirects`) |
| `/nouvelle/{id}_{date}_{slug}` et variante tirets | `/actualites/{slug-canonique}` | 301 ; **une seule** URL canonique par groupe (`news_duplicates.csv`) |
| `/page/actualites`, `/page/nouvelles` | `/actualites` | 301 |
| `/page/agenda` | `/agenda` | 301 |
| `/demarche/*` | `/demarches/{slug}` | 301 |
| `/elu/*` | `/mairie/elus/{slug}` | 301 |
| `/agent/*` | `/mairie/agents/{slug}` | 301 |
| `/commission/*` | `/mairie/commissions/{slug}` | 301 |
| `/association/*` | `/associations/{slug}` | 301 |
| `/conseil/*`, pages hub conseils | `/mairie/conseils-municipaux` ou sous-route | 301 / revue au cas par cas |
| `/brochure/*`, PDF listés | `/documents` ou fichier média | 301 vers fiche `documents` ou URL média stable |
| Fichiers `/source/documents/**` | Média + fiche `documents` | Lien CMS ; redirection legacy vers URL publique du document |

## Doublons d’actualités (`news_duplicates.csv`)

- **Règle** : conserver l’URL **avec tirets** comme canonique (cf. phase 1).
- L’autre variante : **301** vers la canonique après import d’un seul document `news` (l’autre URL ne doit pas servir de doublon SEO).

## Assets techniques (`action=remove`, `technical`)

- **Pas de redirection** utile : 410/404 ou suppression des liens en contenu migré ; ne pas injecter dans `redirects` sauf erreurs de crawl à corriger.

## Ressources cassées (`broken_resources.csv`)

- **404 PDF** : pas de redirection aveugle ; soit correction de source, soit lien retiré, soit page d’information.
- **302 racine legacy** : ignorée côté nouveau site (comportement remplacé par `/` 200).

## Implémentation

- **Niveau 1** : `redirects` dans `next.config.ts` pour les cas globaux (`/page/accueil`).
- **Niveau 2** : collection Payload `redirects` pour le volume et l’édition ; consommation via middleware ou route handler (phase 3).
- **Imports** : script peut hydrater `redirects` depuis `migration_matrix.csv` + `news_duplicates.csv`.
