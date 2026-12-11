# Architecture Next.js (App Router) v1

## Structure des dossiers

- `src/app/(payload)/` : admin Payload, API REST, GraphQL (généré / conventions Payload 3).
- `src/app/(site)/` : site public — **toutes les routes métier** listées ci-dessous.
- `src/payload/` : configuration métier Payload (collections, globals).
- `src/components/` : composants UI réutilisables (placeholders en phase 2).
- `src/lib/` : utilitaires (client Payload, helpers routes).

## Routes publiques retenues

| URL | Usage |
|-----|--------|
| `/` | Home canonique (**200**) — contenu depuis global `home-page` |
| `/mairie` | Hub mairie (placeholder → contenu CMS phase 3) |
| `/mairie/elus` | Liste élus |
| `/mairie/elus/[slug]` | Fiche élu |
| `/mairie/agents` | Liste agents |
| `/mairie/agents/[slug]` | Fiche agent |
| `/mairie/commissions` | Liste commissions |
| `/mairie/commissions/[slug]` | Détail commission |
| `/mairie/conseils-municipaux` | Hub conseils / délibérations |
| `/mairie/conseils-municipaux/[slug]` | Document ou séance (selon modèle final) |
| `/mairie/urbanisme` | Hub urbanisme / documents |
| `/mairie/arretes` | Hub arrêtés |
| `/demarches` | Liste démarches |
| `/demarches/[slug]` | Fiche démarche |
| `/actualites` | Liste actualités |
| `/actualites/[slug]` | Article |
| `/agenda` | Liste événements |
| `/agenda/[slug]` | Détail événement |
| `/associations` | Liste associations |
| `/associations/[slug]` | Détail association |
| `/documents` | Recherche / liste documentaire |
| `/village/histoire` | Page institutionnelle (collection `pages` ou global selon arbitrage) |
| `/village/blason` | Idem |
| `/village/en-images` | Idem |
| `/contact` | Contact (données `site-settings` + formulaire phase ultérieure) |

## Intégration Payload

- **Preview** : à brancher en phase 3 (`draftMode` + route preview secrétisée).
- **Données** : `getPayload({ config })` dans les Server Components des pages `(site)`.

## Fichiers de configuration

- `payload.config.ts` (racine) : point d’entrée unique référencé par l’alias `@payload-config`.
- `next.config.ts` : `withPayload`, `redirects` pour `/page/accueil` → `/`.

## Ajustements vs phase 1

- Les `proposed_new_url` type `/fr/...` sont **abandonnés** au profit des chemins ci-dessus (sans préfixe de locale pour la v1).
