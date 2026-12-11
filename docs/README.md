# Documentation du projet

**Tu cherches quoi ?**

## 🔥 Au quotidien (5 fichiers)

| Besoin | Fichier |
|---|---|
| **Je fais la recette du site** | [`recette/README.md`](./recette/README.md) + [`recette/grille-recette.md`](./recette/grille-recette.md) |
| **Je vais en pré-prod / prod** | [`preprod-final-checklist.md`](./preprod-final-checklist.md) |
| **Je cherche ce qui a été récupéré automatiquement du legacy** | [`legacy-recovery-report.md`](./legacy-recovery-report.md) |
| **Je dois uploader des images manuellement** | [`media-manual-upload-plan.md`](./media-manual-upload-plan.md) |
| **Je dois enrichir les contenus éditoriaux** | [`editorial-priority-plan.md`](./editorial-priority-plan.md) |

## 📘 Référence technique (4 fichiers)

Pour comprendre **comment ça marche** sous le capot :

| Sujet | Fichier |
|---|---|
| Design system v1 (tokens, palette, composants) | [`design-system-v1.md`](./design-system-v1.md) |
| Règles d'usage UI (boutons, cartes, anti-patterns) | [`ui-guidelines.md`](./ui-guidelines.md) |
| Règles responsive / breakpoints | [`responsive-rules.md`](./responsive-rules.md) |
| Templates de pages | [`page-templates.md`](./page-templates.md) |
| Statut de chaque route publique | [`routes-status.md`](./routes-status.md) |
| Redirections runtime (middleware + snapshot) | [`redirect-runtime.md`](./redirect-runtime.md) |

## 📦 Historique des phases

Les docs suivantes retracent la construction du projet (phases 1 à 4). Elles restent utiles pour comprendre l'histoire, mais **ne sont plus la référence active** — toutes les décisions récentes sont dans les 5 fichiers du haut.

Voir [`_archive/`](./_archive/).

Y sont regroupés :
- `activation-runbook.md`, `phase3-runbook.md`, `phase4-runbook.md` — runbooks des phases successives (remplacés par `preprod-final-checklist.md`)
- `audit-real-state.md`, `preprod-readiness.md`, `post-import-audit.md`, `content-import-status.md`, `import-execution-status.md`, `media-status.md` — audits intermédiaires
- `architecture-content.md`, `content-model-mapping.md`, `nextjs-architecture-v1.md`, `payload-schema-v1.md`, `import-strategy.md`, `redirect-strategy.md`, `mvp-roadmap.md` — spécifications de phase 1-2

## 📂 Fichiers générés (rapports)

Générés automatiquement par les scripts. Ne pas éditer à la main.

- `legacy-recovery-report.assets.json` ← produit par `npm run import:legacy-assets`
- `legacy-recovery-report.contact.json` ← produit par `npm run import:legacy-contact`

## 🧭 Si tu es perdu

- **Tu viens d'arriver sur le projet** → lis `design-system-v1.md` + `routes-status.md` + `recette/README.md`. 15 minutes.
- **Tu veux savoir ce qui manque avant prod** → `preprod-final-checklist.md`.
- **Tu veux ajouter des contenus** → `editorial-priority-plan.md` + ouvrir `/admin`.
- **Tu veux tout refaire** (clone + setup) → le [`README.md`](../README.md) à la racine.
