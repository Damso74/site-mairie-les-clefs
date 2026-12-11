# Commandes de téléchargement (wget)

Exécuter depuis une console où `wget` est disponible (Git Bash, WSL, etc.). Adapter le dossier de destination.

## Variables suggérées

```bash
export DEST="legacy/outputs/downloads"
mkdir -p "$DEST/pdfs" "$DEST/images" "$DEST/html"
```

## PDFs (manifeste)

```bash
wget -x -nH --cut-dirs=0 -P "$DEST/pdfs" -i legacy/outputs/manifest_pdfs.txt
```

## Images (manifeste)

```bash
wget -x -nH --cut-dirs=0 -P "$DEST/images" -i legacy/outputs/manifest_images.txt
```

## HTML utiles (manifeste optionnel)

```bash
wget -x -nH --cut-dirs=0 -P "$DEST/html" -i legacy/outputs/manifest_html_useful.txt
```

## Manifestes utilisés

- `legacy/outputs/manifest_pdfs.txt`
- `legacy/outputs/manifest_images.txt`
- `legacy/outputs/manifest_html_useful.txt`

## Notes

- `-x` conserve la structure des chemins ; ajuster `--cut-dirs` selon le besoin.
- Respecter la charge du serveur : ajouter `--wait=1` si nécessaire.
- Les URLs sans `www` et avec `www` coexistent dans les manifestes : normaliser ensuite.