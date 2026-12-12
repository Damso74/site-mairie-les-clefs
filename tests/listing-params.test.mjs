import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  documentFilterParams,
  documentFormParams,
  documentYearOptions,
  firstValue,
  isPageOutOfRange,
  parseDocumentSearch,
  parsePage,
} from '../src/lib/listing-params.ts'

test('sans paramètres, la première page ne porte aucun filtre', () => {
  assert.deepEqual(parseDocumentSearch({}), { page: 1, year: null, q: null })
  assert.equal(documentFilterParams({}).toString(), '')
})

test('une recherche répétée garde le premier terme sans erreur de rendu', () => {
  const search = parseDocumentSearch({
    q: ['  arrêté municipal  ', 'budget'],
    year: ['2026', '2025'],
    page: ['2', '3'],
  })
  assert.deepEqual(search, { page: 2, year: 2026, q: 'arrêté municipal' })
  assert.equal(firstValue(['urbanisme', 'brochure']), 'urbanisme')
})

test('une première valeur vide neutralise le filtre même en cas de doublon', () => {
  assert.deepEqual(parseDocumentSearch({ q: ['  ', 'budget'], year: ['', '2026'], page: [] }), {
    page: 1,
    year: null,
    q: null,
  })
})

test('les numéros de page doivent être des entiers positifs représentables', () => {
  assert.equal(parsePage('002'), 2)
  for (const raw of ['0', '-2', '2.5', '2x', '2e3', ' 3', '9007199254740992', '9'.repeat(320)]) {
    assert.equal(parsePage(raw), 1, raw)
  }
})

test('une année partielle ou mal formée ne filtre pas les documents', () => {
  for (const year of ['2026abc', '2026.1', '26', '0000', '20265', '-2026']) {
    assert.equal(parseDocumentSearch({ year }).year, null, year)
  }
})

test('les liens conservent les filtres sans confondre le texte et les paramètres', () => {
  const q = 'École & voirie + 50% #1 ?page=7'
  const search = parseDocumentSearch({ q, year: '2025', page: '4' })
  const params = documentFilterParams({ ...search, type: 'conseil_municipal' })
  const link = new URL(`/documents?${params}&page=2`, 'https://example.test')
  assert.equal(link.hash, '')
  assert.deepEqual([...link.searchParams], [
    ['type', 'conseil_municipal'],
    ['year', '2025'],
    ['q', q],
    ['page', '2'],
  ])
})

test('la remise à zéro de la recherche garde l’année et omet la page précédente', () => {
  const search = parseDocumentSearch({ year: '2024', page: '3', q: 'budget' })
  assert.equal(documentFilterParams({ ...search, q: '  ' }).toString(), 'year=2024')
})

test('un lien périmé revient à la première page sans boucle sur une liste vide', () => {
  assert.equal(isPageOutOfRange(4, 3), true)
  assert.equal(isPageOutOfRange(3, 3), false)
  assert.equal(isPageOutOfRange(2, 0), true)
  assert.equal(isPageOutOfRange(1, 0), false)
})

test('une année active sans document reste sélectionnable même sur une liste vide', () => {
  const years = [{ year: 2026, count: 4 }, { year: 2024, count: 2 }]
  const missing = { year: 2025, count: 0 }
  assert.deepEqual(documentYearOptions(years, 2025), [years[0], missing, years[1]])
  assert.deepEqual(documentYearOptions([], 2025), [missing])
  assert.deepEqual(documentYearOptions([], null), [])
  assert.deepEqual(documentYearOptions(years, 2026), years)
  assert.equal(years.length, 2)
})

test('changer d’année reprend le type affiché et la dernière saisie, sans numéro de page', () => {
  const fields = new FormData()
  fields.set('type', 'brochure')
  fields.set('year', '2025')
  fields.set('page', '3')
  fields.set('q', 'ancien terme')
  const params = documentFormParams(fields, '  école & voirie  ')
  assert.deepEqual(Object.fromEntries(params), {
    type: 'brochure',
    year: '2025',
    q: 'école & voirie',
  })
  fields.set('year', '')
  assert.equal(documentFormParams(fields, 'budget').toString(), 'type=brochure&q=budget')
})

test('effacer une recherche sur une rubrique sans sélecteur de type garde seulement l’année', () => {
  const fields = new FormData()
  fields.set('year', '2026')
  assert.equal(documentFormParams(fields, '').toString(), 'year=2026')
  fields.set('year', '2026x')
  assert.equal(documentFormParams(fields, '  ').toString(), '')
})
