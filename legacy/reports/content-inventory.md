# Inventaire de contenu — phase 1

Source principale : `legacy/inputs/interne_tous.csv` (crawl). Compléments : `interne_images.csv`, `interne_pdf.csv` pour l’union des médias.

## Synthèse quantitative

- **Total d’URLs (export principal)** : 482
- **HTML utiles** (HTTP 200, `text/html`) : 221
- **dont pages à chemins métier prioritaires** (`USEFUL_HTML_PREFIXES` dans `parse_exports.py`) : 221
- **PDFs** (union, statut 200 dans l’export où présent) : 218
- **Images** (union, statut 200) : 23
- **Ressources cassées** (statut ≠ 200, export principal) : 2
- **Groupes d’actualités dupliquées** (/nouvelle/, ≥2 URLs / groupe) : 5

## Répartition par `content_family` (matrice)

- **agenda** : 4
- **asset** : 24
- **association** : 12
- **brochure** : 7
- **commission** : 24
- **council** : 31
- **document** : 228
- **elected_official** : 7
- **news** : 84
- **page** : 13
- **procedure** : 19
- **staff** : 10
- **technical** : 19

## Répartition par `action` (matrice)

- **keep** : 437
- **merge** : 23
- **remove** : 18
- **review** : 2
- **rewrite** : 2

## Anomalies ou points notables

- Mélange d’hôtes www / sans-www (474 vs 8 occurrences) — normaliser en phase 2.
- La racine `/` répond en 302 vers `/page/accueil` (comportement attendu, à gérer en redirection Next).
- 1 URL(s) en 404 à traiter (liens morts ou contenus retirés).

## Hypothèses

- Les colonnes CSV françaises sont mappées automatiquement (`Adresse` → URL, etc.).
- Les pages HTML hors familles métier sont incluses dans `html_urls.csv` ; la matrice peut les marquer `review` selon le chemin.
- Les `proposed_new_url` sont des **placeholders** `/fr/...` pour la phase 2, pas l’URL finale du futur site.