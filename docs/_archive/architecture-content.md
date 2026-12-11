# Architecture de contenu cible — Mairie des Clefs

## Principes

- **Produit administrable** : le site n’est pas une copie 1:1 du WordPress ; les contenus sont typés, relisibles et gouvernés dans Payload.
- **Migration par type** : chaque type legacy (`/nouvelle/*`, `/demarche/*`, PDFs, etc.) est routé vers une collection ou un global documenté dans `content-model-mapping.md`.
- **Hors périmètre** : assets techniques legacy (JS/CSS/plugins thème) — **aucun** modèle métier ; ils ne sont pas importés.
- **Domaine canonique** : une seule base URL publique (recommandation : `https://www.mairiedesclefs.fr`). Les variantes (apex, sans `www`) sont traitées par redirection HTTP + entrées `redirects` si besoin.
- **Accueil** : la home **publique** est **`/` en 200**. L’ancien `/page/accueil` devient **301 → /** (Next `redirects` + entrée collection `redirects` pour traçabilité).

## Cartographie fonctionnelle (vue d’ensemble)

| Domaine | Rôle | Support Payload |
|--------|------|-----------------|
| Identité & transversal | Paramètres, contact, bandeau, nav | Globals `siteSettings`, `alertBanner`, `headerNavigation`, `footer` |
| Accueil | Contenu d’entrée | Global `homePage` |
| Pages institutionnelles | Histoire, blason, emploi, etc. | Collection `pages` (slug unique) |
| Actualités | Articles + hubs listés | Collection `news` + stratégie doublons (voir `redirect-strategy.md`) |
| Agenda | Événements | Collection `events` |
| Démarches | Fiches démarche | Collection `procedures` |
| Documentaire | PDFs structurés (urbanisme, arrêtés, délibérations, brochures…) | Collection `documents` + médias dans `media` |
| Élus / agents / commissions / associations | Fiches et listes | Collections dédiées |
| Médias | Fichiers | Collection `media` (upload) |
| SEO / continuité URL | Anciennes URL → nouvelles | Collection `redirects` + config Next |

## Données phase 1 utilisées comme vérité

- `migration_matrix.csv` : famille de contenu, action, cible, notes.
- `news_duplicates.csv` : fusion éditoriale et redirections des variantes `_` / `-`.
- `broken_resources.csv` : ne pas recréer de liens vers ressources mortes ; traiter au cas par cas.

## Hypothèses

- **Locale** : français uniquement pour la v1 (pas de `localization` Payload activée tout de suite ; prévu si besoin).
- **Workflow** : brouillons / versions sur contenus sensibles (pages, news, procédures, documents, home) — voir schéma Payload.
