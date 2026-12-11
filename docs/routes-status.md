# Statut des routes publiques

État à la fin de la phase 4.

Légende :
- ✅ **CMS** : branchée sur Payload, données réelles, templates phase 3.5.
- 🧱 **Stub** : page propre mais sans source CMS (placeholder `WorkInProgress`).
- 🔁 **Redirect** : géré hors page (next.config ou collection `redirects`).

## Index

| Route | Source Payload | Statut | Notes |
|-------|----------------|--------|-------|
| `/` | global `home-page` + `news` | ✅ CMS | Hero, quick links, actus récentes. |
| `/contact` | global `site-settings` | ✅ CMS | `ContactCard`. |
| `/demarches` | `procedures` | ✅ CMS | Pagination, filtre par `_status`. |
| `/demarches/[slug]` | `procedures` | ✅ CMS | Bandeau si `migrationStub`. |
| `/documents` | `documents` | ✅ CMS | **Phase 4** : filtres par type + compteurs. |
| `/actualites` | `news` (canoniques) | ✅ CMS | Pagination. |
| `/actualites/[slug]` | `news` | ✅ CMS | |
| `/agenda` | `events` | ✅ CMS | **Phase 4** — hub legacy masqué. |
| `/agenda/[slug]` | `events` | ✅ CMS | **Phase 4** — dates/lieu formatés. |
| `/mairie` | (statique) | ✅ | Index avec 6 sections. |
| `/mairie/elus` | `elected-officials` | ✅ CMS | |
| `/mairie/elus/[slug]` | `elected-officials` | ✅ CMS | |
| `/mairie/agents` | `municipal-staff` | ✅ CMS | **Phase 4**. |
| `/mairie/agents/[slug]` | `municipal-staff` | ✅ CMS | **Phase 4**. |
| `/mairie/commissions` | `commissions` | ✅ CMS | **Phase 4**. |
| `/mairie/commissions/[slug]` | `commissions` | ✅ CMS | **Phase 4**. |
| `/mairie/conseils-municipaux` | `documents?type=conseil_municipal` | ✅ CMS | **Phase 4** — listing doc filtré. |
| `/mairie/conseils-municipaux/[slug]` | `documents` | ✅ CMS | **Phase 4** — détail doc. |
| `/mairie/arretes` | `documents?type=arrete_maire` | ✅ CMS | **Phase 4** — listing doc filtré. |
| `/mairie/urbanisme` | `documents?type=urbanisme` | ✅ CMS | **Phase 4** — listing doc filtré. |
| `/associations` | `associations` | ✅ CMS | |
| `/associations/[slug]` | `associations` | ✅ CMS | |
| `/village/[segment]` | `pages` (publicPath) | ✅ CMS | |
| `/p/[slug]` | `pages` (slug) | ✅ CMS | |
| `/page/accueil` → `/` | next.config | 🔁 Redirect | |

## Routes encore en stub

Plus aucune depuis la phase 4. Le composant `WorkInProgress` reste disponible pour toute future page nouvelle (ex. futur `/urbanisme/plu`) qui n’aurait pas encore de contenu.

## Points de vigilance

- **`/mairie/arretes`** et **`/mairie/urbanisme`** : pas de page détail dédiée pour l’instant. Les documents sont téléchargeables directement depuis la carte. Une page détail pourrait être ajoutée plus tard via le même template que `/mairie/conseils-municipaux/[slug]`.
- **Documents sans fichier joint** : affichent `Fichier non disponible` ou un fallback `Lien d’origine` vers le legacy si `legacyUrl` existe.
- **Filtres `/documents?type=...`** : Next.js rend la page en dynamique (layout `(site)` = `force-dynamic`), donc le filtre fonctionne sans mise en cache parasite.

## Checklist avant mise en ligne

- [ ] Remplir `site-settings` (adresse, phone, email, horaires, coordonnées).
- [ ] Photos et bios des élus et agents.
- [ ] Résumés des commissions.
- [ ] Vérifier au moins 3–5 démarches sans `migrationStub` pour le lancement.
- [ ] Vérifier que l’import `documents` a bien téléchargé les PDFs (sinon lancer `import:documents` avec réseau OK).
- [ ] Désactiver `DATABASE_PUSH` en prod, utiliser les migrations Payload.
