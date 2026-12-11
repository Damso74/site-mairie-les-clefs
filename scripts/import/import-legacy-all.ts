/**
 * Enchaîne les imports legacy (contact → assets) dans un ordre déterministe.
 * `shell: true` pour contourner le bug spawnSync EINVAL de Node sous Windows.
 */
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..')

const STEPS = [
  'import-legacy-contact.ts',
  'import-legacy-assets.ts',
] as const

function runStep(file: string) {
  const scriptPath = path.join('scripts', 'import', file)
  console.log(`\n========== ${file} ==========\n`)
  const r = spawnSync(`npx tsx "${scriptPath}"`, {
    cwd: root,
    stdio: 'inherit',
    env: process.env,
    shell: true,
  })
  if (r.status !== 0 && r.status !== null) {
    process.exit(r.status)
  }
  if (r.error) {
    console.error(r.error)
    process.exit(1)
  }
}

for (const f of STEPS) runStep(f)

console.log('\n[import-legacy-all] Terminé.')
process.exit(0)
