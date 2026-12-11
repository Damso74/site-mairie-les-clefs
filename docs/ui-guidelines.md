# UI Guidelines

## Boutons

- **`primary`** : 1 seul par bloc d’action.
- **`secondary`** : action complémentaire.
- **`ghost`** : navigation, action neutre.
- **`link`** : action textuelle inline.

```tsx
<Button asChild size="lg"><Link href="/demarches">Démarches en ligne</Link></Button>
<Button asChild variant="secondary"><Link href="/contact">Nous contacter</Link></Button>
```

> Toujours utiliser `asChild` quand le bouton est aussi un `<Link>`.

## Cartes

- 1 seul composant `Card` + slots `CardHeader / CardTitle / CardContent / CardFooter`.
- Cartes interactives : envelopper le contenu dans `<Link>` plutôt que d’ajouter un bouton « voir plus ».
- Hauteur uniforme dans une grille : `Card className="h-full"`.

## Listings

- Toujours via `<ContentGrid cols={2|3|4}>` + `<li>` par carte.
- État vide → `<EmptyState />`.
- Pagination → `<Pagination basePath=... />`.

## Hero de page

- `PageHero` standard pour toutes les pages secondaires (titre, sous-titre, breadcrumbs, eyebrow).
- Page d’accueil : hero spécifique (CTA, image), pas `PageHero`.

## RichText (Payload / Lexical)

- Utiliser `<LexicalRich data={...} />` (= `RichTextRenderer`).
- Toujours dans un container `width="narrow"` (lecture confortable, ≤ 760px).
- Le composant applique `.prose-cms` qui gère titres, listes, blockquote, liens.

## Iconographie

- **Lucide** uniquement. Taille standard : `size-4` (boutons), `size-5` (header), `size-6` (avatars vides), `size-8` (empty states).
- Toujours `aria-hidden` sauf si l’icône porte le sens (alors `<Icon role="img" aria-label="…" />`).

## Liens

- Liens textuels dans le contenu : couleur `--color-primary`, soulignement par défaut (héritent `.prose-cms`).
- Liens dans la nav : pas de soulignement, hover sur fond `--color-muted`.

## Sources legacy

- Toujours afficher en `text-xs text-muted-foreground` en bas de page, jamais dans le hero.
- Ouvrir dans `_blank` + `rel="noreferrer"`.

## Anti-patterns à éviter

- ❌ `style={{...}}` inline (sauf cas exceptionnel justifié).
- ❌ Ajouter une nouvelle variante de Button « parce qu’on a besoin d’un truc orange ».
- ❌ Multiplier les couleurs hors palette tokens.
- ❌ Wrapper du texte body en `<small>` pour « le rendre moins voyant » → utiliser `text-muted-foreground`.
- ❌ Mettre des `notFound()` après chargement sans `await params`.
