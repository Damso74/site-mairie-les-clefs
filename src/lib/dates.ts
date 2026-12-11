const dateOnly = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const dateShort = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

const dateWithWeekday = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const dateTime = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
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
