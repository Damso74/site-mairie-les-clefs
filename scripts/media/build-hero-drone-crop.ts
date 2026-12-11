/**
 * Génère une variante recadrée de `media/village-vue-drone-ete-rapprochee.jpg`
 * adaptée au hero de la page d'accueil.
 *
 * Problème :
 *   La source est un panorama stitché / très grand-angle (1695×1080, ratio
 *   ~1.57:1) qui courbe l'horizon et bombe les montagnes. Sur le hero affiché
 *   en 4/3 avec `object-cover`, l'effet "dôme" est très visible.
 *
 * Correction :
 *   - Crop latéral symétrique (on enlève les bandes extrêmes où la courbure
 *     est la plus forte).
 *   - Crop vertical léger pour resserrer sur le sujet (église + château +
 *     Tournette) et éliminer la partie haute la plus courbée du ciel.
 *   - Sortie au ratio 4/3 directement (ratio final du hero) — l'image sera
 *     ensuite re-dimensionnée par sharp côté import.
 *
 * Sortie :
 *   media/village-vue-drone-ete-panorama.jpg  (fichier disque, prêt à être
 *   importé dans la collection media par `import-local-file.ts`).
 *
 * Usage :
 *   npx tsx scripts/media/build-hero-drone-crop.ts
 */
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const SOURCE = path.resolve('media/village-vue-drone-ete-rapprochee.jpg')
const OUTPUT = path.resolve('media/village-vue-drone-ete-panorama.jpg')

const CROP_LEFT_PCT = 0.08
const CROP_RIGHT_PCT = 0.16

const CROP_TOP_PCT = 0.06
const CROP_BOTTOM_PCT = 0.04

const TARGET_RATIO = 4 / 3

async function main() {
  if (!fs.existsSync(SOURCE)) {
    console.error(`[build-hero-drone-crop] Source introuvable : ${SOURCE}`)
    process.exit(1)
  }

  const img = sharp(SOURCE).rotate()
  const meta = await img.metadata()
  const W = meta.width ?? 0
  const H = meta.height ?? 0
  if (!W || !H) {
    console.error('[build-hero-drone-crop] Dimensions source invalides')
    process.exit(1)
  }

  const left = Math.round(W * CROP_LEFT_PCT)
  const right = Math.round(W * CROP_RIGHT_PCT)
  const top = Math.round(H * CROP_TOP_PCT)
  const bottom = Math.round(H * CROP_BOTTOM_PCT)

  let cropW = W - left - right
  let cropH = H - top - bottom

  const currentRatio = cropW / cropH
  let extractLeft = left
  let extractTop = top
  if (currentRatio > TARGET_RATIO) {
    const newWidth = Math.round(cropH * TARGET_RATIO)
    const excess = cropW - newWidth
    extractLeft = left + Math.round(excess / 2)
    cropW = newWidth
  } else if (currentRatio < TARGET_RATIO) {
    const newHeight = Math.round(cropW / TARGET_RATIO)
    const excess = cropH - newHeight
    extractTop = top + Math.round(excess / 2)
    cropH = newHeight
  }

  const finalRatio = cropW / cropH

  console.log(`[build-hero-drone-crop] Source : ${W}×${H} (ratio ${(W / H).toFixed(2)})`)
  console.log(
    `[build-hero-drone-crop] Crop : left=${extractLeft}, top=${extractTop}, w=${cropW}, h=${cropH} → ratio ${finalRatio.toFixed(2)}`,
  )

  await sharp(SOURCE)
    .rotate()
    .extract({ left: extractLeft, top: extractTop, width: cropW, height: cropH })
    .jpeg({ quality: 90, mozjpeg: true, progressive: true })
    .withMetadata({ orientation: 1 })
    .toFile(OUTPUT)

  const outMeta = await sharp(OUTPUT).metadata()
  const stat = fs.statSync(OUTPUT)
  console.log(
    `[build-hero-drone-crop] Sortie : ${OUTPUT} (${outMeta.width}×${outMeta.height}, ${Math.round(stat.size / 1024)} Ko)`,
  )
}

main().catch((e) => {
  console.error('[build-hero-drone-crop] ERREUR :', e)
  process.exit(1)
})
