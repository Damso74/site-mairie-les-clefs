# Données legacy

Les exports bruts de l'ancien site (`legacy/inputs/`, `legacy/outputs/` : crawl complet,
matrice de migration, listes d'URL de PDF) ne sont pas publiés dans ce dépôt public :
ils contiennent des noms de particuliers (demandeurs d'autorisations d'urbanisme) et
d'agents. Ils servaient uniquement à la migration initiale (scripts `scripts/phase1/`
et `scripts/import/`), déjà réalisée.

Pour relancer une migration, régénérer ces fichiers à partir d'un nouveau crawl
(voir `legacy/reports/download-commands.md` et `scripts/phase1/run_phase1.py`).
