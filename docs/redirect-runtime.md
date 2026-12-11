# Redirections runtime

## Stratégie

**Snapshot statique + middleware Next.**

1. La collection Payload `redirects` est la source de vérité (éditable dans l'admin).
2. Un script `npm run redirects:export` lit la collection, normalise, déduplique, et écrit `src/lib/redirects.generated.ts`.
3. Le middleware (`src/middleware.ts`) consomme cette snapshot : **aucune requête DB au runtime**.

## Pourquoi ce choix

| Alternative | Problème |
|---|---|
| Requête Payload à chaque requête | Coûteux, ajoute une latence DB sur toutes les URLs, risque si la DB est down. |
| `next.config.redirects()` | Doit être connu au build time, pas d'édition par le CMS sans redeploy. |
| Middleware + fetch interne | Plus lent, plus fragile. |
| **Snapshot statique** | ✅ O(1), Edge-compatible, site reste debout même si la DB est down. |

Trade-off accepté : toute modification dans l'admin Payload **ne prend effet qu'après** `npm run redirects:export` (+ redeploy). C'est suffisant pour un site institutionnel où les règles bougent rarement.

## Ce qui est géré

- Toutes les lignes `active = true` de la collection.
- Redirection 308 (permanent) par défaut, 307 si `permanent = false`.
- Cibles internes (`/...`) ou externes (`https://...`).
- Query string préservée.

## Ce qui est volontairement exclu

- Redirections vers `/` depuis `/` (anti-boucle trivial).
- Chemins sous `/admin`, `/api`, `/_next`, `/media`, icônes, opengraph, fichiers avec extension.
- Doublons de `from` (premier gagnant).
- Cibles identiques à la source.

## Commandes

```bash
# (Ré)générer la snapshot depuis la base
npm run redirects:export

# Volume courant
# → [redirects:export] 459 redirections exportées
```

## Flux normal

```
Requête HTTP
  → middleware (src/middleware.ts)
      → shouldSkip()  → /admin, /api, assets, extensions ?
      → normalize(pathname)
      → REDIRECT_MAP.get(path)   (lookup O(1) dans la snapshot)
      → NextResponse.redirect() 308/307
  (sinon) → NextResponse.next()
```

## Sécurité & résilience

- **Pas de boucle** : filtrage à l'export (`from === to`) + garde runtime (`entry.to === pathname`).
- **Pas de crash sur DB down** : le middleware n'accède jamais à la DB.
- **Pas d'impact sur les nouvelles routes** : si une URL n'est pas dans la snapshot, `NextResponse.next()`.
- **Admin Payload toujours accessible** : exclus par `shouldSkip`.

## Maintenance

- Ajouter une redirection : créer une ligne dans `/admin/collections/redirects`, puis `npm run redirects:export`.
- Désactiver une redirection : passer `active = false` dans l'admin, ré-exporter.
- Debug : inspecter directement `src/lib/redirects.generated.ts` — c'est un tableau lisible.

## Fichiers concernés

| Fichier | Rôle |
|---|---|
| `src/payload/collections/Redirects.ts` | Schéma Payload (source de vérité éditoriale) |
| `scripts/redirects/export-redirects.ts` | Script d'export |
| `src/lib/redirects.generated.ts` | Snapshot (généré — ne pas éditer à la main) |
| `src/middleware.ts` | Middleware Next qui applique |
| `next.config.ts` | Ne contient plus de `redirects()` (tout passe par le middleware) |
