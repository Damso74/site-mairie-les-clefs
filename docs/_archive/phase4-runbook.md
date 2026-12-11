# Phase 4 — Runbook

Connexion des routes secondaires sur Payload + filtres documents.

## Prérequis
- `.env` à jour (voir `docs/phase3-runbook.md`)
- Postgres accessible
- Phase 3 seed + imports de base exécutés

## Séquence recommandée

```bash
# 1. Types Payload à jour (après ajouts de champs phase 4)
npm run generate:types

# 2. Imports : renforcés en phase 4 (idempotents)
npm run import:pages
npm run import:procedures
npm run import:documents     # alimente /documents, /mairie/{conseils,arretes,urbanisme}
npm run import:people        # alimente /mairie/{elus,agents,commissions}, /associations
npm run import:events        # alimente /agenda
npm run import:news
npm run import:redirects

# 3. Vérifs
npm run lint
npm run build
npm run dev
```

> `import:all` fait la même chose dans l’ordre.

## Changements de schéma phase 4

| Collection | Champ ajouté | Rôle |
|------------|--------------|------|
| `municipal-staff` | `order` (number, default 0) | tri du listing |
| `commissions` | `summary` (textarea) | résumé court affiché sur la carte |
| `commissions` | `order` (number, default 0) | tri du listing |

Aucune suppression, aucun renommage. Les imports sont upsert et ne réécrivent plus les champs texte/richText déjà renseignés manuellement.

## Filtres documents

Page `/documents` :
- barre de filtres `?type=urbanisme|arrete_maire|conseil_municipal|brochure|convocation|autre`
- compteurs par type (via `payload.count`)
- pagination conserve le filtre

Hubs dédiés (même composant `DocumentListSection`) :
- `/mairie/conseils-municipaux` → `type=conseil_municipal`
- `/mairie/arretes` → `type=arrete_maire`
- `/mairie/urbanisme` → `type=urbanisme`

Détail d’un document de conseil : `/mairie/conseils-municipaux/[slug]`.

## Agenda

- `/agenda` masque les `sourceKind=legacy_hub` (filtre `not_equals`).
- Détail `/agenda/[slug]` : affiche dates formatées (FR), lieu, description.
