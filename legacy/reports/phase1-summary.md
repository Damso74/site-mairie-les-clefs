# Résumé phase 1

## Prêt pour la phase 2

- Fichiers CSV d’inventaire et `migration_matrix.csv` générés sous `legacy/outputs/`.
- Manifestes texte pour wget : `manifest_pdfs.txt`, `manifest_images.txt`, `manifest_html_useful.txt`.
- Liste des ressources cassées et des doublons d’actualités (si applicables).

## À revoir manuellement

- **Lignes `action=review` dans la matrice** : ~2 (ordre de grandeur — vérifier dans le CSV).
- **URLs non 200** : 2 entrées à traiter (redirections, 404, contenus manquants).
- **Fusion d’actualités** : 5 groupe(s) listé(s) dans `news_duplicates.csv`.

## Points de vigilance

- Mélange d’hôtes www / sans-www (474 vs 8 occurrences) — normaliser en phase 2.
- La racine `/` répond en 302 vers `/page/accueil` (comportement attendu, à gérer en redirection Next).
- 1 URL(s) en 404 à traiter (liens morts ou contenus retirés).
- Cohérence **www** vs **apex** : homogénéiser les URLs avant import médias.
- Vérifier les PDFs et images référencés uniquement hors export principal (peu probable) via crawls complémentaires si besoin.