# État de la collection `media`

## Constat

| Mesure | Valeur |
|---|---|
| Entrées `media` en base | **0** |
| Images | 0 |
| PDFs | 0 |
| Entrées avec `legacyUrl` | 0 |
| Dossier `media/` à la racine (storage Payload) | **Absent** |
| Dossier `legacy/outputs/downloads/` (wget) | **Absent** |

Aucun fichier n’a jamais été uploadé dans Payload. C’est cohérent avec l’audit global : les imports n’ont pas tourné.

## Corpus disponible (phase 1)

D’après les CSV du crawl :

| Type | Nombre d’URLs | Manifeste |
|---|---|---|
| PDFs référencés | **219** | `legacy/outputs/manifest_pdfs.txt` |
| Images référencées | **24** | `legacy/outputs/manifest_images.txt` |
| HTML utiles | 222 | `legacy/outputs/manifest_html_useful.txt` |

Site legacy **joignable** : HEAD sur `https://mairiedesclefs.fr/source/conseils/convocations/2026/20260423-convocation.pdf` → HTTP 200 (193 KB).

## Stratégie prévue par les scripts

- `import:documents` fait un `fetch()` direct sur l’URL du PDF, transforme le buffer en entrée `media` via `payload.create({ collection: 'media', file: { data, mimetype, name, size } })`, puis crée l’entrée `documents` et relie `documents.file = mediaId`.
- Timeout 25 s par fichier. Si le fetch échoue, l’entrée `documents` est quand même créée avec `importNote` indiquant le problème et `legacyUrl` conservée.
- Les **images** ne sont pas importées automatiquement par un script dédié : elles seront uploadées manuellement dans l’admin (hero home, photos élus/agents, logos associations). Le CSV `image_urls.csv` ne sert pour l’instant qu’à connaître le corpus disponible.

## Documents sans fichier, à quoi ça ressemble

Le composant `DocumentCard` gère proprement les 3 cas :

1. `file` présent + `legacyUrl` → lien **« Télécharger le document »** (vers le media Payload).
2. Pas de `file` mais `legacyUrl` → lien **« Lien d’origine »** (vers le PDF sur l’ancien site, discret).
3. Ni l’un ni l’autre → texte **« Fichier non disponible »** (gris).

Donc même si un fetch PDF échoue, la fiche document reste navigable.

## Usage actuel des legacy URLs côté front

Rappel des endroits où un `legacyUrl` est encore affiché :

- `DocumentCard` (fallback si pas de file).
- `LegacySourceNote` (bas de page — actualité, élu, agent, association, document, événement, commission, page institutionnelle).

**Objectif** : à chaque fois qu’un contenu est enrichi en admin et qu’on n’a plus besoin de pointer vers le site legacy, vider `legacyUrl` pour faire disparaître proprement ces mentions.

## Action recommandée

1. Ne **pas** télécharger manuellement les PDFs avec `wget`. `import:documents` le fait proprement.
2. Après un `import:all`, vérifier :
   - `SELECT mime_type, count(*) FROM media GROUP BY mime_type;` ou relancer `npm run audit:db`.
   - Si `media.pdfs < 200`, lister les entrées `documents` sans `file` et regarder leur `importNote` pour comprendre les échecs.
3. Pour les images (hero, photos) : uploader via l’admin Payload au fil de l’eau.

## Statut

**VIDE** — conforme à la situation globale. Récupérable avec un seul `import:all` bien lancé.
