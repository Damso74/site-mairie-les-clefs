# Feuille de route MVP (3 niveaux)

## MVP 1 — Fondations visibles

**Objectif** : site administrable avec identité, accueil, démarches, documentaire, contact.

- Globals : `site-settings`, `home-page`, `alert-banner` (option), `header-navigation`, `footer`.
- Collections : `users`, `media`, `pages` (institutionnelles clés), `procedures`, `documents`, `redirects`.
- Routes : `/`, `/demarches`, `/demarches/[slug]`, `/documents`, `/contact`, hub `/mairie` minimal.
- Redirection : `/page/accueil` → `/`.

**Hors scope** : élus, agenda détaillé, actualités riches.

---

## MVP 2 — Organisation municipale

**Objectif** : représentation et vie associative.

- Collections : `elected-officials`, `municipal-staff`, `commissions`, `associations`.
- Routes : `/mairie/elus`, `/mairie/agents`, `/mairie/commissions`, `/associations` + fiches `[slug]`.
- Navigation : mise à jour `header-navigation` / `footer`.

---

## MVP 3 — Information continue

**Objectif** : flux d’info et finesse éditoriale.

- Collections : `news`, `events`.
- Routes : `/actualites`, `/agenda` + détail.
- Stratégie doublons actualités appliquée ; preview brouillons ; SEO par page.
- Optimisation back-office (champs, index recherche, éventuel plugin search).

---

## Dépendances phase 1

- Matrice + `news_duplicates.csv` + manifestes médias pour imports massifs (phase 3).
