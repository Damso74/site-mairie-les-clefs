# Phase 3 — Runbook (Postgres + Payload + Next)

Ce document décrit les commandes pour lancer le projet en local, initialiser la base, exécuter le seed et les imports legacy.

## Prérequis

- Node.js 20+ (ou 18.20+)
- PostgreSQL 14+ accessible localement
- Fichier `.env` copié depuis `.env.example` (voir variables ci-dessous)

## Variables d’environnement

| Variable | Rôle |
|----------|------|
| `DATABASE_URL` | Chaîne de connexion Postgres |
| `PAYLOAD_SECRET` | Secret Payload (≥ 32 caractères recommandés) |
| `NEXT_PUBLIC_SITE_URL` | URL publique du site (ex. `http://localhost:3000`) |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | Compte admin créé **uniquement** si aucun utilisateur n’existe |
| `DATABASE_PUSH` | Optionnel : `true` en dev pour pousser le schéma (désactiver en prod) |

## Démarrer PostgreSQL

Selon votre installation :

- **Docker** (exemple) :  
  `docker run --name mairie-pg -e POSTGRES_USER=<utilisateur> -e POSTGRES_PASSWORD=<mot_de_passe> -e POSTGRES_DB=mairie_clefs -p 5432:5432 -d postgres:16`
- **Service Windows** : démarrer le service PostgreSQL depuis les services système ou `pg_ctl`.

Adaptez `DATABASE_URL` si utilisateur, mot de passe ou port diffèrent.

## Installation

```bash
npm install
```

## Générer les types Payload

Après toute modification des collections / globals :

```bash
npm run generate:types
```

## Lancer le site en développement

```bash
npm run dev
```

- Front public : `http://localhost:3000`
- Admin Payload : `http://localhost:3000/admin` (après seed)

## Seed initial

Crée l’admin si besoin et met à jour les globals : `site-settings`, `header-navigation`, `footer`, `home-page`, `alert-banner` (désactivé).

```bash
npm run seed
```

## Imports legacy

Les scripts lisent les CSV sous `legacy/outputs/` (voir `docs/import-strategy.md`).

Ordre recommandé (équivalent à `import:all`) :

```bash
npm run import:pages
npm run import:procedures
npm run import:documents
npm run import:news
npm run import:redirects
npm run import:people
npm run import:events
```

Ou en une fois :

```bash
npm run import:all
```

## Build production

Le layout public `(site)` est en **`force-dynamic`** : le build Next.js ne prérend pas les pages qui appellent Payload (pas besoin d’une base Postgres joignable pendant `next build`).

```bash
npm run generate:types
npm run build
npm run start
```

## Dépannage

- **Erreur de connexion DB** : vérifier que Postgres écoute et que `DATABASE_URL` est correcte.
- **Schéma désynchronisé** : en dev uniquement, `DATABASE_PUSH=true` peut aider ; en production utiliser les migrations Payload.
- **Types TS obsolètes** : relancer `npm run generate:types`.

## Redirections

- La redirection Next **/page/accueil → /** est définie dans `next.config.ts`.
- Les redirections métier importées sont stockées dans la collection Payload `redirects` (usage runtime avancé : middleware ou export — hors scope MVP front).
