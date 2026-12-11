# Responsive — Règles

## Breakpoints (Tailwind v4 par défaut)

| Nom | Largeur min | Cible |
|-----|-------------|-------|
| `sm` | 640px | grandes phones, petites tablettes portrait |
| `md` | 768px | tablettes |
| `lg` | 1024px | laptops / desktop standard |
| `xl` | 1280px | grands écrans |
| `2xl` | 1536px | très grands écrans (rare) |

## Approche

- **Mobile first** : on écrit les classes de base sans préfixe pour mobile, puis on monte (`md:`, `lg:`).
- Pas de `min-h` fixe sur les sections (laisser le contenu décider).
- Pas de débordement horizontal (`overflow-x: hidden` jamais nécessaire si la grille est correcte).

## Containers

- `.container-page` : `max-w-1140px`, padding `1.25 / 1.5 / 2 rem` selon breakpoint.
- `.container-narrow` : `max-w-760px` pour les contenus éditoriaux.

## Header

- Mobile : logo à gauche, bouton hamburger à droite (`MobileNav` = Radix Dialog).
- ≥ `md` : navigation horizontale visible, hamburger caché.
- Header **sticky** avec backdrop-blur (`sticky top-0 z-30`).

## Hero

- Page d’accueil : grille 1 col mobile → 2 cols (`md:grid-cols-[1.4fr_1fr]`) ; image masquée sur mobile si absente.
- `PageHero` : hauteur dictée par contenu, padding `py-8 md:py-12`.

## Listings

- `<ContentGrid cols={3}>` :
  - 1 col mobile
  - 2 cols `sm:`
  - 3 cols `lg:`
- `cols={2}` : 1 col mobile → 2 cols `md:`.
- `cols={4}` : 1 → 2 (`sm`) → 3 (`lg`) → 4 (`xl`).

## Cards

- Padding interne `p-5` partout.
- Image `aspect-video` sur news, `aspect-[4/3]` sur hero home.
- Texte tronqué : `line-clamp-3` sur les excerpts.

## Rich text (`.prose-cms`)

- `max-width: 70ch` même sur grand écran (lisibilité).
- Padding inline géré par le `Section` parent.

## Tableaux / documents longs

- Tableaux Lexical : `overflow-x-auto` sur le container parent (à ajouter au `RichTextRenderer` si besoin futur).
- PDFs : pas de viewer embarqué, lien direct.

## Pagination

- Toujours visible si `totalPages > 1`.
- Boutons précédent/suivant désactivés visuellement (texte `var(--color-neutral-400)`) plutôt que cachés.

## Image

- `next/image` partout, `sizes` cohérent avec la grille (`33vw` lg, `50vw` sm, `100vw` mobile).
- Hero home : `priority`, hero détail actu : `priority`.
