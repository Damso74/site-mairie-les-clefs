# Mapping phase 1 → modèle cible Payload

Sources : `legacy/outputs/migration_matrix.csv`, `news_duplicates.csv`, `broken_resources.csv`.

## Légende `content_family` (matrice) → collection / global

| content_family (P1) | Interprétation | Cible Payload |
|---------------------|----------------|---------------|
| `page` | Page HTML institutionnelle | `pages` ou global `home-page` si accueil |
| `procedure` | Démarche | `procedures` |
| `news` | Actu / hub actu | `news` |
| `council` | Conseil / délibération / PDF associé | `documents` (+ route `/mairie/conseils-municipaux`) |
| `elected_official` | Élu | `elected-officials` |
| `staff` | Agent | `municipal-staff` |
| `commission` | Commission | `commissions` |
| `association` | Association | `associations` |
| `brochure` | Brochure / journal | `documents` (type brochure) |
| `agenda` | Agenda | `events` |
| `document` | PDF / page hub doc | `documents` + `media` |
| `asset` | Image, fichier | `media` |
| `technical` | JS/CSS, thème | **Hors modèle** — pas d’import |

## `action` → traitement

| action | Migration |
|--------|-----------|
| `keep` | Créer ou rattacher un document cible ; conserver le sens fonctionnel. |
| `merge` | Fusionner avec un hub ou une collection unique (ex. plusieurs pages urbanisme → entrées `documents` + éventuelle page hub). |
| `rewrite` | Recomposer le contenu au nouveau format (rich text / blocs). |
| `remove` | Ignorer (technique). |
| `review` | File manuelle (URLs cassées, cas limites). |

## Cas particuliers

- **Racine legacy `/` (302)** : ne pas migrer comme page ; nouveau site = `/` 200 via `home-page`.
- **`/page/accueil`** : contenu absorbé par global `home-page` ; URL legacy redirigée vers `/`.
- **Doublons news** : un seul enregistrement `news` ; champ `duplicateGroupId` renseigné pour traçabilité ; redirections 301 des variantes secondaires.
- **Hosts www / sans-www** : normaliser les `legacyUrl` importés vers le domaine canonique pour éviter les doublons médias.

## `target_collection` (P1) → slug Payload

| target_collection (P1) | Slug API |
|------------------------|----------|
| `homePage` | global `home-page` |
| `siteSettings` | global `site-settings` |
| `pages` | `pages` |
| `news` | `news` |
| `events` | `events` |
| `procedures` | `procedures` |
| `documents` | `documents` |
| `electedOfficials` | `elected-officials` |
| `municipalStaff` | `municipal-staff` |
| `commissions` | `commissions` |
| `associations` | `associations` |
| `media` | `media` |
| `redirects` | `redirects` |
| `none` | n/a |
