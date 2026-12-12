# Mairie des Clefs — site Next.js + Payload CMS

Projet **monorepo simple** (un seul paquet) : front public Next.js (App Router) + admin Payload + API REST/GraphQL.

## Prérequis

- Node.js 20+
- PostgreSQL 16+ (ou `docker compose up -d` avec le fichier fourni)

## Installation

1. Copier l’environnement :

   ```bash
   cp .env.example .env
   ```

2. Démarrer Postgres (option local) :

   ```bash
   docker compose up -d
   ```

3. Définir `DATABASE_URL`, `PAYLOAD_SECRET` (chaîne longue aléatoire), `NEXT_PUBLIC_SITE_URL` (URL canonique, ex. `https://www.mairiedesclefs.fr`).

4. En **développement**, pour pousser le schéma sans migrations formelles :

   ```env
   DATABASE_PUSH=true
   ```

5. Installer et lancer :

   ```bash
   npm install
   npm run generate:types
   npm run generate:importmap
   npm run dev
   ```

6. Ouvrir :

   - Site : [http://localhost:3000](http://localhost:3000) — la home répond en **200** sur `/` (pas de 302 racine).
   - Admin Payload : [http://localhost:3000/admin](http://localhost:3000/admin) — créer le **premier utilisateur** (compte admin).

## Structure utile

- `payload.config.ts` — configuration Payload (point d’entrée).
- `src/payload/collections/` — collections métier.
- `src/payload/globals/` — globaux (home, paramètres, navigation…).
- `src/app/(payload)/` — routes admin / API générées (convention Payload 3).
- `src/app/(site)/` — routes publiques.
- `docs/` — architecture phase 2 (schéma, routes, redirections, MVP).

## Scripts

| Script | Rôle |
|--------|------|
| `npm run dev` | Next + Payload en dev |
| `npm run build` | Build production |
| `npm run generate:types` | Régénère `src/payload-types.ts` |
| `npm run generate:importmap` | Régénère `src/app/(payload)/admin/importMap.js` |
| `npm run lint` | Vérification TypeScript (`tsc --noEmit`) |
| `npm test` | Tests des filtres, de la pagination, des dates et de l’agenda, sans serveur ni base de données |

## Phase 1 (données legacy)

Les exports bruts de l’ancien site ne sont pas publiés (données personnelles) : voir `legacy/README.md`. Modèle de contenu : `docs/_archive/content-model-mapping.md`.

## Production

- Ne pas laisser `DATABASE_PUSH=true` : utiliser `payload migrate` et migrations versionnées.
- Définir `PAYLOAD_SECRET` et URLs réelles.
- Gérer les redirections apex → `www` au niveau CDN ou middleware (voir `docs/redirect-strategy.md`).
