# Activation runbook — comment reproduire la montée en contenu

**Date** : 20 avril 2026.
**Résultat** : base peuplée avec **628 entrées** au total (+ 218 médias PDF).

## Corrections appliquées pour débloquer l’exécution

1. **`scripts/lib/payloadScript.ts`** : `import 'dotenv/config'` remplacé par `dotenv.config({ path: '.env', override: true })`.  
   *Raison* : la variable système Windows `DATABASE_URL` bloquait toute connexion sur le bon port tant que `dotenv` ne surchargeait pas.
2. **`scripts/import/import-all.ts`** : passage de `spawnSync('npx.cmd', [...])` à `spawnSync('npx tsx "..."', { shell: true })`.  
   *Raison* : bug Node sur Windows `EINVAL` avec `npx.cmd`. `shell: true` et commande unique contournent le problème.
3. **Scripts d’import** (`import-pages`, `import-procedures`, `import-documents`, `import-news`, `import-events`) : ajout explicite de `_status: 'published' as const` dans les payloads `data`.  
   *Raison* : Payload, quand `versions.drafts = true`, crée par défaut en `draft` même si `draft: false` est passé à `create/update`. Sans ce correctif, toutes les entrées étaient invisibles sur le front public (filtre `_status = published`).
4. **Conteneur Postgres dédié `mairie-audit-pg`** : sur le port `5433` pour éviter le conflit avec un Postgres système sur `5432`.

## Configuration d’environnement

Fichier `.env` utilisé pour l’activation (adapte les secrets pour la prod) :

```env
DATABASE_URL=postgres://<utilisateur>:<mot_de_passe>@127.0.0.1:5432/mairie_clefs
PAYLOAD_SECRET=<chaine-aleatoire-de-32-caracteres-minimum>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
DATABASE_PUSH=true
SEED_ADMIN_EMAIL=admin@mairie-les-clefs.local
SEED_ADMIN_PASSWORD=<mot-de-passe-fort>
```

## Commandes exécutées (ordre exact)

```bash
# 1. Base de données (conteneur dédié, port 5433)
docker run -d --name mairie-audit-pg \
  -e POSTGRES_USER=<utilisateur> -e POSTGRES_PASSWORD=<mot_de_passe> -e POSTGRES_DB=mairie_clefs \
  -p 5433:5432 -v mairie_audit_pg:/var/lib/postgresql/data postgres:16-alpine

# 2. (Windows uniquement, si variable parasite) supprimer ou ignorer
#    Set-Item env:DATABASE_URL "postgres://<utilisateur>:<mot_de_passe>@127.0.0.1:5432/mairie_clefs"

# 3. Seed (crée l'admin + peuple les globals)
npm run seed
# → [seed] Utilisateur admin créé : admin@mairie-les-clefs.local
# → [seed] Globals site-settings, header-navigation, footer, home-page mis à jour.

# 4. Import complet (2 min 8 s avec les 219 PDFs fetch en ligne)
npm run import:all
# → [import-pages] 11 page(s)
# → [import-procedures] 19 démarche(s)
# → [import-documents] 230 entrée(s) (225 PDFs downloadés)
# → [import-news] 77 actualité(s) canonique(s)
# → [import-redirects] 469 redirection(s)
# → [import-people] élus=6, agents=9, commissions=23, associations=11
# → [import-events] hub=1, événements=3

# 5. Audit final (read-only)
npm run audit:db
```

## Reproductibilité

- Les imports sont **idempotents** (upsert par slug) : les relancer ne duplique pas, et ne réécrase pas les champs éditoriaux déjà saisis (sauf pour `import-pages`/`import-procedures`/`import-documents`/`import-news` qui réécrivent le stub — voir « Limites » ci-dessous).
- Le seed est aussi idempotent : si un user existe déjà, il n’en crée pas d’autre.

## Limites connues

- **`import-pages` et `import-procedures`** écrivent un stub Lexical à chaque run. Si tu enrichis manuellement le `content`, un prochain `import:all` l’écrasera. À corriger plus tard par la même logique que `import-people` / `import-events` (lire la valeur courante avant écriture). Pour l’instant : enrichir ces contenus **après** le dernier import massif.
- **12 documents sans fichier** : ce sont des hubs HTML de la matrice (`/page/...`), normal, `DocumentCard` affiche le fallback « Lien d’origine ».
- **Images (`media.images = 0`)** : aucune image n’est importée automatiquement. À uploader manuellement dans l’admin Payload : hero de la home, photos des 6 élus, logos des 11 associations.

## Dépannage rapide

| Symptôme | Cause probable | Correctif |
|---|---|---|
| `authentification par mot de passe échouée pour l'utilisateur « payload »` | Variable système `DATABASE_URL` pointe ailleurs que `.env` | Le fix `override: true` de `payloadScript.ts` règle le cas ; sinon exporter explicitement dans le shell |
| `Error: spawnSync npx.cmd EINVAL` | Bug Node sur Windows | Déjà corrigé dans `import-all.ts` (`shell: true`) |
| Pages visibles dans l’admin mais absentes du front | Contenu en `draft` | Déjà corrigé par `_status: 'published'` dans les scripts |
| PDFs non importés | Site legacy inaccessible | Vérifier `https://mairiedesclefs.fr` répond en HEAD ; relancer `npm run import:documents` (idempotent) |
