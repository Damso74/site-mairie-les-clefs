// Composant React et CSS du site, sans Payload ni requête réseau.
const { readFileSync } = require('node:fs')
const { resolve } = require('node:path')
const assert = require('node:assert/strict')
const { build } = require('esbuild')
const { chromium } = require('playwright-core')
const postcss = require('postcss')
const tailwind = require('@tailwindcss/postcss')

async function testSearch() {
  const from = resolve('src/styles/globals.css')
  const { css } = await postcss([tailwind()]).process(readFileSync(from, 'utf8'), { from })
  const bundle = await build({
    bundle: true, write: false, jsx: 'automatic',
    stdin: {
      resolveDir: process.cwd(), loader: 'tsx',
      contents: `
        import { useState } from 'react'
        import { createRoot } from 'react-dom/client'
        import { SearchInput } from './src/components/site/SearchInput'
        function Search() {
          const [value, setValue] = useState('')
          return <SearchInput placeholder="Rechercher un document" value={value}
            isTyping={false} isPending={false} onChange={setValue} onClear={() => setValue('')} />
        }
        createRoot(document.querySelector('main')).render(<Search />)
      `,
    },
  })
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    for (const width of [320, 390, 430]) {
      const page = await browser.newPage({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true })
      page.setDefaultTimeout(5000)
      await page.route('**/*', route => route.abort())
      await page.setContent('<!doctype html><html lang="fr"><meta name="viewport" content="width=device-width, initial-scale=1"><main style="padding:16px;display:flex"></main></html>')
      await page.addStyleTag({ content: css })
      await page.addScriptTag({ content: bundle.outputFiles[0].text })
      const search = page.getByRole('searchbox', { name: 'Rechercher' })
      const clear = page.getByRole('button', { name: 'Effacer la recherche' })
      await search.fill('Délibérations')
      await clear.waitFor()
      await page.locator('main').screenshot({ path: `test-results/search-${width}.png`, animations: 'disabled' })
      assert.ok(await search.evaluate(el => el.offsetHeight >= 44 && parseFloat(getComputedStyle(el).fontSize) >= 16))
      assert.ok(await clear.evaluate(el => el.offsetWidth >= 44 && el.offsetHeight >= 44))
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await clear.tap()
      assert.equal(await search.inputValue(), '')
      assert.ok(await search.evaluate(el => el === document.activeElement))
      await search.fill('Conseil municipal')
      await search.press('Escape')
      assert.equal(await search.inputValue(), '')
      assert.ok(await search.evaluate(el => el === document.activeElement))
      await page.close()
      console.log('Recherche mobile vérifiée à', width, 'px')
    }
  } finally {
    await browser.close()
  }
}
testSearch().catch(error => { console.error(error); process.exitCode = 1 })
