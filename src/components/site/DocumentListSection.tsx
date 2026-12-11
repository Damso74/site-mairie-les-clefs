import { redirect } from 'next/navigation'

import { ContentGrid } from '@/components/site/ContentGrid'
import { DocumentCard } from '@/components/site/DocumentCard'
import { EmptyState } from '@/components/ui/empty-state'
import { Pagination } from '@/components/ui/pagination'
import type { Document } from '@/payload-types'
import { groupByYear } from '@/lib/documents'
import { isPageOutOfRange } from '@/lib/listing-params'

type Props = {
  docs: Document[]
  total: number
  page: number
  totalPages: number
  hasPrev: boolean
  hasNext: boolean
  basePath: string
  /** Préserve les query params dans la pagination (ex: `type=urbanisme`). */
  queryString?: string
  emptyTitle?: string
  emptyDescription?: string
  cols?: 1 | 2 | 3 | 4
  /** Si true : regroupe par `sourceYear`. Défaut : true. */
  groupYears?: boolean
}

/**
 * Section de listing documentaire réutilisable :
 * - EmptyState si vide
 * - Regroupement par année (avec titre d'année en bandeau)
 * - Grille de DocumentCard
 * - Pagination
 */
export function DocumentListSection({
  docs,
  total,
  page,
  totalPages,
  hasPrev,
  hasNext,
  basePath,
  queryString,
  emptyTitle = 'Aucun document publié',
  emptyDescription,
  cols = 2,
  groupYears = true,
}: Props) {
  const paginationBase = queryString ? `${basePath}?${queryString}` : basePath
  if (isPageOutOfRange(page, totalPages)) redirect(paginationBase)
  if (total === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />
  }

  const groups = groupYears
    ? groupByYear(docs)
    : [{ year: null as number | null, docs }]

  return (
    <>
      <p className="mb-5 text-sm text-(--color-muted-foreground)">
        {total} document{total > 1 ? 's' : ''}
      </p>

      <div className="space-y-10">
        {groups.map((g) => (
          <section key={g.year ?? 'sans-annee'}>
            {groupYears ? (
              <h3 className="mb-4 inline-flex items-center gap-2 border-l-4 border-(--color-primary) pl-3 text-lg font-semibold text-neutral-900">
                {g.year ?? 'Sans année'}
                <span className="rounded-full bg-(--color-muted) px-2 py-0.5 text-xs font-medium text-(--color-muted-foreground)">
                  {g.docs.length}
                </span>
              </h3>
            ) : null}
            <ContentGrid cols={cols}>
              {g.docs.map((doc) => (
                <li key={doc.id}>
                  <DocumentCard
                    title={doc.title}
                    documentType={doc.documentType}
                    sourceYear={doc.sourceYear}
                    publishedAt={doc.publishedAt}
                    file={doc.file}
                    legacyUrl={doc.legacyUrl}
                    importNote={doc.importNote}
                  />
                </li>
              ))}
            </ContentGrid>
          </section>
        ))}
      </div>

      <Pagination
        basePath={paginationBase}
        current={page}
        totalPages={totalPages}
        hasPrev={hasPrev}
        hasNext={hasNext}
        className="mt-8"
      />
    </>
  )
}
