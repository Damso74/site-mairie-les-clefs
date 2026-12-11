# Checklist finale pré-prod

**État après sprint final** : base peuplée (1 068 entrées), design system, metadata OG/favicons, fallbacks, redirects runtime en place.

## Ce qui est prêt ✅

### Technique
- [x] Next.js 16 + Payload 3 + Tailwind v4
- [x] 28 routes compilées
- [x] Lint + build verts
- [x] Metadata globale (title template, OG, Twitter, robots)
- [x] `generateMetadata` par page détail (actu, démarche, élu, agent, commission, asso, événement)
- [x] `robots.ts`, `manifest.ts`, `icon.tsx`, `apple-icon.tsx`, `opengraph-image.tsx` — tous dynamiques
- [x] `middleware.ts` qui applique **459 redirections** legacy runtime, sans requête DB
- [x] Snapshot regénérable : `npm run redirects:export`

### Contenu
- [x] 218 PDFs importés dans `media`
- [x] 230 documents (94,8 % avec fichier joint)
- [x] 77 actualités canoniques
- [x] 19 démarches (stubs marqués)
- [x] 11 pages, 11 associations, 6 élus, 9 agents, 23 commissions, 4 events
- [x] Globals `site-settings`, `home-page`, `header-navigation`, `footer` peuplés
- [x] User admin créé

### UX / design
- [x] Design system v1 cohérent (tokens, composants UI, shadcn-style)
- [x] Fallbacks pour images manquantes : hero, portraits, logos
- [x] `EditorialNotice` sur les fiches sans contenu réel
- [x] `isLexicalStub` côté front → on cache les stubs d'import dans les bio / descriptions
- [x] Pagination + filtres `/documents?type=` fonctionnels
- [x] Home enrichie : quick-links + dernières actus + 2 cartes agenda / contact
- [x] Agenda scindé « à venir » / « événements récents »
- [x] Contact avec CTA rapides (Appeler / Écrire)

## Ce qui a été traité dans le sprint éditorial (20/04/2026)

- [x] **19 fiches démarches** : chapôs, contenus, contacts structurés, liens utiles officiels (score qualité 1/6 sur toutes, cf. `docs/audit-procedures.md`)
- [x] **Horaires d'ouverture** restructurés proprement (liste + mention Fermé)
- [x] **Hero + intro home** rédigés (plus de « Site en cours de migration »)
- [x] **5 actualités récentes** : chapôs nettoyés
- [x] **Agenda activé** : conseil municipal 23/04/2026 20h avec convocation PDF jointe
- [x] **AlertBanner** activée (info + lien vers la fiche conseil)
- [x] **Footer** : icônes MapPin/Phone/Mail ajoutées, suppression du doublon contact sur la home
- [x] **Rich text Lexical** : icône externe + bouton Télécharger sur les liens .pdf
- [x] **Contact structuré** + **Pièces jointes** ajoutés aux procedures, news, events, élus, agents, associations

## Ce qui reste à faire 🟡

### Bloquant pour la prod

- [ ] Uploader la **photo du maire** et l'**image hero de la home** (fallbacks jolis en place, mais vraie image > fallback)
- [ ] Vérifier que le conteneur Postgres de prod est bien sur un port non conflictuel (pas 5432 si un Postgres système tourne)
- [ ] Passer `DATABASE_PUSH=false` et générer des migrations Payload (`payload migrate:create`)
- [ ] Déployer avec un vrai `PAYLOAD_SECRET` (≥ 32 chars)
- [ ] Changer le mot de passe de l'admin

### Très souhaitable

- [ ] Photos des adjoints (5 fiches)
- [ ] Enrichir quelques actus plus anciennes (contenu complet, pas juste l'excerpt)
- [x] `import-pages` et `import-procedures` sécurisés : ne réécrivent plus les contenus éditoriaux (cf. commentaires en tête des scripts)
- [ ] Logo officiel de la commune dans le header

### SEO (20/04/2026)

- [x] **Canonical correct sur chaque page détail** (bug du canonical global `/` corrigé)
- [x] **JSON-LD GovernmentOrganization** injecté via le layout (Knowledge Graph Google, résultats administrations locales)
- [x] **JSON-LD BreadcrumbList** sur fiches démarches / actus / élus / associations / événements (affichage du chemin dans les SERP au lieu de l'URL brute)
- [x] **JSON-LD Event** sur chaque fiche événement (affichage date+lieu dans les résultats Google Agenda)
- [x] **`generateStaticParams`** sur routes dynamiques publiques (pages pré-rendues au build = temps de réponse ~0ms + meilleurs Core Web Vitals / LCP)
- [x] **Config images explicite** : `formats: ['image/avif', 'image/webp']`, `minimumCacheTTL: 30j`, `dangerouslyAllowSVG: false` (blocage SVG distant pour sécurité)
- [x] Sitemap dynamique `/sitemap.xml` (169 URL)

### Optionnel (amélioration continue)

- [ ] Logos d'associations (11)
- [ ] Photos d'agents (9)
- [ ] Enrichissement progressif des 23 commissions
- [ ] Rédiger davantage de démarches (ajout de pièces jointes pour les 5 vedettes)
- [ ] Dark mode (structure tokens prête)
- [ ] Google Search Console : soumettre le sitemap une fois le domaine pointé

## Checks obligatoires vérifiés

| Check | Statut | Commentaire |
|---|---|---|
| Home sans image hero | ✅ | `HeroFallback` : dégradé marque + silhouettes Aravis |
| Fiche élu sans photo | ✅ | `MissingPhotoFallback` : initiales sur fond marque clair |
| Fiche association sans logo | ✅ | `LogoFallback` : initiales sobres |
| Procédure stubée | ✅ | `EditorialNotice` sobre + encart contact mairie |
| Actu partielle | ✅ | `EditorialNotice` si ni contenu ni excerpt réels |
| Redirection legacy → nouvelle page | ✅ | Testable : `/page/urbanisme-2026` → `/documents` via middleware |
| Metadata de base | ✅ | `metadataBase`, OG, Twitter, robots, viewport theme |

## Séquence de déploiement recommandée

```bash
# 1. Sur la machine de travail, base de contenu à jour
npm run seed
npm run import:all        # idempotent
npm run redirects:export

# 2. Saisir P1 dans l'admin (horaires, photo maire, hero home, intro home)

# 3. Build
npm run generate:types
npm run lint
npm run build

# 4. Déploiement (Vercel / serveur)
#    - DATABASE_URL (prod)
#    - PAYLOAD_SECRET (prod, nouveau)
#    - NEXT_PUBLIC_SITE_URL (domaine final)
#    - NE PAS mettre DATABASE_PUSH=true en prod

# 5. Post-déploiement
#    - Vérifier /, /contact, /documents, /actualites, /mairie/elus
#    - Tester 2-3 redirections legacy
#    - Changer le mot de passe admin
```

## Verdict

🟢 **Pré-prod de recette : OK dès maintenant.**

🟡 **Pré-prod publique : OK après P1 (30 min de saisie).**

🔴 **Prod : OK après P1 + migrations Payload + secrets dédiés + recette faite par 1-2 personnes.**
