// La date affichée aux Clefs ne dépend pas du fuseau du serveur.
const dateOptions: Intl.DateTimeFormatOptions = {
  timeZone: 'Europe/Paris',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
}

const dateOnly = new Intl.DateTimeFormat('fr-FR', dateOptions)

const dateShort = new Intl.DateTimeFormat('fr-FR', {
  ...dateOptions,
  day: '2-digit',
  month: '2-digit',
})

const dateWithWeekday = new Intl.DateTimeFormat('fr-FR', {
  ...dateOptions,
  weekday: 'long',
})

const dateTime = new Intl.DateTimeFormat('fr-FR', {
  ...dateOptions,
  hour: '2-digit',
  minute: '2-digit',
})

function parse(iso?: string | null): Date | null {
  if (!iso) return null
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? null : d
}

export function formatDate(iso?: string | null): string | null {
  const d = parse(iso)
  return d ? dateOnly.format(d) : null
}

export function formatDateRange(start?: string | null, end?: string | null): string | null {
  const first = parse(start)
  if (!first) return null
  const last = parse(end)
  if (!last || last <= first) return dateOnly.format(first)
  return dateOnly.formatRange(first, last)
}

export function formatDateParts(iso?: string | null) {
  const d = parse(iso)
  if (!d) return null
  const parts = dateOnly.formatToParts(d)
  const part = (type: 'day' | 'month' | 'year') => parts.find((p) => p.type === type)?.value
  return {
    iso: d.toISOString(),
    day: part('day'),
    month: part('month')?.replace(/^\w/, (c) => c.toUpperCase()),
    year: part('year'),
    long: dateOnly.format(d),
  }
}

export function formatDateShort(iso?: string | null): string | null {
  const d = parse(iso)
  return d ? dateShort.format(d) : null
}

export function formatDateLong(iso?: string | null): string | null {
  const d = parse(iso)
  return d ? dateWithWeekday.format(d) : null
}

export function formatDateTime(iso?: string | null): string | null {
  const d = parse(iso)
  return d ? dateTime.format(d) : null
}
