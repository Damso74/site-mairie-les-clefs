# Audit réel de l’état du projet

**Date** : 20 avril 2026.
**Portée** : front Next.js + admin Payload + base Postgres + médias.

## Méthode

1. Inspection repo (scripts, `payload.config.ts`, collections, globals, docs).
2. Vérification environnement local (Docker, Postgres, `.env`, dossier `media/`, `legacy/outputs/downloads/`).
3. Tentative de connexion Payload **réelle** via un script read-only dédié (`scripts/audit/audit-db.ts`, exposé via `npm run audit:db`).
4. Comptage direct par collection + état des globals via l’API Payload (`payload.count`, `payload.find`, `payload.findGlobal`).
5. Vérification réseau : HEAD sur l’ancien site pour savoir si les fichiers sont encore téléchargeables.
6. Lecture des CSV de phase 1 pour savoir ce qui pourrait être importé.

## Architecture détectée

- **Next.js 16** (App Router) + **Payload 3.82** + **Postgres 16** via `@payloadcms/db-postgres`.
- Layout public `(site)` en `force-dynamic` → pas besoin de DB au `next build`.
- Design system Tailwind v4 + shadcn déjà en place (phase 3.5).
- 12 collections + 5 globals, tous référencés dans `payload.config.ts`.
- 7 scripts d’import (`pages`, `procedures`, `documents`, `news`, `redirects`, `people`, `events`) + `seed` + `import-all`.
- Sources legacy présentes : `legacy/outputs/*.csv` (crawl phase 1).

## Environnement détecté

| Élément | État |
|---|---|
| `.env` | **Absent** avant l’audit. Créé spécifiquement pour l’audit (pointe vers un Postgres Docker dédié `mairie-audit-pg` sur le port `5433`). |
| `.env.example` | Présent, correct. |
| Postgres « système » Windows | Actif sur `127.0.0.1:5432`, utilisateur `payload` **inexistant** (la DB du projet n’y a jamais été créée). |
| Docker Desktop | Installé, démarré pendant l’audit. |
| `docker-compose.yml` | Présent, mappe sur `5432` (conflit avec le Postgres système). Non démarré dans cet environnement. |
| Dossier `media/` (storage Payload) | **Absent**. Confirme qu’aucun upload n’a jamais été persisté. |
| Dossier `legacy/outputs/downloads/` | **Absent**. Les manifestes `wget` n’ont jamais été exécutés. |
| Variable système Windows `DATABASE_URL` | Présente (port `5432`) — elle prend le dessus sur `.env` tant que non surchargée dans le shell. |

## Base détectée (audit réel)

Conteneur dédié `mairie-audit-pg` (Docker, port 5433) interrogé via Payload avec `DATABASE_PUSH=true`. Schéma Payload **créé automatiquement** par le premier appel (table vide, donc on est bien sur l’état « base fraîche »).

Résultat du comptage par `payload.count` :

| Collection | Total | Publiés (si applicable) |
|---|---|---|
| users | **0** | — |
| media | **0** | — |
| pages | 0 | 0 |
| news | 0 | 0 |
| events | 0 | 0 |
| procedures | 0 | 0 |
| documents | 0 | 0 |
| elected-officials | 0 | — |
| municipal-staff | 0 | — |
| commissions | 0 | — |
| associations | 0 | — |
| redirects | 0 | — |

Globals (tous existent mais **vides** — valeurs par défaut du schéma Payload uniquement) :

| Global | Statut |
|---|---|
| `site-settings` | Existe. `communeName`, `address`, `phone`, `email` **tous vides**. |
| `home-page` | Existe. `title` = "Accueil" (défaut), `hero.heading` **vide**. |
| `header-navigation` | Existe. `items` = **0**. |
| `footer` | Existe. `columns` = **0**, pas de `copyright`. |
| `alert-banner` | Existe. `enabled` = **false**. |

## Constat principal

**Aucun import n’a jamais été exécuté sur une base de ce projet.** Les scripts sont en place, ils compilent, ils sont non destructifs et idempotents, mais aucun contenu n’a encore atterri dans Payload. Ni médias, ni pages, ni news, ni documents, ni élus, rien.

Le front tel qu’il est aujourd’hui, servi par une base vide, afficherait :
- `/` : hero avec titre par défaut, pas de news, pas de blocs.
- `/contact` : `EmptyState` "Coordonnées à compléter".
- toutes les listes (`/demarches`, `/documents`, `/actualites`, `/mairie/elus`, `/mairie/agents`, `/mairie/commissions`, `/associations`, `/agenda`) : `EmptyState`.
- les hubs documentaires (`/mairie/conseils-municipaux`, `/mairie/arretes`, `/mairie/urbanisme`) : `EmptyState`.

**Ce n’est pas un bug**, c’est juste l’état réel. Il suffit de lancer `seed` puis `import:all` avec un `.env` correct pour déclencher la montée en contenu.

## Bon signe sur les sources

- Le site legacy `mairiedesclefs.fr` répond en HTTP 200 (HEAD testé sur un PDF et une page HTML).
- `migration_matrix.csv` contient **482 URLs exploitables** (480 en HTTP 200).
- 219 PDFs référencés, 24 images, 222 HTML utiles.
- Les scripts d’import peuvent donc télécharger les fichiers en direct (pas besoin de `wget` préalable).

## État global

- Repo / code : **OK**.
- Design system : **OK**.
- Routes / templates : **OK**.
- Base de données : **VIDE**.
- Contenus Payload : **VIDES**.
- Médias : **VIDES**.
- Redirections runtime : **NON APPLIQUÉES** (la table sera peuplée par `import:redirects` mais le middleware Next qui les applique n’existe pas encore — seule `/page/accueil → /` est dans `next.config.ts`).

## Reproduire l’audit

```bash
# Variable DATABASE_URL temporaire (au cas où le .env n'est pas chargé)
$env:DATABASE_URL="postgres://<utilisateur>:<mot_de_passe>@127.0.0.1:5432/mairie_clefs"

# Conteneur Postgres isolé sur port 5433
docker run -d --name mairie-audit-pg `
  -e POSTGRES_USER=<utilisateur> -e POSTGRES_PASSWORD=<mot_de_passe> -e POSTGRES_DB=mairie_clefs `
  -p 5433:5432 -v mairie_audit_pg:/var/lib/postgresql/data postgres:16-alpine

# Audit read-only (crée le schéma Payload au passage si DATABASE_PUSH=true)
npm run audit:db
```

Sortie JSON complète dans la console.
