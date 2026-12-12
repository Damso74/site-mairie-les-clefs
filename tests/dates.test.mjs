import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  formatDate,
  formatDateLong,
  formatDateParts,
  formatDateRange,
  formatDateShort,
  formatDateTime,
} from '../src/lib/dates.ts'

test('en été, il est déjà minuit et demi aux Clefs à 22 h 30 UTC la veille', () => {
  const iso = '2026-07-14T22:30:00Z'
  assert.equal(formatDate(iso), '15 juillet 2026')
  assert.equal(formatDateShort(iso), '15/07/2026')
  assert.equal(formatDateLong(iso), 'mercredi 15 juillet 2026')
  assert.match(formatDateTime(iso), /^15 juillet 2026.*00:30$/)
})

test('en hiver, la carte et la fiche indiquent la même année sans décaler l’instant', () => {
  const iso = '2026-12-31T23:30:00.000Z'
  assert.deepEqual(formatDateParts(iso), {
    iso,
    day: '1',
    month: 'Janvier',
    year: '2027',
    long: '1 janvier 2027',
  })
  assert.equal(formatDate(iso), formatDateParts(iso).long)
  assert.match(formatDateTime(iso), /^1 janvier 2027.*00:30$/)
})

test('la plage compare les jours aux Clefs, même quand les dates UTC diffèrent', () => {
  const start = '2026-07-14T22:30:00Z'
  assert.equal(formatDateRange(start, '2026-07-15T12:00:00Z'), '15 juillet 2026')
  assert.match(formatDateRange(start, '2026-07-15T22:00:00Z'), /^15.*16 juillet 2026$/)
})

test('une fin absente, invalide ou antérieure conserve le seul jour de début', () => {
  for (const end of [null, undefined, 'invalide', '2026-07-13T10:00:00Z']) {
    assert.equal(formatDateRange('2026-07-14T10:00:00Z', end), '14 juillet 2026')
  }
})

test('une date absente ou illisible ne produit aucun libellé', () => {
  for (const iso of [undefined, null, '', 'invalide']) {
    assert.equal(formatDate(iso), null)
    assert.equal(formatDateShort(iso), null)
    assert.equal(formatDateLong(iso), null)
    assert.equal(formatDateTime(iso), null)
    assert.equal(formatDateParts(iso), null)
    assert.equal(formatDateRange(iso, '2026-07-14T10:00:00Z'), null)
  }
})
