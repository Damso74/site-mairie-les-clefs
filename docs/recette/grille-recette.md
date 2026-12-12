# Grille de recette — Mairie des Clefs

> À copier-coller dans Notion (tel quel, les tableaux sont supportés) ou à importer en CSV dans Google Sheets (voir `grille-recette.csv` dans le même dossier).

**Légende statut** : `OK` ✅ — `À corriger` ⚠️ — `Plus tard` 🕓 — `Non applicable` — — `Bloquant` 🚩

---

## 🎯 Sprint 1 — Admin (30 à 45 min)

### Globals à compléter

| # | Global | Champ | Attendu | Statut | Notes |
|---|---|---|---|---|---|
| 1.1 | `site-settings` | `communeName` | « Les Clefs » | ☐ | |
| 1.2 | `site-settings` | `address` | Adresse postale complète | ☐ | |
| 1.3 | `site-settings` | `phone` | Format FR lisible | ☐ | |
| 1.4 | `site-settings` | `email` | Email officiel | ☐ | |
| 1.5 | `site-settings` | `openingHours` (richText) | **Horaires mairie** | ☐ | **Bloquant pour pré-prod** |
| 1.6 | `site-settings` | `primaryLinks` | 3 à 5 liens utiles | ☐ | Optionnel |
| 1.7 | `home-page` | `hero.heading` | Accroche forte | ☐ | |
| 1.8 | `home-page` | `hero.subheading` | Phrase d'intro (1-2 lignes) | ☐ | |
| 1.9 | `home-page` | `hero.image` | **Photo de la commune** | ☐ | **Bloquant pour pré-prod** |
| 1.10 | `home-page` | `intro` (richText) | Paragraphe de bienvenue | ☐ | |
| 1.11 | `home-page` | `highlightBlocks` | 2-3 blocs à retenir | ☐ | Optionnel |
| 1.12 | `header-navigation` | `items` | 7 entrées cohérentes | ☐ | Déjà peuplé par seed |
| 1.13 | `footer` | `columns` | 2-3 colonnes de liens | ☐ | Déjà peuplé par seed |
| 1.14 | `footer` | `legalLinks` | Mentions légales, RGPD | ☐ | À ajouter si pas fait |
| 1.15 | `footer` | `copyright` | Année en cours | ☐ | Déjà peuplé par seed |

### Médias à uploader

| # | Cible | Champ | Format conseillé | Statut | Notes |
|---|---|---|---|---|---|
| 2.1 | `home-page` | `hero.image` | JPEG 1600×1200 | ☐ | |
| 2.2 | `elected-officials` / maire | `photo` | JPEG 600×600 | ☐ | |
| 2.3 | `elected-officials` / adjoint 1 | `photo` | JPEG 600×600 | ☐ | Bonus |
| 2.4 | `elected-officials` / adjoint 2 | `photo` | JPEG 600×600 | ☐ | Bonus |
| 2.5 | `associations` / logo 1 | `logo` | PNG/SVG 512×512 | ☐ | Bonus |
| 2.6 | `associations` / logo 2 | `logo` | PNG/SVG 512×512 | ☐ | Bonus |

---

## ✍️ Sprint 2 — Enrichissement contenu (1-2 h)

### Démarches prioritaires

Enrichir `content` (richText) + `summary` + `contactHint`, puis **décocher `migrationStub`** uniquement si le contenu est vraiment correct.

| # | Démarche | `summary` | `content` | `migrationStub` décoché | Statut |
|---|---|---|---|---|---|
| 3.1 | Passeport | ☐ | ☐ | ☐ | |
| 3.2 | Carte nationale d'identité | ☐ | ☐ | ☐ | |
| 3.3 | Urbanisme / service urbanisme | ☐ | ☐ | ☐ | |
| 3.4 | Listes électorales | ☐ | ☐ | ☐ | |
| 3.5 | Restaurant scolaire / école | ☐ | ☐ | ☐ | |

### Actualités prioritaires (5 à 10 plus récentes)

