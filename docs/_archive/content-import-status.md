# État des imports de contenu

État à la fin de la phase 4. `import:all` regroupe tous les scripts.

## Collections alimentées

| Collection | Script | Source | État contenu réel |
|------------|--------|--------|-------------------|
| `pages` | `import:pages` | `migration_matrix.csv` (target=pages) | Stub + métadonnées legacy, `migrationNote` à enrichir. |
| `procedures` | `import:procedures` | `migration_matrix.csv` (target=procedures) | Stub + `migrationStub=true` jusqu’à saisie. |
| `documents` | `import:documents` | `migration_matrix.csv` + `pdf_urls.csv` | PDFs téléchargés dans `media`, type déduit, année déduite. |
| `news` | `import:news` | `migration_matrix.csv` + `news_duplicates.csv` | Canonique unique par groupe, variantes redirigées. |
| `redirects` | `import:redirects` | `migration_matrix.csv` + `news_duplicates.csv` | Matrice complète + `/page/accueil → /`. |
| `elected-officials` | `import:people` | `migration_matrix.csv` | Fiche minimale (nom, rôle générique, bio stub) — à enrichir via l’admin. |
| `municipal-staff` | `import:people` | `migration_matrix.csv` | Fiche minimale + `order` incrémental. |
| `commissions` | `import:people` | `migration_matrix.csv` | Titre + `summary` générique — à enrichir via l’admin. |
| `associations` | `import:people` | `migration_matrix.csv` | Titre + description stub. |
| `events` | `import:events` | `migration_matrix.csv` | Hub legacy (masqué) + événements avec `start` par défaut aujourd’hui. |

## Règles d’upsert (phase 4)

Les imports sont désormais **non destructifs** :
- Si une fiche existe déjà et qu’un champ éditorial (bio, description, summary, content, location) est renseigné → on le **conserve**.
- Seuls les champs techniques (slug, legacyUrl, order par défaut) sont réécrits.

Cela permet d’enrichir manuellement un contenu et de relancer `import:all` sans écraser le travail.

## Ce qu’il reste à faire

### Enrichissements manuels (admin Payload)
- Élus : photos, bios complètes, `order`.
- Agents : fonctions précises, photos.
- Commissions : `summary` court + description détaillée, membres si souhaité.
- Associations : descriptions, logos, contacts.
- Procedures : contenus HTML réels (actuellement `migrationStub=true`).
- Events : dates réelles (`start`, `end`), lieu, description.

### Imports futurs possibles
- Parseur HTML pour remplir automatiquement le `content` des pages / procédures depuis le crawl legacy.
- Relations `documents.relatedTo` (conseil ↔ convocation ↔ compte-rendu).
- Extraction des dates réelles d’événements depuis les titres / URLs legacy.

## Stubs / signaux visibles côté front

| Signal | Où |
|--------|-----|
| Badge « À enrichir » | `ProcedureCard` si `migrationStub=true`. |
| Bandeau `Alert warning` | Fiche démarche si `migrationStub=true`. |
| Note import discrète | `Page.migrationNote` ou `Document.importNote` affichées en bas de page, `text-xs italic muted`. |
| Source legacy | `LegacySourceNote` en bas de chaque fiche (actu, élu, agent, document…). |

## Comment « sortir » progressivement des stubs

1. Ouvrir la fiche concernée dans l’admin Payload.
2. Remplir les champs éditoriaux (`content`, `bio`, `description`, `summary`).
3. Si `migrationStub` est présent, le **décocher**.
4. Relancer `import:all` si besoin : les enrichissements sont préservés.
