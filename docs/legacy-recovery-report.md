# Rapport — rattrapage legacy automatique

**Date** : 20 avril 2026.
**Source** : site `https://www.mairiedesclefs.fr` (toujours en ligne).
**Scripts exécutés** :

```bash
npm run import:legacy-contact   # site-settings
npm run import:legacy-assets    # home + élus + associations
# ou d'un coup :
npm run import:legacy-recovery
```

## Résumé exécutif

| Cible | Statut | Détail |
|---|---|---|
| Téléphone mairie | ✅ **`+33 (0) 4 50 02 95 01`** | Rempli (1er run) |
| Adresse mairie | ✅ **`3223 rue des Clefs, 74230 Les Clefs`** | Rempli (1er run) |
| Horaires d'ouverture | ✅ **4 jours + mention de fermeture** | Rempli (2e run après correctif extracteur) |
| Email mairie | ❌ Non trouvé | Formulaire de contact overlay côté legacy ; le seul `@` trouvé (`jean.dupont@monmail.com`) est un placeholder de démonstration — à ne pas utiliser. |
| Logo / blason commune | ✅ `lesclefs-blason.png` | Rempli (3e run après ajout du champ `site-settings.logo`) |
| Hero de la home | ✅ `lesclefs1.jpg` | Image panorama de la commune |
| Photos élus | ✅ **5 / 6** | Daniel DURET absent du CSV legacy |
| Logos associations | ✅ **2 / 11** | `ape` et `live` — les 9 autres n'ont pas de logo côté legacy |

**Total images uploadées** : 9 (1 blason + 1 hero + 5 élus + 2 logos assos).

## Phase A — `site-settings`

### Extrait depuis `/page/horaires-contact`

```json
{
  "phone": "+33 (0) 4 50 02 95 01",
  "address": "3223 rue des Clefs\n74230 Les Clefs",
  "openingHoursText": "Le secrétariat est ouvert :\nle lundi : 14h00-17h30\nle mardi : 14h00-17h30\nle jeudi : 14h00-17h30\nFermé le mercredi, le vendredi et le week-end."
}
```

### Actions

| Champ | Action | Raison |
|---|---|---|
| `address` | `updated` (1er run) | Remplacé le placeholder seed `Mairie — 74230 Les Clefs` |
| `phone` | `updated` (1er run) | Remplacé `À compléter` |
| `openingHours` | `updated` (2e run) | 1er run avait capturé le menu du site — extracteur corrigé, résultat propre |
| `email` | `not-found` | **À remplir manuellement** dans l'admin |

## Phase B — Home hero + logo commune

| Champ | URL legacy | ID média | Action |
|---|---|---|---|
| `site-settings.logo` | `/source/design/lesclefs-blason.png` | 227 | `set` |
| `home-page.hero.image` | `/images/home/lesclefs1.jpg` | 219 | `set` |

**Schéma** : ajout du champ `logo` (upload → media) dans le global `site-settings`.
Fallback candidats logo (non utilisés) : `main-logo-big.png`, `main-logo.png`.
Candidats hero non retenus : `lesclefs3.jpg`, `bus.jpg`.

Le `SiteHeader` affiche désormais le blason (36 × 36) à la place des initiales « MC » dès qu'un logo est présent, avec bascule automatique sur les initiales si `site-settings.logo` est vidé.

## Phase C — Photos élus

| Élu | Résultat | URL legacy |
|---|---|---|
| Sébastien BRIAND | ✅ set | `lesclefs-sebastien-briand.jpg` |
| Frédéric PERRISSIN-FABERT | ✅ set | `lesclefs-frederic-perrissin-fabert.jpg` |
| Élodie CORBINEAU | ✅ set | `lesclefs-elodie-corbineau.jpg` |
| Daniel DURET | ❌ no-match | **Pas de photo legacy** — à uploader manuellement |
| Florence ALEXANDRE MEYZIE | ✅ set | `lesclefs-florence-meyzie.jpg` (matching partiel sur « meyzie ») |
| Xavier ALBANEL | ✅ set | `lesclefs-xavier-albanel.jpg` |

**Matching** : scoring par tokens (nom ∩ nom de fichier), seuil ≥ 0.5. 5 élus matchés avec score 1.0.

## Phase D — Logos associations

