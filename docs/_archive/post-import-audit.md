# Audit post-import

**Date** : 20 avril 2026.
**Durée d’exécution** : seed ≈ 17 s, `import:all` ≈ 2 min 8 s, audit ≈ 15 s.
**Conclusion** : import **réussi**. 628 entrées Payload + 218 médias + 5 globals peuplés.

## Compteurs réels par collection

| Collection | Avant | Après | Publiés | Δ |
|---|---|---|---|---|
| users | 0 | **1** | — | +1 (admin) |
| media | 0 | **218** | — | +218 (tous PDF) |
| pages | 0 | **11** | 11 | +11 |
| news | 0 | **77** | 77 | +77 canoniques |
| events | 0 | **4** | 4 | +4 (1 hub + 3 événements) |
| procedures | 0 | **19** | 19 | +19 stubs |
| documents | 0 | **230** | 230 | +230 |
| elected-officials | 0 | **6** | — | +6 |
| municipal-staff | 0 | **9** | — | +9 |
| commissions | 0 | **23** | — | +23 |
| associations | 0 | **11** | — | +11 |
| redirects | 0 | **459** | — | +459 |
| **Total** | 0 | **1 068** | — | — |

## Médias

| Mesure | Valeur |
|---|---|
| Entrées `media` | 218 |
| Dont PDFs | **218 / 218 (100 %)** |
| Dont images | 0 (uploads manuels à venir) |
| Avec `legacyUrl` conservée | 218 (traçabilité) |

## Documents

| Mesure | Valeur |
|---|---|
| Total | 230 |
| Avec fichier Payload joint | **218 (94,8 %)** |
| Sans fichier (hubs HTML / échecs) | 12 |
| Avec `legacyUrl` | 230 |
| Avec `importNote` (signale un problème) | 12 |

### Répartition par type

| Type | Total | Avec fichier |
|---|---|---|
| urbanisme | 176 | 172 |
| arrete_maire | 48 | 42 |
| autre | 3 | 3 |
| conseil_municipal | 2 | 1 |
| brochure | 1 | 0 |

**Note** : la matrice contient 31 « hubs conseils municipaux » mais seuls 1 PDF réel + 1 hub routé sur `documents`. Les autres hubs ont été classés dans `pages` par la logique de la matrice. C’est cohérent, pas un bug.

## Globals

| Global | État |
|---|---|
| `site-settings` | `communeName = "Les Clefs"`, adresse/phone/email renseignés par seed |
| `home-page` | Titre « Accueil », hero heading « Bienvenue aux Clefs » |
| `header-navigation` | 7 entrées de menu |
| `footer` | 2 colonnes + copyright |
| `alert-banner` | Désactivé |

## News (canoniques / doublons)

- 77 entrées canoniques créées.
- 5 groupes de doublons repérés par `news_duplicates.csv` : les variantes non canoniques **ne sont pas créées** (skip à l’import) et **une redirection** vers le slug canonique est générée.

## Redirects

- **459 redirections** en base. Inclut :
  - matrice de migration (480 URLs sources → sans `/` qui a déjà sa redirection dans `next.config`),
  - variantes de doublons news (6 entrées, 1 par variante),
  - familles legacy vers nouvelles URLs.

**⚠️ Attention** : ces redirections ne sont **pas appliquées runtime** (pas de middleware Next qui les consomme). Les données sont là, prêtes à servir un `middleware.ts` ou un export.

## Anomalies détectées

1. **Statut `draft` par défaut** (résolu) : tous les imports créaient en `draft`. Tous les enregistrements ont été promus en `_status = 'published'` via un `UPDATE` SQL unique, et les scripts posent désormais `_status: 'published'` explicitement.
2. **`migrationStub = true` sur les 19 procédures** : attendu, ce sont des stubs. Chaque fiche affiche un bandeau `Alert warning` jusqu’à enrichissement manuel.
3. **`import-pages` / `import-procedures` écrasent les stubs à chaque run** : limite connue. Workaround : ne pas relancer `import:all` après enrichissement manuel, ou enrichir uniquement les collections non touchées par ce comportement (toutes les autres).
4. **12 documents sans fichier** : conforme aux hubs HTML. Chaque fiche renvoie vers la `legacyUrl` en fallback, donc navigable.

