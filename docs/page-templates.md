# Templates de pages

Tous les templates utilisent le layout `(site)` (header + alert banner + footer + skip link).

## 1. Home (`/`)

- Hero spécifique : eyebrow + h1 + subtitle + 2 CTA + image optionnelle.
- 3 quick-links (`Card` + icône Lucide).
- Bloc richText d’intro (`container-narrow`).
- Bloc « À retenir » → grille 3 colonnes.
- Bloc « Actualités récentes » → 3 dernières news + lien vers la liste.

## 2. Page institutionnelle (`/p/[slug]`, `/village/[segment]`)

- `PageHero` (eyebrow + titre + subtitle issu de `summary` + breadcrumbs).
- `Section width="narrow"` + `LexicalRich`.
- Note d’import (si présente) en bas, `text-xs italic muted`.

## 3. Liste de démarches (`/demarches`)

- `PageHero`.
- `Section` : compteur + `ContentGrid cols={3}` + `ProcedureCard` + `Pagination`.
- `EmptyState` si vide.

## 4. Fiche démarche (`/demarches/[slug]`)

- `PageHero` (eyebrow « Démarche » + titre + summary).
- `Section width="narrow"` :
  - `Alert variant="warning"` si `migrationStub`.
  - `LexicalRich` du contenu.
  - `Card` « Contact / précisions » si `contactHint`.
  - Source legacy en bas.

## 5. Liste de documents (`/documents`)

- `PageHero`.
- `Section` : compteur + `ContentGrid cols={2}` + `DocumentCard` + `Pagination`.

## 6. Liste d’actualités (`/actualites`)

- `PageHero`.
- `Section` : `ContentGrid cols={3}` + `NewsCard` + `Pagination`.

## 7. Fiche actualité (`/actualites/[slug]`)

- `PageHero` (eyebrow = date formatée FR + titre + excerpt).
- `Section width="narrow"` :
  - Image hero (16/9, `priority`).
  - `LexicalRich` contenu.
  - Lien retour + source legacy.

## 8. Liste de personnes (`/mairie/elus`)

- `PageHero`.
- `Section` : `ContentGrid cols={3}` + `PersonCard`.

## 9. Fiche personne (`/mairie/elus/[slug]`)

- `PageHero`.
- `Card` avec photo (avatar carré 128px) + nom + rôle + `LexicalRich` bio.

## 10. Liste d’associations (`/associations`)

- `PageHero`.
- `Section` : `ContentGrid cols={3}` + `AssociationCard` + `Pagination`.

## 11. Fiche association (`/associations/[slug]`)

- `PageHero`.
- Logo + titre.
- `LexicalRich` description.
- Source legacy en bas.

## 12. Contact (`/contact`)

- `PageHero`.
- `Section width="narrow"` + `ContactCard` (adresse / téléphone / email / horaires).

## 13. Section en cours (mairie/agents, commissions, urbanisme, etc.)

- `WorkInProgress` (PageHero + `EmptyState` icône `Hammer`).

---

## Squelette type

```tsx
import { ContentGrid } from '@/components/site/ContentGrid'
import { PageHero } from '@/components/site/PageHero'
import { EmptyState } from '@/components/ui/empty-state'
import { Pagination } from '@/components/ui/pagination'
import { Section } from '@/components/ui/section'

export default async function Listing() {
  return (
    <>
      <PageHero
        eyebrow="…"
        title="…"
        breadcrumbs={[{ label: 'Accueil', href: '/' }, { label: '…' }]}
      />
      <Section>
        {/* EmptyState ou ContentGrid + Pagination */}
      </Section>
    </>
  )
}
```
