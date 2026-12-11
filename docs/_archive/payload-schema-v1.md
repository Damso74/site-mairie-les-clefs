# Schéma Payload v1 — référence

Convention : slugs API en **kebab-case** ; noms TypeScript en **camelCase** dans le code.

## Globals

### `site-settings`

- **Rôle** : coordonnées, horaires, liens utiles, méta commune.
- **Brouillons** : non (édition directe ; impact site immédiat — à encadrer par rôles plus tard).
- **Champs clés** : `communeName`, `address` (textarea), `phone`, `email`, `openingHours` (richText), `coordinates` (groupe lat/lng optionnel), `primaryLinks` (array label+url), `socialLinks` (array).

### `home-page`

- **Rôle** : contenu de la page d’accueil servie sur **`/`**.
- **Brouillons** : **oui** (`versions`).
- **Champs clés** : `title`, `hero` (groupe titre / sous-titre / image), `highlightBlocks` (array), `seo` (title, description).

### `header-navigation`

- **Rôle** : structure du menu principal (libellé, URL interne ou externe, ordre).
- **Champs** : `items` (array : label, `linkType` internal|external, `internalPath`, `href`, `order`).

### `footer`

- **Rôle** : colonnes de pied de page, liens secondaires, mentions.
- **Champs** : `columns` (array), `legalLinks` (array), `copyright` (text).

### `alert-banner`

- **Rôle** : message temporaire (travaux, fermeture…).
- **Champs** : `enabled`, `message` (richText), `severity` (info|warning|urgent), `linkOptional`.

---

## Collections

### `users`

- **Rôle** : authentification admin (v1 : rôle admin unique).
- **Auth** : `auth: true` ; champs étendus : `fullName` (optionnel).
- **Accès** : selon utilisateur connecté ; pas d’accès public.

### `media`

- **Rôle** : fichiers (images, PDF référencés côté front si besoin).
- **Upload** : `upload: true` ; champs : `alt`, `caption`, `legacyUrl` (traçabilité migration).

### `pages`

- **Rôle** : pages institutionnelles stables (histoire, blason, en images, emploi, subventions…).
- **Brouillons** : **oui**.
- **Champs** : `title`, `slug` (unique), `summary`, `content` (richText), `seo`, `legacyUrl`.

### `news`

- **Rôle** : actualités ; absorbe `/nouvelle/*` et hubs.
- **Brouillons** : **oui**.
- **Champs** : `title`, `slug` (unique), `publishedAt`, `content`, `excerpt`, `heroImage` → relation `media`, `legacyUrl`, `duplicateGroupId` (texte — lien avec phase 1 / fusion), `canonicalSlug` (optionnel si besoin explicite).

### `events`

- **Rôle** : agenda.
- **Brouillons** : **oui** (recommandé).
- **Champs** : `title`, `slug`, `start`, `end`, `location`, `content`, `legacyUrl`.

### `procedures`

- **Rôle** : démarches (`/demarche/*`).
- **Brouillons** : **oui**.
- **Champs** : `title`, `slug`, `summary`, `content`, `contactHint`, `legacyUrl`.

### `documents`

- **Rôle** : base documentaire (PDF principalement).
- **Brouillons** : **oui**.
- **Champs** : `title`, `slug`, `documentType` (select), `category` (text), `year`, `date`, `file` → `media`, `summary`, `relatedEntity` (text), `legacyUrl`.

### `elected-officials`

- **Rôle** : élus (`/elu/*`).
- **Champs** : `name`, `slug`, `role`, `photo` → `media`, `bio` (richText), `order`, `legacyUrl`.

### `municipal-staff`

- **Rôle** : agents (`/agent/*`).
- **Champs** : `name`, `slug`, `function`, `photo`, `bio`, `legacyUrl`.

### `commissions`

- **Rôle** : commissions (`/commission/*`).
- **Champs** : `title`, `slug`, `description`, `legacyUrl`.

### `associations`

- **Rôle** : associations (`/association/*`).
- **Champs** : `title`, `slug`, `description`, `logo` → `media`, `legacyUrl`.

### `redirects`

- **Rôle** : table de redirections gérée (complément Next `redirects`).
- **Champs** : `from` (chemin legacy), `to` (chemin ou URL absolue interne), `permanent` (bool, défaut true), `active`, `notes`.

---

## Administration

- Un seul compte **admin** en v1.
- Préparation rôles futurs : rester sur `users` Payload standard ; ne pas multiplier les collections.

## Implémentation

Les définitions TypeScript vivent sous `src/payload/globals/` et `src/payload/collections/`, assemblées dans `payload.config.ts` (racine du repo).