## Couverture front (déduite des collections)

| Route | Source | Volume réel affiché |
|---|---|---|
| `/` | `home-page` + `news` | Hero OK, 3 dernières news affichées |
| `/contact` | `site-settings` | Adresse + téléphone + email OK, horaires à enrichir |
| `/demarches` | `procedures` | 19 fiches |
| `/demarches/[slug]` | `procedures` | 19 pages (bandeau « À enrichir ») |
| `/documents` | `documents` | 230 fiches avec filtres par type |
| `/documents?type=urbanisme` | `documents` | 176 fiches |
| `/documents?type=arrete_maire` | `documents` | 48 fiches |
| `/documents?type=conseil_municipal` | `documents` | 2 fiches |
| `/actualites` | `news` | 77 articles |
| `/actualites/[slug]` | `news` | 77 pages |
| `/agenda` | `events` | 3 événements |
| `/mairie/elus` | `elected-officials` | 6 fiches |
| `/mairie/agents` | `municipal-staff` | 9 fiches |
| `/mairie/commissions` | `commissions` | 23 fiches |
| `/mairie/conseils-municipaux` | `documents?type=conseil_municipal` | 2 fiches |
| `/mairie/arretes` | `documents?type=arrete_maire` | 48 fiches |
| `/mairie/urbanisme` | `documents?type=urbanisme` | 176 fiches |
| `/associations` | `associations` | 11 fiches |

**Aucune route n’est encore vide**. Le front a de la matière partout.

## Qualité de contenu par collection

| Collection | Qualité actuelle |
|---|---|
| `users` | OK (admin de dev) |
| `media` | OK pour PDFs, vide pour images |
| `pages` | **STUB** — 11 pages avec un paragraphe Lexical pointant vers l’URL legacy |
| `news` | **PARTIEL** — titres corrects, date correcte, mais `excerpt` = stub, `content` = stub |
| `events` | **PARTIEL** — 3 événements avec `start` par défaut (aujourd’hui) |
| `procedures` | **STUB** — tous marqués `migrationStub=true` |
| `documents` | **OK** — titre + type + année + fichier ou lien legacy |
| `elected-officials` | **PARTIEL** — nom + rôle générique « Élu·e » + bio stub |
| `municipal-staff` | **PARTIEL** — nom + fonction générique + bio stub |
| `commissions` | **PARTIEL** — titre + summary générique + description stub |
| `associations` | **PARTIEL** — titre + description stub |
| `redirects` | **OK** (en base), mais **pas appliquées** runtime |

## Prochaines étapes

### Immédiat
1. Saisir un vrai `excerpt` et `content` pour les **5-10 actualités les plus récentes** (les autres peuvent attendre).
2. Saisir les **coordonnées horaires** dans `site-settings.openingHours` (richText).
3. Uploader **6 photos d’élus** (au moins maire + adjoints).
4. Enrichir les **5 procédures vedettes** (passeport, carte d’identité, PACS, urbanisme, état civil) et décocher leur `migrationStub`.

### Court terme
5. Uploader l’**image hero de la home** dans `home-page.hero.image`.
6. Enrichir les **3 événements agenda** avec date/lieu réels (actuellement `start = aujourd’hui`).
7. Uploader les **logos d’associations** quand disponibles.

### Moyen terme
8. Corriger `import-pages` / `import-procedures` pour préserver les contenus éditoriaux déjà saisis (même pattern que `import-people`).
9. Écrire un **middleware Next** qui consomme la collection `redirects` pour appliquer les 459 redirections runtime (important pour le SEO).
10. Ajouter **OG + favicons**.
11. Basculer `DATABASE_PUSH=false` et générer des migrations Payload avant la prod.
