import { Banknote, StickyNote } from 'lucide-react'

import { cn } from '@/lib/utils'

export type PricingRow = {
  label?: string | null
  amount?: string | null
  unit?: string | null
  category?: string | null
  note?: string | null
  id?: string | null
}

type Props = {
  title?: string | null
  note?: string | null
  reference?: string | null
  rows: PricingRow[]
  className?: string
}

type Group = { category: string | null; rows: PricingRow[] }

function groupByCategory(rows: PricingRow[]): Group[] {
  const groups = new Map<string, PricingRow[]>()
  const order: string[] = []
  for (const r of rows) {
    const key = (r.category ?? '').trim() || '__none__'
    if (!groups.has(key)) {
      groups.set(key, [])
      order.push(key)
    }
    groups.get(key)!.push(r)
  }
  return order.map((key) => ({
    category: key === '__none__' ? null : key,
    rows: groups.get(key)!,
  }))
}

/** Affichage tabulaire des tarifs d'un service / d'une démarche. */
export function PricingTable({
  title,
  note,
  reference,
  rows,
  className,
}: Props) {
  if (!rows || rows.length === 0) return null
  const valid = rows.filter((r) => (r.label ?? '').trim() && (r.amount ?? '').trim())
  if (valid.length === 0) return null

  const groups = groupByCategory(valid)
  const hasCategories = groups.some((g) => g.category !== null)

  return (
    <section
      className={cn(
        'overflow-hidden rounded-lg border border-(--color-border) bg-(--color-card)',
        className,
      )}
      aria-labelledby={title ? 'pricing-title' : undefined}
    >
      <header className="flex items-start gap-3 border-b border-(--color-border) bg-(--color-muted) px-5 py-4">
        <span
          aria-hidden
          className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-primary-50 text-primary-700"
        >
          <Banknote className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 id="pricing-title" className="text-base font-semibold text-neutral-900">
            {title || 'Tarifs'}
          </h3>
          {note ? (
            <p className="mt-1 text-sm text-(--color-muted-foreground)">{note}</p>
          ) : null}
        </div>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead className="sr-only">
            <tr>
              <th scope="col">Prestation</th>
              <th scope="col">Tarif</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((g, gi) => (
              <GroupRows
                key={g.category ?? `g-${gi}`}
                group={g}
                showCategory={hasCategories}
              />
            ))}
          </tbody>
        </table>
      </div>

      {reference ? (
        <footer className="flex items-center gap-2 border-t border-(--color-border) px-5 py-3 text-xs text-(--color-muted-foreground)">
          <StickyNote className="size-3.5" aria-hidden />
          {reference}
        </footer>
      ) : null}
    </section>
  )
}

function GroupRows({ group, showCategory }: { group: Group; showCategory: boolean }) {
  return (
    <>
      {showCategory && group.category ? (
        <tr className="bg-primary-50/50">
          <th
            colSpan={2}
            scope="colgroup"
            className="px-5 py-2 text-left text-xs font-semibold uppercase tracking-wider text-primary-800"
          >
            {group.category}
          </th>
        </tr>
      ) : null}
      {group.rows.map((r, i) => (
        <tr
          key={r.id ?? `${group.category ?? 'g'}-${i}`}
          className="border-t border-(--color-border) first:border-t-0 align-top"
        >
          <td className="px-5 py-3">
            <div className="text-(--color-foreground)">{r.label}</div>
            {r.note ? (
              <p className="mt-1 text-xs text-(--color-muted-foreground)">{r.note}</p>
            ) : null}
          </td>
          <td className="whitespace-nowrap px-5 py-3 text-right">
            <span className="font-semibold text-neutral-900">{r.amount}</span>
            {r.unit ? (
              <span className="ml-1 text-xs text-(--color-muted-foreground)">
                {r.unit}
              </span>
            ) : null}
          </td>
        </tr>
      ))}
    </>
  )
}
