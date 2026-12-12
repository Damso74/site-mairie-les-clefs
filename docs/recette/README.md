# Recette finale — mode d'emploi

## Filtres, pagination et agenda hors ligne

Après installation des dépendances, exécuter `npm test`. La CI lance les mêmes
tests sans serveur ni base de données. Avec Node 24, on peut aussi les lancer sans `tsx` :

```bash
node --test tests/listing-params.test.mjs tests/dates.test.mjs tests/events.test.mjs
```

Les tests de l’agenda vérifient les filtres construits en mémoire. La recette sur le
site doit aussi confirmer les résultats de Payload.

### Documents

- `/documents?q=budget&q=voirie&year=2026abc` garde « budget » et ignore l’année invalide.
- `/mairie/arretes?q=voirie&page=99999` revient en première page en conservant « voirie » si cette page n’existe plus.
- Une recherche sans résultat affiche le message prévu, sans redirection en boucle.
- Sur `/documents?type=brochure&year=2099&q=budget`, si 2099 est absente, le sélecteur indique « 2099 (0) ». Choisir « Toutes les années » conserve le type et la recherche.
- Changer d’année immédiatement après la frappe conserve la saisie et le focus clavier. Vérifier le retour arrière, la réinitialisation et la disparition de l’indicateur de recherche.

### Agenda et dates

- À 11 h, un événement publié de 10 h à 18 h figure dans « En cours et à venir » et reste éligible aux trois cartes de l’accueil. À 18 h, il rejoint les événements récents. Sans fin renseignée, un rendez-vous est ponctuel.
- Vérifier que les deux dates d’un événement sur plusieurs jours apparaissent sur la carte. Les fiches, les cartes et l’accueil affichent les dates en heure de Paris, y compris au changement d’année.

## Fichiers disponibles

| Fichier | À faire avec | Usage |
|---|---|---|
| `grille-recette.md` | Coller dans **Notion** / GitHub / n'importe quel lecteur Markdown | Recette complète avec cases à cocher, 4 sprints, verdict final |
| `grille-recette.csv` | Importer dans **Google Sheets / Excel** | Vue filtrable par Sprint / Priorité / Statut |
| `smoke.md` (ce fichier) | Référence `npm run recette:smoke` | Vérif automatique des points techniques |

## Workflow recommandé (2 passes)

### Passe 1 — Admin & contenu (Sprints 1 & 2)

1. Ouvrir `grille-recette.md` dans ton outil préféré.
2. Traiter les lignes **Sprint 1** (globals + médias) — 30 à 45 min.
3. Traiter les lignes **Sprint 2** (5 démarches + 5-10 actus + 3 events) — 1 à 2 h.
4. Cocher au fur et à mesure.

### Passe 2 — Recette fonctionnelle (Sprint 3)

1. Lancer `npm run dev`.
2. Ouvrir la grille à côté.
3. Parcourir chaque page listée (Home, Contact, Démarches, Documents, Actus, Élus, Agents, Commissions, Assos, Agenda).
4. Pour chaque ligne : cocher ✅ / ⚠️ / 🕓 / 🚩.

### Passe 3 — Recette technique (Sprint 4)

1. Serveur dev toujours démarré.
2. Dans un autre terminal :

```bash
npm run recette:smoke
```

3. 31 vérifications automatiques en ~20 s :
   - 13 pages clés répondent (200)
   - 3 filtres documents
   - 7 redirects legacy
   - 5 endpoints metadata (robots, icon, apple-icon, opengraph, manifest)
   - 3 vérifs HTML (title, og:title, og:description)
4. Tout doit être ✅. Si une ligne est ❌ :
   - redirects → `npm run redirects:export` puis redémarrer le dev
   - pages en 500 → vérifier la DB (`docker ps`)
   - metadata → vérifier `src/app/{robots,manifest,icon,apple-icon,opengraph-image}.{ts,tsx}`

### Mobile

Le smoke ne teste pas le rendu mobile. Utilise DevTools Chrome (F12 → Toggle device toolbar) aux largeurs **390px** / **768px** / **1280px** en suivant la section « Mobile » de la grille.

## Sortie du smoke (exemple réel)

```
════════════════════════════════════════════════════
🧪  RECETTE SMOKE — base : http://localhost:3000
════════════════════════════════════════════════════

── Pages ──
  ✅ P.1  Home / [200]
  ✅ P.2  Contact /contact [200]
  ...
── Redirects ──
  ✅ R.1  /page/accueil → / [308]
  ✅ R.2  /page/histoire → /village/histoire [308]
  ...
── Metadata ──
  ✅ M.1  /robots.txt [200]
  ✅ M.2  /icon [200]
  ...

────────────────────────────────────────────────────
  Résultat : 31/31 checks OK (100 %)
────────────────────────────────────────────────────
🎉  Toutes les vérifications automatiques sont vertes.
```

## Cibler un autre serveur (prod, préprod)

```bash
npm run recette:smoke -- --base=https://preprod.mairie-les-clefs.fr
# ou
RECETTE_BASE_URL=https://preprod.mairie-les-clefs.fr npm run recette:smoke
```

## Import CSV dans Google Sheets

1. Ouvrir Google Sheets → **Fichier → Importer → Importer**.
2. Choisir `grille-recette.csv`.
3. Type de séparateur : **Virgule**.
4. Ensuite, transformer les colonnes :
   - Colonne **Priorité** → conditional formatting (rouge pour `BLOQUANT`, orange pour `P1`, jaune pour `P2`, gris pour `P3`).
   - Colonne **Statut** → data validation avec liste : `OK / À corriger / Plus tard / Bloquant / NA`.
5. Filtrer par Sprint ou Priorité pour avancer bloc par bloc.

## Import dans Notion

1. Ouvrir une page Notion.
2. Coller le contenu de `grille-recette.md` (tout).
3. Notion convertit automatiquement les tableaux en blocs tableau.
4. Cliquer sur chaque ☐ pour cocher en ✅.

## Verdict final

- ✅ **Prêt pour pré-prod publique** quand les lignes marquées **BLOQUANT** sont toutes faites + 5 démarches enrichies + 5 actus enrichies + smoke 31/31 + mobile OK.
- 🟡 **Pré-prod de recette** : dès maintenant (rien ne manque pour faire tester le site à quelqu'un).

## Fichiers à connaître côté code

| Fichier | Rôle |
|---|---|
| `scripts/recette/smoke.ts` | Script de vérification automatique |
| `src/middleware.ts` | Redirections runtime (testées par smoke) |
| `src/lib/redirects.generated.ts` | Snapshot des 459 redirections |
| `scripts/redirects/export-redirects.ts` | Régénère la snapshot depuis Payload |
| `src/app/robots.ts`, `manifest.ts`, `icon.tsx`, `apple-icon.tsx`, `opengraph-image.tsx` | Metadata de marque (testés par smoke) |
