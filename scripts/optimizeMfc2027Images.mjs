/**
 * Generates responsive AVIF + WebP for Manu Field Crew 2027 photography.
 * Source masters live in assets/manu-field-crew-2027/ (not served directly).
 *
 * Never upscales beyond the source intrinsic width.
 *
 * Usage: node scripts/optimizeMfc2027Images.mjs
 */
import fs from 'fs'
import path from 'path'
import sharp from 'sharp'

const ROOT = process.cwd()
const SOURCES = path.join(ROOT, 'assets/manu-field-crew-2027')
const PUBLIC = path.join(ROOT, 'public/manu-field-crew-2027')

/** Shared responsive ladder — capped by withoutEnlargement against ~1024px masters. */
const CARD_SIZES = [
  { name: 'mobile', width: 640 },
  { name: 'tablet', width: 900 },
  { name: 'desktop', width: 1024 },
]

const WIDE_SIZES = [
  { name: 'mobile', width: 720 },
  { name: 'tablet', width: 1024 },
  { name: 'desktop', width: 1024 },
]

/** @type {const} */
const IMAGE_SETS = [
  {
    id: 'experience-adventure',
    source: 'experience-adventure-source.jpg',
    outDir: path.join(PUBLIC, 'experience-adventure'),
    sizes: CARD_SIZES,
    quality: { avif: 72, webp: 76 },
  },
  {
    id: 'crew-mosaic-main',
    source: 'crew-mosaic-main-source.jpg',
    outDir: path.join(PUBLIC, 'crew-mosaic-main'),
    sizes: WIDE_SIZES,
    quality: { avif: 72, webp: 76 },
  },
  {
    id: 'crew-mosaic-top',
    source: 'crew-mosaic-top-source.jpg',
    outDir: path.join(PUBLIC, 'crew-mosaic-top'),
    sizes: CARD_SIZES,
    quality: { avif: 72, webp: 76 },
  },
  {
    id: 'crew-mosaic-bottom',
    source: 'crew-mosaic-bottom-source.jpg',
    outDir: path.join(PUBLIC, 'crew-mosaic-bottom'),
    sizes: CARD_SIZES,
    quality: { avif: 72, webp: 76 },
  },
  {
    id: 'stay-panorama',
    source: 'stay-panorama-source.jpg',
    outDir: path.join(PUBLIC, 'stay-panorama'),
    sizes: WIDE_SIZES,
    quality: { avif: 70, webp: 74 },
  },
  {
    id: 'stay-accommodation',
    source: 'stay-accommodation-source.jpg',
    outDir: path.join(PUBLIC, 'stay-accommodation'),
    sizes: CARD_SIZES,
    quality: { avif: 72, webp: 76 },
  },
  {
    id: 'stay-station-life',
    source: 'stay-station-life-source.jpg',
    outDir: path.join(PUBLIC, 'stay-station-life'),
    sizes: CARD_SIZES,
    quality: { avif: 72, webp: 76 },
  },
  {
    id: 'stay-shared-spaces',
    source: 'stay-shared-spaces-source.jpg',
    outDir: path.join(PUBLIC, 'stay-shared-spaces'),
    sizes: CARD_SIZES,
    quality: { avif: 72, webp: 76 },
  },
  {
    id: 'result-discover',
    source: 'result-discover-source.jpg',
    outDir: path.join(PUBLIC, 'result-discover'),
    sizes: CARD_SIZES,
    quality: { avif: 72, webp: 76 },
  },
  {
    id: 'result-connect',
    source: 'result-connect-source.jpg',
    outDir: path.join(PUBLIC, 'result-connect'),
    sizes: CARD_SIZES,
    quality: { avif: 72, webp: 76 },
  },
  {
    id: 'closing-cta',
    source: 'closing-cta-source.jpg',
    outDir: path.join(PUBLIC, 'closing-cta'),
    sizes: [
      { name: 'mobile', width: 900 },
      { name: 'tablet', width: 1400 },
      { name: 'desktop', width: 2200 },
    ],
    quality: { avif: 72, webp: 76 },
  },
]

async function writeVariant(input, outputPath, width, format, quality) {
  let pipeline = sharp(input).rotate().resize({
    width,
    withoutEnlargement: true,
    fit: 'inside',
  })

  if (format === 'avif') {
    pipeline = pipeline.avif({ quality, effort: 6 })
  } else {
    pipeline = pipeline.webp({ quality, effort: 6 })
  }

  await pipeline.toFile(outputPath)
  const stat = fs.statSync(outputPath)
  const meta = await sharp(outputPath).metadata()
  return { bytes: stat.size, width: meta.width, height: meta.height }
}

async function optimizeSet(set) {
  const sourcePath = path.join(SOURCES, set.source)
  if (!fs.existsSync(sourcePath)) {
    throw new Error(`Missing source master: ${sourcePath}`)
  }

  const sourceMeta = await sharp(sourcePath).metadata()
  fs.mkdirSync(set.outDir, { recursive: true })

  const summary = []

  for (const size of set.sizes) {
    for (const format of ['avif', 'webp']) {
      const filename = `${size.name}.${format}`
      const outputPath = path.join(set.outDir, filename)
      const result = await writeVariant(
        sourcePath,
        outputPath,
        size.width,
        format,
        set.quality[format],
      )
      summary.push({
        file: path.relative(ROOT, outputPath),
        ...result,
        kb: Math.round(result.bytes / 1024),
      })
    }
  }

  return {
    id: set.id,
    source: `${sourceMeta.width}x${sourceMeta.height}`,
    variants: summary,
  }
}

async function main() {
  console.log('Optimizing Manu Field Crew 2027 images (no upscale)…\n')

  for (const set of IMAGE_SETS) {
    const result = await optimizeSet(set)
    console.log(`[${result.id}] source ${result.source}`)
    for (const row of result.variants) {
      console.log(`  ${row.file} — ${row.width}x${row.height}, ${row.kb}KB`)
    }
    console.log('')
  }

  console.log('Done. Masters remain in assets/manu-field-crew-2027/.')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
