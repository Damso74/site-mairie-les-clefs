# État d’exécution des imports

**Constat mesuré** : tous les compteurs Payload sont à zéro. Aucun script d’import n’a jamais été exécuté sur la base du projet.

## Scripts identifiés

| Script | Commande npm | Cible Payload | Source | État du code |
|---|---|---|---|---|
| Seed | `npm run seed` | users (admin), globals | — | ✅ Prêt |
| Pages | `npm run import:pages` | `pages` | `migration_matrix.csv` (target=pages) | ✅ Prêt |
| Procedures | `npm run import:procedures` | `procedures` | `migration_matrix.csv` (target=procedures) | ✅ Prêt |
| Documents | `npm run import:documents` | `documents` + `media` (PDFs) | `migration_matrix.csv` + `pdf_urls.csv` | ✅ Prêt |
| News | `npm run import:news` | `news` | `migration_matrix.csv` + `news_duplicates.csv` | ✅ Prêt |
| Redirects | `npm run import:redirects` | `redirects` | `migration_matrix.csv` + `news_duplicates.csv` | ✅ Prêt |
| People | `npm run import:people` | `elected-officials`, `municipal-staff`, `commissions`, `associations` | `migration_matrix.csv` | ✅ Prêt (upsert non destructif depuis phase 4) |
| Events | `npm run import:events` | `events` | `migration_matrix.csv` | ✅ Prêt (upsert non destructif depuis phase 4) |
| All | `npm run import:all` | enchaîne les 7 | — | ✅ Prêt |
| Audit | `npm run audit:db` | — | lit Payload | ✅ Ajouté en phase 4.5 |

## Statut d’exécution réel

| Script | Lancé ? | Collection résultante | Volume mesuré |
|---|---|---|---|
| seed | **non** | users / globals | 0 user, globals vides |
| import:pages | **non** | pages | 0 |
| import:procedures | **non** | procedures | 0 |
| import:documents | **non** | documents, media | 0 / 0 |
| import:news | **non** | news | 0 |
| import:redirects | **non** | redirects | 0 |
| import:people | **non** | elected-officials / municipal-staff / commissions / associations | 0 / 0 / 0 / 0 |
| import:events | **non** | events | 0 |

## Volumes cibles prévisibles (d’après `migration_matrix.csv`)

Ces chiffres indiquent **ce que chaque import devrait produire s’il est lancé sans erreur réseau** :

| Collection cible | Lignes dans la matrice |
|---|---|
| documents | 266 (176 urbanisme, 48 arrêtés, 32 conseils, 7 brochures, 3 autres) |
| news | 84 (avec 5 groupes de doublons → ~79 entrées canoniques) |
| commissions | 24 |
| procedures | 19 |
| associations | 12 |
| pages | 11 |
| municipalStaff | 10 |
| electedOfficials | 7 |
| events | 4 |
| redirects | 2 (via matrice) + toutes les variantes news (5) |
| media | 23 (images référencées) + 219 PDFs à fetch via `import:documents` |

## Risques / trous détectés

1. **Variable système `DATABASE_URL` sur port 5432** masque le `.env`. Tout script lancé sans surcharge va se connecter sur la mauvaise instance. À corriger :
   - soit supprimer la variable Windows (`[Environment]::SetEnvironmentVariable('DATABASE_URL', $null, 'User')`),
   - soit systématiquement surcharger dans le shell,
   - soit modifier `scripts/lib/payloadScript.ts` pour forcer le chargement `.env` avec override (`dotenv.config({ override: true })`).
2. **Téléchargement des PDFs** : `import-documents` fait un `fetch` direct sur les URLs du crawl (timeout 25 s par fichier). 219 PDFs → compter ~5–10 minutes avec un bon réseau. Vérifier avant lancement que le site legacy est joignable (testé OK dans cet audit).
3. **Pas de parseur HTML** : `import:pages` et `import:procedures` ne font que poser un stub Lexical avec un renvoi vers l’URL legacy. Le contenu réel n’est donc pas importé. À faire en phase future si on veut éviter la saisie manuelle.
4. **Variante Node 22.12** génère un warning EBADENGINE sur `eslint-visitor-keys`. Non bloquant.
5. **`docker-compose.yml` utilise le port 5432** : conflit avec le Postgres système local. Soit modifier le port d’exposition, soit arrêter le Postgres local avant `docker compose up`. Cet audit a contourné le problème en créant un conteneur ad-hoc sur `5433`.
6. **Pas de commit Payload de schéma** : tout repose sur `DATABASE_PUSH=true`. C’est OK pour dev/pré-prod, mais il faudra passer à des migrations Payload (`payload migrate:create`) avant la prod.

## Action recommandée

Dans cet ordre :

1. Corriger la variable d’env (ou fixer `dotenv` en `override`) pour éviter les faux départs.
2. Lancer `npm run seed` — crée l’admin et peuple les globals avec des valeurs par défaut.
3. Lancer `npm run import:all`. Observer les logs : chaque script affiche son compteur final.
4. Relancer `npm run audit:db` → les chiffres doivent être non nuls.
