# Design System v1 — Mairie des Clefs

Stack : **Tailwind CSS v4** + **shadcn/ui** + **Inter** (via `next/font`).
Tokens centralisés dans `src/styles/globals.css` via `@theme`.

## Principes

- Sobre, institutionnel, lisible, durable.
- Mobile-first.
- Aucune dépendance UI lourde. Radix utilisé uniquement pour les composants où il apporte un vrai gain (Dialog → menu mobile).
- 1 seul système de couleurs / radius / spacing : pas de duplication entre composants.

## Palette

| Rôle | Token | Couleur |
|------|-------|---------|
| Primaire (bleu acier) | `--color-primary-700` | `#1d4673` |
| Primaire hover | `--color-primary-800` | `#16365a` |
| Primaire surface claire | `--color-primary-50` | `#eff5fb` |
| Secondaire | `--color-secondary-500` | `#4a5d3a` (vert sapin discret) |
| Accent | `--color-accent-500` | `#b3531c` (terracotta sobre) |
| Succès | `--color-success-500` | `#2e7d3a` |
| Avertissement | `--color-warning-500` | `#b1791f` |
| Danger | `--color-danger-500` | `#b3261e` |
| Info | `--color-info-500` | `#2563a8` |
| Neutres | `--color-neutral-50 → -900` | échelle complète |

**Aliases sémantiques** consommés par les composants :  
`--color-background`, `--color-foreground`, `--color-muted`, `--color-muted-foreground`, `--color-border`, `--color-card`, `--color-primary`, `--color-primary-foreground`, `--color-ring`, `--color-destructive`, etc.

> Pour changer la couleur primaire du site, modifie **uniquement** `--color-primary*` dans `globals.css` → tout suit.

## Typographie

- Famille : **Inter** (via `next/font`, variable `--font-inter`), fallback system.
- Tailles : échelle Tailwind par défaut. Conventions :
  - h1 : `text-3xl md:text-4xl` (hero `md:text-5xl`)
  - h2 : `text-2xl md:text-3xl`
  - h3 : `text-lg`
  - body : `text-base` (16px)
  - small : `text-sm` / `text-xs`
- Line-height body : `1.55` (`leading-normal`).
- Line-height éditorial (`.prose-cms`) : `1.7`.
- Largeur de lecture : `--measure: 70ch` (utilisée dans `.prose-cms`).

## Espacements

- Échelle Tailwind 4 (base 0.25rem). Conventions projet :
  - section verticale : `py-8 md:py-10`
  - gap entre cartes : `gap-5`
  - padding card : `p-5`
  - container horizontal : `1.25rem` mobile / `1.5rem` md / `2rem` lg

## Containers

- `.container-page` → max **1140px**, padding adaptatif.
- `.container-narrow` → max **760px** (lecture éditoriale).

## Radius / Ombres

- Radius : `--radius-xs/sm/md/lg` = 4 / 6 / 8 / 12 px.
- Ombres : Tailwind (`shadow-xs`, `shadow-sm`, `shadow-md`).

## Composants

### UI (`src/components/ui/`)
`Button`, `Badge`, `Tag`, `Card` (+ Header/Title/Description/Content/Footer), `Section`, `SectionHeader`, `Breadcrumbs`, `Pagination`, `EmptyState`, `Alert` (+ Title/Description), `Separator`, `Skeleton`.

### Site (`src/components/site/`)
`SiteHeader`, `SiteFooter`, `AlertBanner`, `MobileNav` (Radix Dialog), `PageHero`, `ContentGrid`, `RichTextRenderer` (alias `LexicalRich`), `NewsCard`, `DocumentCard`, `ProcedureCard`, `PersonCard`, `AssociationCard`, `ContactCard`, `WorkInProgress`.

### Variantes — règle d’or

- **Button** : `primary` (CTA principal), `secondary` (action secondaire), `ghost` (nav), `link`.
- **Badge** : `default`, `secondary`, `success`, `warning`, `danger`, `outline`.
- **Alert** : `info`, `warning`, `danger`, `success`, `muted`.

> Si une nouvelle variante semble nécessaire, vérifier d’abord qu’elle ne peut pas être obtenue par composition.

## Accessibilité

- `:focus-visible` : ring 2px primaire + offset.
- Skip link `.skip-link` posé dans `(site)/layout.tsx`.
- Header / footer / nav avec `aria-label`.
- `prefers-reduced-motion` : transitions désactivées.
- Cibles tactiles ≥ 40 px (boutons mobiles).

## Dark mode

Pas implémenté. La structure en aliases sémantiques (`--color-background`, etc.) permet de l’ajouter plus tard avec une `@variant dark` Tailwind 4.
