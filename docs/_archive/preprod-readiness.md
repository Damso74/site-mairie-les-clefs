# Readiness pré-prod

## Synthèse rapide

**Le site n’est pas pré-prod ready aujourd’hui**. Pas parce que le code pose problème — il ne pose pas problème, tout build et compile — mais parce que la base de contenu est vide. Aucun utilisateur final ne doit voir le site dans cet état.

## Ce qui est déjà pré-prod ready

| Zone | Pourquoi |
|---|---|
| Code Next + Payload | Lint, typecheck et build verts. |
| Schéma des collections / globals | Cohérent, versions et drafts OK sur les collections publiables. |
| Design system | Stable, responsive, accessibilité de base (`:focus-visible`, `prefers-reduced-motion`, skip-link, ARIA labels). |
| Routes publiques | 27 routes compilées, toutes en dynamique. Toutes ont un `EmptyState` propre quand la collection est vide. |
| Scripts d’import | Prêts, idempotents, upsert non destructif. |
| Composants métier | `NewsCard`, `DocumentCard`, `ProcedureCard`, `PersonCard`, `StaffCard`, `CommissionCard`, `EventCard`, `ContactCard`, `AssociationCard`, etc. — homogènes. |

## Ce qui n’est pas pré-prod ready

| Zone | Raison | Gravité |
|---|---|---|
| Contenus CMS | Base **vide** (0 entrée partout). | **Bloquant** |
| Médias (PDFs / images) | Aucun fichier uploadé. | **Bloquant** |
| Global `site-settings` | Vide (adresse / téléphone / email / horaires). Le `/contact` affichera un empty state. | **Bloquant** |
| User admin | Aucun. Impossible de se connecter à `/admin`. | **Bloquant** |
| Variable `DATABASE_URL` | Une variable système Windows (port 5432) prend le pas sur le `.env`. Risque d’import dans la mauvaise DB. | **Élevé** |
| Application des redirections | La collection `redirects` ne fait rien toute seule. Pas de middleware Next qui applique les lignes. Seule `/page/accueil → /` est dans `next.config.ts`. | **Moyen** (pour SEO / liens externes) |
| Dark mode / OG / favicons | Pas faits. | Faible |
| Parseur HTML des pages / procédures legacy | Pas fait — les stubs `migrationStub=true` resteront jusqu’à saisie manuelle. | Moyen |
| Mise en place des migrations Payload | Actuellement `DATABASE_PUSH=true` en dev. OK pour maintenant mais **à remplacer** par `payload migrate:create` avant la prod. | Moyen |

## Checklist minimale avant mise en pré-prod

### Bloquants absolus

- [ ] **Créer un vrai `.env`** avec une `DATABASE_URL` pointant vers la pré-prod et un `PAYLOAD_SECRET` ≥ 32 chars. **Neutraliser la variable Windows** (`DATABASE_URL`) ou patcher `scripts/lib/payloadScript.ts` avec `dotenv.config({ override: true })`.
- [ ] `npm run seed` — crée l’admin, peuple les globals par défaut.
- [ ] `npm run import:all` — alimente les collections depuis `legacy/outputs/`. Vérifier les compteurs finaux de chaque script.
- [ ] Remplir `site-settings` via l’admin : adresse postale, téléphone, email, horaires richText, éventuellement coordonnées GPS.
- [ ] Remplir **au moins** le titre et le sous-titre du global `home-page`. Idéalement, choisir une image de hero.
- [ ] Vérifier que la nav header et le footer ont des entrées cohérentes (normalement peuplées par le seed).

### Quasi bloquants

- [ ] Vérifier après import que `documents.withFile / documents.total` est proche de 1 (`npm run audit:db`). Si <0.8, relancer `import:documents` avec un meilleur réseau.
- [ ] Vérifier que `news.canonical > 70` et que les 5 groupes de doublons sont bien résolus (pas de doublons visibles sur `/actualites`).
- [ ] Tester manuellement une fiche de chaque type via le front : `/`, `/contact`, `/documents?type=urbanisme`, `/actualites`, `/mairie/elus`, `/mairie/agents`, `/mairie/commissions`, `/mairie/conseils-municipaux`, `/agenda`.
- [ ] Décocher `migrationStub` sur les procédures qui sont vraiment prêtes (sinon le bandeau `Alert warning` jaune reste affiché).

### Finition (utile mais non bloquant)

- [ ] Uploader quelques photos : élus (au moins maire et adjoints), hero de la home, éventuellement un logo officiel de la commune.
- [ ] Rédiger au moins 5 procédures complètes (remplacer le stub Lexical) pour que `/demarches` ait un contenu présentable.
- [ ] Ajouter un middleware Next qui consomme `redirects` pour que les anciennes URLs renvoient vers les nouvelles (SEO).
- [ ] Ajouter les métadonnées OG + favicons.
- [ ] Passer `DATABASE_PUSH` à `false` et générer les migrations Payload.

## Estimation effort restant

| Action | Effort |
|---|---|
| Corriger env, seed, import:all, re-audit | ~30 min |
| Remplir globals site (texte + horaires) | ~30 min |
| Revue visuelle de 27 routes | ~1h |
| Enrichir 5–10 procédures vedettes | 2–4 h |
| Photos élus + hero | variable, dépend des fichiers dispos |
| Middleware redirects Payload | ~1–2 h |
| Migrations Payload (au lieu de `push`) | ~30 min |

**Total pour atteindre une pré-prod montrable : 4 à 8 heures**, dont la grande majorité est de la saisie de contenu, pas du code.

## Feu pour la prod

🔴 **Non**, tant que la base est vide.

🟡 **Possible** dès que `import:all` a été joué, globals remplis, photos uploadées, procédures vedettes enrichies.

🟢 **Oui** quand les redirections legacy sont appliquées runtime, les migrations Payload en place, et 1–2 personnes ont fait une recette fonctionnelle manuelle.
