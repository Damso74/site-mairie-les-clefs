# AGENTS.md

## Learned User Preferences

- Toujours répondre et documenter en français.
- Travailler de façon incrémentale, propre, vérifiable, avec un mini plan (5 à 10 lignes) avant d'exécuter.
- Garder une logique simple, maintenable, sans usine à gaz ni sophistication inutile.
- Ne jamais supprimer de fichiers existants ; si un chemin manque, créer l'arborescence nécessaire.
- Si un fichier attendu semble absent, chercher un équivalent dans le repo avant de conclure qu'il manque.
- Préférer le CSS centralisé (tokens, design system) plutôt que du CSS dispersé, pour la maintenance et la performance.
- Pas de refonte visuelle globale une fois le design system posé ; seules des retouches ciblées sont acceptables.
- UI attendue : sobre, lisible, institutionnelle, moderne, durable — pas d'effet « startup bling-bling ».
- Demander au maximum 5 questions ciblées, et uniquement après inspection et tentative raisonnable.
- Annoncer clairement toute action destructive ou modification de config/script ; pour les enrichissements automatiques depuis le legacy, rester non destructif (ne jamais écraser un champ enrichi manuellement, ne remplir que les champs vides ou clairement stubés).
- Respecter le découpage par phases : ne pas anticiper sur une phase future non demandée.
- Pas d'écriture inclusive dans les textes du site (élus, contenus éditoriaux).

## Learned Workspace Facts

- Projet : migration du site WordPress de la mairie des Clefs (https://www.mairiedesclefs.fr/) vers Next.js + Payload CMS ; la source legacy n'est plus accessible, les visuels manquants passent par upload manuel dans `/admin`.
- Stack : Next.js 16, React 19, Payload CMS 3.82 avec `@payloadcms/db-postgres` (Postgres), Tailwind CSS 4, TypeScript 5.7, tsx, sharp ; gestionnaire de paquets npm (scripts définis dans `package.json`, pas de `pnpm-lock.yaml`).
- Exports de crawl dans `legacy/outputs/` (`html_urls.csv`, `pdf_urls.csv`, `image_urls.csv`, `broken_resources.csv`, `news_duplicates.csv`, `migration_matrix.csv`) ; rapports de phase dans `legacy/reports/` (ex. `content-inventory.md`, `phase1-summary.md`).
- Scripts pilotables : `seed`, `import:pages|procedures|documents|news|redirects|people|events|all|legacy-assets`, `audit:db`, `audit:media`, `redirects:export`, `redirects:seed-loisirs` (ajoute idempotemment `/page/loisirs → /loisirs` et `/p/loisirs → /loisirs` dans la collection `redirects`), `recette:smoke`, `generate:types`, `generate:importmap`, `seed:blason`, `seed:pont-romain`, `seed:loisirs` (bascule `publicPath` à `/loisirs`, peuple le nouveau champ `sections` — Tennis+CTA vers `/associations/tennis-club-des-clefs`, Pétanque, Barbecue+lien Google Maps, Aire de jeux — et ne garde dans `gallery` que les visuels de la place non rattachés à une section ; idempotent, `--force` pour réécrire `content`/`sections`), `media:import-photos` (CSV → collection media avec optim sharp), `media:import-local` (fichier disque → media, flags `--path --slug --alt --caption [--force]`, appelée via `npx tsx` sur Windows car `npm run --` mange les flags), `media:attach-photos` (attach-map.json → pages/procédures/globals, idempotent ; overwrite ignoré si c'est déjà le même media).
- Collections Payload cibles : pages, procédures, documents, news, élus, agents, commissions, associations, events ; globals : `site-settings`, `home-page`, `header-navigation`, `footer`.
- Redirection legacy clé `/page/accueil` → `/` ; documentation de recette et pré-prod dans `docs/` (ex. `docs/recette/`, `docs/preprod-final-checklist.md`, `docs/activation-runbook.md`, `docs/media-manual-upload-plan.md`).
- Médias stockés dans `media/` (PDFs et images importés via les scripts) ; pour `next/image`, le hôte du serveur de médias doit être autorisé dans `next.config.js` (`images.remotePatterns`).
- Admin Payload localisé en français via `i18n.fallbackLanguage: 'fr'` dans `payload.config.ts` ; thème aligné sur la palette institutionnelle en surchargeant les tokens `--theme-success-*` dans `src/app/(payload)/custom.scss`.
- Convention UI admin : masquer les champs techniques legacy (`legacyUrl`, `legacyId`, `migrationNote`, `importNote`, `duplicateGroupId`, `sourceKind`) via `admin: { hidden: true }` — valeurs conservées en base, lues par `LegacySourceNote` et les scripts d'import.
- Helpers partagés : `src/payload/lib/slug.ts` (`slugify`) et `src/lib/lexical/minimal.ts` (`lexicalParagraph`, `lexicalParagraphs`) pour générer des stubs Lexical ; compte admin seed créé par `npm run seed` via `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` quand aucun utilisateur n'existe ; helpers d'affichage media : `getMediaUrl` et `getMediaAlt` dans `src/lib/media.ts`.
- Pages éditoriales : champ `heroImage` (upload unique) + `sections` (array structuré `{title, anchor?, body (richText), images[{image, caption?}], ctaLabel?, ctaHref?}` rendu par `PageSections` en zig-zag texte/photos, cf. `src/components/site/PageSections.tsx`) + `gallery` (array de `{image, caption}` pour les photos globales/résiduelles, rendu via `PageGallery`) disponibles sur la collection `pages` ; procédures ont aussi un champ `image` (upload unique) affiché en tête de fiche.
- URLs dédiées (hors `/p/<slug>`) : la page `loisirs` est servie sur `/loisirs` via une route app dédiée `src/app/(site)/loisirs/page.tsx` ; les anciennes URLs `/page/loisirs` et `/p/loisirs` sont redirigées 308 vers `/loisirs` via la collection `redirects` + `redirects:export` (snapshot dans `src/lib/redirects.generated.ts`, utilisée par le middleware). Penser à relancer `npm run redirects:export` après tout changement de la collection `redirects`.
- `.env` dev utilise `DATABASE_PUSH=true` (Payload pousse le schéma au démarrage) ; passer à `false` pour les scripts read-only ou avant la pré-prod pour éviter un push destructif ; branche par défaut `main`.
- Coordonnées officielles : Mairie de Les Clefs, 3223 rue des Clefs, 74230 Les Clefs ; tél. +33 (0)4 50 02 95 01 ; email `mairie@lesclefs.fr`.