| # | Titre actu | `excerpt` | `content` | `heroImage` (bonus) | Statut |
|---|---|---|---|---|---|
| 4.1 | (la plus récente) | ☐ | ☐ | ☐ | |
| 4.2 | | ☐ | ☐ | ☐ | |
| 4.3 | | ☐ | ☐ | ☐ | |
| 4.4 | | ☐ | ☐ | ☐ | |
| 4.5 | | ☐ | ☐ | ☐ | |
| 4.6 | | ☐ | ☐ | ☐ | |
| 4.7 | | ☐ | ☐ | ☐ | |
| 4.8 | | ☐ | ☐ | ☐ | |
| 4.9 | | ☐ | ☐ | ☐ | |
| 4.10 | | ☐ | ☐ | ☐ | |

### Agenda (3 événements)

| # | Titre | `start` réelle | `location` | `content` | Statut |
|---|---|---|---|---|---|
| 5.1 | | ☐ | ☐ | ☐ | |
| 5.2 | | ☐ | ☐ | ☐ | |
| 5.3 | | ☐ | ☐ | ☐ | |

---

## 🔍 Sprint 3 — Recette fonctionnelle (navigation réelle)

### A. Home `/`

| # | Check | Attendu | Statut | Notes |
|---|---|---|---|---|
| A.1 | Hero visible et lisible | ✅ | ☐ | |
| A.2 | Image hero OK ou `HeroFallback` propre | ✅ | ☐ | |
| A.3 | Accroche h1 crédible | ✅ | ☐ | |
| A.4 | 2 CTA cohérents (Démarches, Contact) | ✅ | ☐ | |
| A.5 | Accès rapides (3 cartes) | ✅ | ☐ | |
| A.6 | Section « Actualités récentes » visible | ✅ | ☐ | |
| A.7 | Rendez-vous en cours et à venir ou rubrique masquée si vide | ✅ | ☐ | |
| A.8 | Carte « Mairie » (adresse/phone/email) | ✅ | ☐ | |
| A.9 | Pas de bloc vide bizarre | ✅ | ☐ | |
| A.10 | La page donne confiance en 3 secondes | ✅ | ☐ | |

### B. Contact `/contact`

| # | Check | Attendu | Statut | Notes |
|---|---|---|---|---|
| B.1 | Adresse visible, lisible | ✅ | ☐ | |
| B.2 | Téléphone cliquable (`tel:`) | ✅ | ☐ | |
| B.3 | Email cliquable (`mailto:`) | ✅ | ☐ | |
| B.4 | Horaires affichés (richText) | ✅ | ☐ | |
| B.5 | CTA « Appeler » / « Écrire » fonctionnels | ✅ | ☐ | |
| B.6 | Pas d'`EmptyState` involontaire | ✅ | ☐ | |

### C. Démarches `/demarches` + détails

| # | Check | Attendu | Statut | Notes |
|---|---|---|---|---|
| C.1 | 19 fiches visibles | 19 | ☐ | |
| C.2 | Titres propres (pas de stubs bruts) | ✅ | ☐ | |
| C.3 | Grille responsive (mobile OK) | ✅ | ☐ | |
| C.4 | Fiche passeport — sensation de stub réduite | ✅ | ☐ | |
| C.5 | Fiche CNI — sensation de stub réduite | ✅ | ☐ | |
| C.6 | Fiche urbanisme — sensation de stub réduite | ✅ | ☐ | |
| C.7 | Fiche listes électorales — sensation de stub réduite | ✅ | ☐ | |
| C.8 | Fiche restaurant scolaire — sensation de stub réduite | ✅ | ☐ | |
| C.9 | Encart « Besoin d'aide » présent sur toutes les fiches | ✅ | ☐ | |
| C.10 | `LegacySourceNote` discret en bas | ✅ | ☐ | |

### D. Documents `/documents` + filtres

| # | Check | Attendu | Statut | Notes |
|---|---|---|---|---|
| D.1 | `/documents` : 230 entrées affichées au total | 230 | ☐ | |
| D.2 | Filtres « Tous / Urbanisme / Arrêtés / … » cliquables | ✅ | ☐ | |
| D.3 | `/documents?type=urbanisme` : 176 | 176 | ☐ | |
| D.4 | `/documents?type=arrete_maire` : 48 | 48 | ☐ | |
| D.5 | `/documents?type=conseil_municipal` : 2 | 2 | ☐ | |
| D.6 | Pagination fonctionne + conserve le filtre | ✅ | ☐ | |
| D.7 | Téléchargement PDF OK (ouvre le fichier) | ✅ | ☐ | |
| D.8 | Fallback « Lien d'origine » pour docs sans fichier | ✅ | ☐ | |
| D.9 | `/mairie/urbanisme` = listing filtré propre | ✅ | ☐ | |
| D.10 | `/mairie/arretes` = listing filtré propre | ✅ | ☐ | |
| D.11 | `/mairie/conseils-municipaux` = listing filtré propre | ✅ | ☐ | |

