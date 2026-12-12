import type { Where } from 'payload'

/** Un rendez-vous sans fin renseignée est ponctuel. Les deux listes partagent le même instant. */
export function publicEventsWhere(period: 'upcoming' | 'past', now: string): Where {
  const dates: Where =
    period === 'upcoming'
      ? {
          or: [{ start: { greater_than_equal: now } }, { end: { greater_than: now } }],
        }
      : {
          and: [
            { start: { less_than: now } },
            { or: [{ end: { exists: false } }, { end: { less_than_equal: now } }] },
          ],
        }

  return {
    and: [
      { _status: { equals: 'published' } },
      { sourceKind: { not_equals: 'legacy_hub' } },
      dates,
    ],
  }
}