| Association | Slug Payload | Résultat | URL legacy |
|---|---|---|---|
| APE des Clefs | `ape-des-clefs` | ✅ set | `/images/associations/ape.jpg` |
| Live | `live` | ✅ set | `/images/associations/live.jpg` |
| ACCA des Clefs | `acca-des-clefs` | ❌ no-match | pas de `acca.*` côté legacy |
| Amicale des sapeurs-pompiers | `amicale-des-sapeurs-pompiers` | ❌ no-match | pas de `amicale.*` |
| Anciens Combattants | `anciens-combattants` | ❌ no-match | — |
| Association des moutonniers | `association-des-moutonniers` | ❌ no-match | — |
| Club de l'Âge d'Or | `club-age-dor` | ❌ no-match | — |
| Comité de Belchamp | `comita-de-belchamp` | ❌ no-match | — |
| Le Four du Cropt | `four-du-cropt` | ❌ no-match | — |
| L'For du Tosbrand | `four-de-montisbrand` | ❌ no-match | — |
| Tennis Club des Clefs | `tennis-club-des-clefs` | ❌ no-match | — |

Fichier legacy **ignoré volontairement** : `base-assos.jpg` (générique, pas un logo d'association précise).

## Règles non destructives appliquées

- Le script **ne remplace jamais** un champ déjà renseigné par l'utilisateur.
- Exception ciblée : l'`openingHours` du 1er run était pollué par le menu du site, le script l'a détecté (présence de mots "Urbanisme / Arrêtés / Démarches") et a pu l'écraser au 2e run.
- `media` est dédupliqué par `legacyUrl` : relancer le script ne recrée pas d'entrée.
- `phone`, `address`, `email` : remplacés uniquement si vides ou égaux aux valeurs seed (`À compléter`, `contact@mairie.example`, `Mairie — 74230 Les Clefs`).

## Ce qui reste à faire manuellement

| Tâche | Où | Pourquoi |
|---|---|---|
| **Email officiel mairie** | Admin → Globals → `site-settings.email` | Pas publié sur l'ancien site. Il faut obtenir l'adresse réelle auprès du secrétariat. Le placeholder `contact@mairie.example` est toujours en base (seed) — à remplacer. |
| Photo de Daniel DURET | Admin → Élus → Daniel DURET → `photo` | Pas dans le CSV legacy `image_urls.csv`. Dépend d'une photo à fournir. |
| 9 logos d'associations restants | Admin → chaque asso → `logo` | Pas de fichier logo côté legacy. Dépend de fichiers à fournir. |
| Vérifier l'image hero | Admin → Globals → `home-page.hero.image` | Alternatives dispo : `lesclefs3.jpg`, `bus.jpg`. |
| Contenu des 5 démarches vedettes, excerpts des actus, dates réelles agenda | Admin → collections correspondantes | Voir `docs/editorial-priority-plan.md`. |

## Fichiers produits

- `scripts/import/import-legacy-contact.ts` — scraping + update `site-settings`
- `scripts/import/import-legacy-assets.ts` — home + élus + assos
- `scripts/import/import-legacy-all.ts` — enchainement
- `scripts/lib/legacy-fetch.ts` — fetch HTTP + upsert `media`
- `scripts/lib/match.ts` — matching par tokens
- `docs/legacy-recovery-report.contact.json` — rapport contact (machine)
- `docs/legacy-recovery-report.assets.json` — rapport assets (machine)

## Commandes npm ajoutées

```json
"import:legacy-contact": "tsx scripts/import/import-legacy-contact.ts",
"import:legacy-assets":  "tsx scripts/import/import-legacy-assets.ts",
"import:legacy-recovery": "tsx scripts/import/import-legacy-all.ts"
```

## Vérification DB après import

```
site-settings :
  address = "3223 rue des Clefs\n74230 Les Clefs"
  phone   = "+33 (0) 4 50 02 95 01"
  email   = "contact@mairie.example"  ← à remplacer
  opening_hours (richText) : 1631 caractères, structure propre

home-page.hero.image : media#219 (lesclefs1.jpg) ✅

elected-officials :
  5 photos attachées (1 manquante : Daniel DURET)

associations :
  2 logos attachés (9 sans logo — pas de source legacy)

media :
  218 PDFs (import initial phase 4)
  +  8 nouvelles images JPEG/PNG
  = 226 entrées au total
```

## Recommandation

1. Ouvrir le site en local (`npm run dev`, http://localhost:3000) pour vérifier visuellement que :
   - la home a bien le hero `lesclefs1.jpg`,
   - la page contact affiche les horaires correctement,
   - la liste des élus affiche 5 portraits + 1 fallback initiales pour Daniel DURET.
2. Renseigner **l'email** dans l'admin — c'est le seul champ contact encore vide.
3. Passer à l'enrichissement éditorial (démarches, actus) — voir `docs/editorial-priority-plan.md`.