### E. Actualités `/actualites` + détails

| # | Check | Attendu | Statut | Notes |
|---|---|---|---|---|
| E.1 | Listing avec dates correctes (tri desc) | 77 | ☐ | |
| E.2 | Cartes homogènes (même hauteur, mêmes infos) | ✅ | ☐ | |
| E.3 | Pas de doublons visibles (canoniques only) | ✅ | ☐ | |
| E.4 | Fiche avec contenu enrichi : rendu propre | ✅ | ☐ | |
| E.5 | Fiche partielle : `EditorialNotice` au lieu de texte vide | ✅ | ☐ | |
| E.6 | Fiche sans image : pas d'espace blanc bizarre | ✅ | ☐ | |
| E.7 | Date formatée en français (ex: « lundi 20 avril 2026 ») | ✅ | ☐ | |
| E.8 | Lien « Toutes les actualités » en bas | ✅ | ☐ | |

### F. Élus `/mairie/elus` + détails

| # | Check | Attendu | Statut | Notes |
|---|---|---|---|---|
| F.1 | 6 fiches dans le listing | 6 | ☐ | |
| F.2 | Maire : photo affichée (après upload) | ✅ | ☐ | |
| F.3 | Autres sans photo : `MissingPhotoFallback` (initiales marque) | ✅ | ☐ | |
| F.4 | Fiche détail maire : lisible, pas de stub visible | ✅ | ☐ | |
| F.5 | Fiche détail d'un adjoint sans photo : `EditorialNotice` ok | ✅ | ☐ | |
| F.6 | Fil d'Ariane cohérent (Accueil > Mairie > Élus > Nom) | ✅ | ☐ | |

### G. Agents `/mairie/agents`

| # | Check | Attendu | Statut | Notes |
|---|---|---|---|---|
| G.1 | 9 fiches dans le listing | 9 | ☐ | |
| G.2 | Fonction lisible sous chaque nom | ✅ | ☐ | |
| G.3 | Fallback photo propre | ✅ | ☐ | |

### H. Commissions `/mairie/commissions`

| # | Check | Attendu | Statut | Notes |
|---|---|---|---|---|
| H.1 | 23 commissions visibles | 23 | ☐ | |
| H.2 | Titres propres | ✅ | ☐ | |
| H.3 | Cartes avec summary ou vide acceptable | ✅ | ☐ | |
| H.4 | Fiche détail : `EditorialNotice` si description stub | ✅ | ☐ | |

### I. Associations `/associations`

| # | Check | Attendu | Statut | Notes |
|---|---|---|---|---|
| I.1 | 11 fiches visibles | 11 | ☐ | |
| I.2 | `LogoFallback` propre pour celles sans logo | ✅ | ☐ | |
| I.3 | Fiche détail acceptable même avec description légère | ✅ | ☐ | |

### J. Agenda `/agenda`

| # | Check | Attendu | Statut | Notes |
|---|---|---|---|---|
| J.1 | Section « En cours et à venir » ou message si la liste est vide | ✅ | ☐ | |
| J.2 | Section « Événements récents » si dates passées | ✅ | ☐ | |
| J.3 | Dates en heure de Paris et plage visible sur plusieurs jours | ✅ | ☐ | |
| J.4 | Fiche détail : dates/lieu lisibles | ✅ | ☐ | |
| J.5 | Hub legacy `agenda-legacy-hub` masqué | ✅ | ☐ | |

---

## ⚙️ Sprint 4 — Recette technique

### Redirects runtime

Testable automatiquement via `npm run recette:smoke` (voir `docs/recette/smoke.md`).

