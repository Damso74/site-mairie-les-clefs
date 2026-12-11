# Stratégie d’import (phase 3)

## Fichiers sources

| Fichier | Usage |
|---------|--------|
| `legacy/outputs/migration_matrix.csv` | Pages, procédures, cibles de redirections, typage des URLs legacy |
| `legacy/outputs/news_duplicates.csv` | Groupes de doublons d’actualités, URL canonique vs variantes |
| `legacy/outputs/pdf_urls.csv` | Import des PDFs vers `media` + `documents` |

Les scripts sont dans `scripts/import/` et utilisent `tsx` + `getPayload()` (même config que l’app).

## Ordre d’exécution

1. **import-pages** — entrées `target_collection=pages`, statut HTTP 200, stub Lexical + métadonnées.
2. **import-procedures** — chemins `/demarche/...`, slugs propres, `legacyUrl`.
3. **import-documents** — PDFs (téléchargement → `media`) et stubs documentaires ; champs métier (`documentType`, `sourceYear`, etc.) déduits quand possible.
4. **import-news** — `/nouvelle/...` ; une entrée canonique par groupe de doublons (variantes ignorées ou redirigées selon la logique du script).
5. **import-redirects** — matrice + `/page/accueil` → `/` + redirections des variantes news vers le canon.
6. **import-people** — élus, agents, commissions, associations (stubs si parsing partiel).
7. **import-events** — agenda (hub + entrées).

`npm run import:all` enchaîne ces étapes dans cet ordre.

## Principes

- **Idempotence** : les scripts font *upsert* par clé métier (slug, URL, etc.) quand c’est prévu.
- **Contenu manquant** : préférence pour un stub explicite (rich text minimal) + `migrationNote` / `importNote` plutôt que des données inventées.
- **Brouillons** : les entrées importées visant le site public sont publiées (`draft: false` / `_status: published` selon le cas).

## Limites connues

- Le HTML legacy complet n’est pas toujours parsé : les pages restent « à enrichir » jusqu’à intégration manuelle ou parseur dédié.
- Les redirections stockées en base ne sont pas toutes appliquées automatiquement par Next sans couche dédiée (middleware / edge). La **donnée** est prête pour export ou évolution ultérieure.
