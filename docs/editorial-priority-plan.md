# Plan éditorial prioritaire (pré-prod)

Objectif : amener le site à un niveau **présentable** pour une recette fonctionnelle, sans attendre d'avoir tout enrichi.

## Ce qui a été fait côté front (automatique)

Le code détecte désormais les stubs d'import et les masque / remplace par un rendu sobre :

- **Fiches élus / agents / commissions / associations** : si la bio ou description est un stub, on affiche une `EditorialNotice` discrète au lieu d'une phrase bidon.
- **Fiches actualités** : `excerpt` stub masqué dans le hero et en OG.
- **Fiches démarches** : le gros bandeau « Alert » du stub est remplacé par une notice sobre + un encart d'appel à contact.
- **Photos manquantes** : remplacées par `MissingPhotoFallback` (initiales sur fond marque) — plus propre qu'un avatar vide.
- **Logos manquants** : remplacés par `LogoFallback`.
- **Hero home sans image** : remplacé par `HeroFallback` (dégradé + silhouettes Aravis).

**Conséquence** : aucune page n'a besoin d'être enrichie *en urgence* pour ne pas choquer.

## Priorités de saisie admin

### P1 — 30 minutes, impact énorme

| Quoi | Où | Pourquoi |
|---|---|---|
| Horaires d'ouverture (richText) | Globaux → Paramètres du site → `openingHours` | Actuellement vide ; la page `/contact` affiche « horaires à enrichir » implicitement. |
| Photo du maire | Collection Élus → maire → `photo` | Le hero de la home et la liste élus auront un vrai visage. |
| Hero image de la home | Globaux → Page d'accueil → `hero.image` | Remplace le fallback dégradé par une vraie photo de la commune. |
| Intro de la home (richText) | Globaux → Page d'accueil → `intro` | Bloc intermédiaire actuellement vide ; un paragraphe de 3-4 lignes suffit. |

### P2 — 2 à 4 heures, très visible

| Quoi | Où | Pourquoi |
|---|---|---|
| 5 démarches vedettes enrichies | Collection Démarches | Passeport, CNI, urbanisme, listes électorales, restaurant scolaire. Remplir `content` + décocher `migrationStub`. |
| 5 à 10 dernières actualités | Collection Actualités | Remplir `excerpt` (une phrase) + `content` réel. |
| Fiches 5 adjoints | Collection Élus | Photo + bio courte. |
| Dates réelles des 3 événements agenda | Collection Événements | Actuellement `start = aujourd'hui`. |

### P3 — ajout progressif

- Enrichir les 23 commissions (summary + description).
- Enrichir les 11 associations (description, contact, site web si dispo).
- Compléter les 9 fiches d'agents (fonction précise, bio).
- Ajouter les logos d'associations.

## Pièges à éviter

1. **`import-pages` et `import-procedures` écrasent les stubs à chaque run.**  
   Après enrichissement manuel d'une page ou procédure, **ne pas relancer ces deux scripts**. Les autres (`import-people`, `import-events`, `import-news`, `import-documents`) sont déjà non destructifs.

2. **Ne pas décocher `migrationStub` sans contenu réel.**  
   C'est ce flag qui affiche la notice « en cours d'enrichissement ». Le retirer sans avoir mis du contenu = fiche vide assumée.

3. **Préférer "pas d'info" à "info inventée".**  
   Si une démarche n'a pas les prix ou délais précis, laisser la notice + l'appel à contact. C'est mieux qu'une info fausse.

## Vérifier après saisie

```bash
npm run audit:db
```

Compteurs à suivre :

- `procedures.stubs` → doit descendre vers 14, 10, 5, etc. au fil de l'enrichissement.
- `media.images` → monte à partir de 0 dès qu'on upload (actuellement 0, attendu).
- `globals.home-page.heroHeading` → ne doit plus être `Bienvenue aux Clefs` si vous personnalisez.

## Déploiement en pré-prod

Une fois P1 fait, le site est **crédible pour une recette** et peut être présenté à des relecteurs. P2 vise la mise en ligne publique.