| # | URL source | Attendu | Statut |
|---|---|---|---|
| 6.1 | `/page/accueil` | 308 → `/` | ☐ |
| 6.2 | `/page/histoire` | 308 → `/village/histoire` | ☐ |
| 6.3 | `/page/urbanisme-2026` | 308 → `/documents` | ☐ |
| 6.4 | `/page/agents-municipaux` | 308 → `/mairie/agents` | ☐ |
| 6.5 | `/page/arretes-maire` | 308 → `/documents` | ☐ |
| 6.6 | `/page/subventions` | 308 → `/p/subventions` | ☐ |
| 6.7 | `/page/demarches-administratives` | 308 → `/p/demarches-administratives` | ☐ |
| 6.8 | `/` | 200 (pas redirigée) | ☐ |
| 6.9 | `/admin` | 200 ou 307 vers login Payload | ☐ |

### Mobile (~390 px)

| # | Page | Pas de débordement | Boutons accessibles | Images lisibles | Statut |
|---|---|---|---|---|---|
| 7.1 | Home `/` | ☐ | ☐ | ☐ | |
| 7.2 | Contact | ☐ | ☐ | ☐ | |
| 7.3 | Démarches (liste) | ☐ | ☐ | ☐ | |
| 7.4 | Documents (liste + filtres) | ☐ | ☐ | ☐ | |
| 7.5 | Actualités (liste) | ☐ | ☐ | ☐ | |
| 7.6 | Fiche élu | ☐ | ☐ | ☐ | |
| 7.7 | Menu hamburger ouvre/ferme | ☐ | — | — | |

### Tablette (~768 px) & desktop

| # | Page | Grille correcte | Hero lisible | Statut |
|---|---|---|---|---|
| 8.1 | Home (tablette) | ☐ | ☐ | |
| 8.2 | Home (desktop) | ☐ | ☐ | |
| 8.3 | Documents (filtres alignés) | ☐ | — | |

### Metadata / polish

| # | Check | Attendu | Statut |
|---|---|---|---|
| 9.1 | Title home : « Mairie des Clefs » | ✅ | ☐ |
| 9.2 | Title actu : « <titre> — Mairie des Clefs » | ✅ | ☐ |
| 9.3 | Title élu : « <nom> — <rôle> — Mairie des Clefs » | ✅ | ☐ |
| 9.4 | `/robots.txt` répond 200 | ✅ | ☐ |
| 9.5 | `/icon` (favicon) répond 200 | ✅ | ☐ |
| 9.6 | `/opengraph-image` répond 200 (image OG) | ✅ | ☐ |
| 9.7 | `/manifest.webmanifest` répond 200 | ✅ | ☐ |
| 9.8 | OG title/description OK (via `view-source:`) | ✅ | ☐ |

---

## 🚦 Verdict final

### Prêt pour pré-prod publique si **tout** est coché :

- [ ] 1.5 horaires remplis
- [ ] 1.9 image hero home
- [ ] 2.2 photo maire
- [ ] 3.1 à 3.5 démarches clés enrichies
- [ ] 4.1 à 4.5 (mini) 5 actualités récentes enrichies
- [ ] 5.1 à 5.3 événements agenda corrigés
- [ ] Sprint 3 sans `À corriger` bloquant
- [ ] 6.1 à 6.9 redirects OK
- [ ] 7.1 à 7.7 mobile OK

### Pas prêt si un seul de ces points est bloquant :

- [ ] horaires vides
- [ ] home trop générique (ni image ni intro)
- [ ] démarches principales toujours en `migrationStub=true`
- [ ] actualités récentes visibles en stub
- [ ] redirects cassées
- [ ] mobile bancal sur une page clé

---

## Mon template de notes (passe 2)

Garder cette grille à côté et pour chaque ligne, noter dans la colonne **Notes** :

- `OK` — rien à faire
- `À corriger` — action immédiate, idéalement aujourd'hui
- `Plus tard` — après la pré-prod, backlog
- `Bloquant` 🚩 — empêche la pré-prod publique

Exemple d'usage :

| # | Check | Statut | Notes |
|---|---|---|---|
| A.2 | Hero image OK | ⚠️ | « Plus tard — photo commune à récupérer » |
| B.4 | Horaires affichés | 🚩 | « Bloquant — à remplir avant pré-prod » |
| D.7 | Téléchargement PDF | ✅ | « OK testé convocation 2026 » |
