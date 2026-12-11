# Archives — historique des phases

Ces documents retracent les étapes de construction du projet (phases 1 → 4.5). Ils ne sont **plus la référence active** mais restent utiles pour comprendre les décisions passées ou relire le raisonnement d'une phase.

La doc vivante est dans [`../`](../) (voir `docs/README.md`).

## Contenu

### Runbooks successifs
- `activation-runbook.md` — première activation de la base (seed + imports initiaux)
- `phase3-runbook.md` — runbook phase 3 (connexion front → Payload)
- `phase4-runbook.md` — runbook phase 4 (routes secondaires)

### Audits intermédiaires
- `audit-real-state.md` — audit avant activation (base vide)
- `post-import-audit.md` — audit après `import:all` initial
- `preprod-readiness.md` — première checklist pré-prod (remplacée par `preprod-final-checklist.md`)
- `content-import-status.md` — statut après imports
- `import-execution-status.md` — statut script par script
- `media-status.md` — statut initial des médias (remplacé par `legacy-recovery-report.md`)

### Spécifications phases 1-2
- `architecture-content.md` — vision initiale de l'architecture contenu
- `content-model-mapping.md` — mapping legacy → Payload
- `nextjs-architecture-v1.md` — choix Next.js
- `payload-schema-v1.md` — première version du schéma Payload
- `import-strategy.md` — stratégie d'import
- `redirect-strategy.md` — stratégie de redirections (la v finale est dans `../redirect-runtime.md`)
- `mvp-roadmap.md` — roadmap initiale

## Règle

**Ne pas supprimer ces fichiers.** Ils constituent la trace des choix du projet. Les enrichir si besoin, mais privilégier les docs de la racine pour tout ce qui concerne l'état actuel.
