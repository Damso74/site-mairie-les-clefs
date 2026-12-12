import assert from 'node:assert/strict'
import { test } from 'node:test'

import { publicEventsWhere } from '../src/lib/events.ts'

const before = '2026-07-14T08:00:00.000Z'
const now = '2026-07-14T09:00:00.000Z'
const after = '2026-07-14T16:00:00.000Z'

// Évaluer les critères produits sur des exemples en UTC, sans démarrer Payload.
function matches(event, where) {
  if (where.and) return where.and.every((part) => matches(event, part))
  if (where.or) return where.or.some((part) => matches(event, part))
  const [[field, condition]] = Object.entries(where)
  const value = event[field]
  if ('exists' in condition) return (value != null) === condition.exists
  if ('equals' in condition) return value === condition.equals
  if ('not_equals' in condition) return value !== condition.not_equals
  if (value == null) return false
  if ('greater_than_equal' in condition) return value >= condition.greater_than_equal
  if ('greater_than' in condition) return value > condition.greater_than
  if ('less_than_equal' in condition) return value <= condition.less_than_equal
  if ('less_than' in condition) return value < condition.less_than
  assert.fail('Critère inattendu')
}

function periods(event) {
  const doc = { _status: 'published', sourceKind: 'editorial', ...event }
  return ['upcoming', 'past'].filter((period) => matches(doc, publicEventsWhere(period, now)))
}

test('un événement en cours reste visible jusqu’à son heure de fin exclue', () => {
  assert.deepEqual(periods({ start: before, end: after }), ['upcoming'])
  assert.deepEqual(periods({ start: before, end: now }), ['past'])
  assert.deepEqual(periods({ start: before, end: before }), ['past'])
})

test('un rendez-vous ponctuel bascule après son début, même sans champ de fin', () => {
  assert.deepEqual(periods({ start: after }), ['upcoming'])
  assert.deepEqual(periods({ start: now, end: null }), ['upcoming'])
  assert.deepEqual(periods({ start: now, end: now }), ['upcoming'])
  assert.deepEqual(periods({ start: before, end: null }), ['past'])
  assert.deepEqual(periods({ start: before }), ['past'])
})

test('la date de fin ne rend visibles ni les brouillons ni les anciennes pages d’agenda', () => {
  for (const end of [before, after]) {
    assert.deepEqual(periods({ start: before, end, _status: 'draft' }), [])
    assert.deepEqual(periods({ start: before, end, sourceKind: 'legacy_hub' }), [])
  }
})
