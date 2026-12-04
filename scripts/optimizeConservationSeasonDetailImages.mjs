/**
 * Conservation Season Experience Detail — local originals → AVIF/WebP.
 *
 * Originals: assets/experience-detail/conservation-season/originals/{SLOT_ID}.{ext}
 * Public:    public/experiences/conservation-season-detail/{slot-id}/
 * Manifest:  assets/experience-detail/conservation-season/optimize-manifest.json
 *
 * Usage:
 *   node scripts/optimizeConservationSeasonDetailImages.mjs
 *   node scripts/optimizeConservationSeasonDetailImages.mjs CS-PR-PANEL CS-HERO
 *   node scripts/optimizeConservationSeasonDetailImages.mjs --force
 */
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import sharp from 'sharp'

const ROOT = process.cwd()
const ORIGINALS = path.join(
  ROOT,
  'assets/experience-detail/conservation-season/originals',
)
const PUBLIC = path.join(ROOT, 'public/experiences/conservation-season-detail')
const MANIFEST_PATH = path.join(
  ROOT,
  'assets/experience-detail/conservation-season/optimize-manifest.json',
)

const PANEL_SIZES = [
  { name: 'mobile', width: 900 },
  { name: 'tablet', width: 1400 },
  { name: 'desktop', width: 2200 },
]

const EDITORIAL_SIZES = [
  { name: 'mobile', width: 800 },
  { name: 'tablet', width: 1200 },
  { name: 'desktop', width: 2000 },
]

const HERO_SIZES = [
  { name: 'mobile', width: 900 },
  { name: 'tablet', width: 1400 },
  { name: 'desktop', width: 2400 },
]

const STAY_SIZES = [
  { name: 'mobile', width: 800 },
  { name: 'tablet', width: 1200 },
  { name: 'desktop', width: 1600 },
]

const PANEL_PREFIXES = [
  'CS-OV-PANEL',
  'CS-PR-PANEL',
  'CS-D01-PANEL',
  'CS-D02-PANEL',
  'CS-D03-04-PANEL',
  'CS-D05-09-PANEL',
  'CS-D10-31-PANEL',
  'CS-SP-PANEL',
  'CS-ADD-PANEL',
  'CS-D32-PANEL',
  'CS-D33-PANEL',
  'CS-INC-PANEL',
  'CS-GTK-PANEL',
  'CS-RATES-PANEL',
  'CS-TERMS-PANEL',
]

function slotToDir(slotId) {
  return slotId.toLowerCase()
}

function roleFor(slotId) {
  if (slotId === 'CS-HERO') return 'hero'
  if (slotId.startsWith('CS-STAY-')) return 'stay'
  if (PANEL_PREFIXES.some((p) => slotId === p || slotId.startsWith(`${p}`))) {
    if (slotId.includes('PANEL')) return 'panel'
  }
  if (slotId.endsWith('-PANEL')) return 'panel'
  return 'editorial'
}

function sizesFor(role) {
  if (role === 'hero') return HERO_SIZES
  if (role === 'panel') return PANEL_SIZES
  if (role === 'stay') return STAY_SIZES
  return EDITORIAL_SIZES
}

function qualityFor(role) {
  if (role === 'hero' || role === 'panel') return { avif: 80, webp: 82 }
  if (role === 'stay') return { avif: 78, webp: 80 }
  return { avif: 80, webp: 82 }
}

function hashFile(filePath) {
  const buf = fs.readFileSync(filePath)
  return crypto.createHash('sha256').update(buf).digest('hex')
}

function findOriginal(slotId) {
  const entries = fs.readdirSync(ORIGINALS)
  const match = entries.find((name) => {
    const parsed = path.parse(name)
    return (
      parsed.name.toUpperCase() === slotId.toUpperCase() &&
      /\.(jpe?g|png|webp)$/i.test(parsed.ext)
    )
  })
  return match ? path.join(ORIGINALS, match) : null
}

function loadManifest() {
  if (!fs.existsSync(MANIFEST_PATH)) return {}
  try {
    return JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
  } catch {
    return {}
  }
}

function saveManifest(manifest) {
  fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true })
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2))
}

async function optimizeOne(slotId, force, manifest) {
  const source = findOriginal(slotId)
  if (!source) {
    console.warn(`  skip ${slotId} — no original in ${ORIGINALS}`)
    return null
  }

  const sourceHash = hashFile(source)
  const role = roleFor(slotId)
  const outDir = path.join(PUBLIC, slotToDir(slotId))
  const prev = manifest[slotId]
  if (
    !force &&
    prev?.sourceHash === sourceHash &&
    prev?.outDir === slotToDir(slotId) &&
    fs.existsSync(path.join(outDir, 'desktop.webp'))
  ) {
    console.log(`  skip ${slotId} — unchanged (${sourceHash.slice(0, 8)})`)
    return { slotId, skipped: true, ...prev }
  }

  fs.mkdirSync(outDir, { recursive: true })
  const meta = await sharp(source).metadata()
  const masterW = meta.width || 1
  const masterH = meta.height || 1
  const sizes = sizesFor(role)
  const quality = qualityFor(role)

  console.log(
    `\n[${slotId}] ${masterW}×${masterH} ← ${path.basename(source)} (${role})`,
  )

  const derivatives = []
  for (const size of sizes) {
    const targetW = Math.min(size.width, masterW)
    const pipeline = sharp(source).rotate().resize({
      width: targetW,
      withoutEnlargement: true,
      fit: 'inside',
    })

    const avifPath = path.join(outDir, `${size.name}.avif`)
    const webpPath = path.join(outDir, `${size.name}.webp`)
    const avifInfo = await pipeline
      .clone()
      .avif({ quality: quality.avif, effort: 4 })
      .toFile(avifPath)
    const webpInfo = await pipeline
      .clone()
      .webp({ quality: quality.webp })
      .toFile(webpPath)

    console.log(
      `  ${size.name}.avif — ${avifInfo.width}x${avifInfo.height}, ${Math.round(avifInfo.size / 1024)}KB`,
    )
    console.log(
      `  ${size.name}.webp — ${webpInfo.width}x${webpInfo.height}, ${Math.round(webpInfo.size / 1024)}KB`,
    )
    derivatives.push({
      name: size.name,
      avif: { width: avifInfo.width, height: avifInfo.height, bytes: avifInfo.size },
      webp: { width: webpInfo.width, height: webpInfo.height, bytes: webpInfo.size },
    })
  }

  const entry = {
    slotId,
    source: path.relative(ROOT, source),
    sourceHash,
    masterWidth: masterW,
    masterHeight: masterH,
    role,
    outDir: slotToDir(slotId),
    quality,
    derivatives,
    updatedAt: new Date().toISOString(),
  }
  return entry
}

function listOriginalSlots() {
  return fs
    .readdirSync(ORIGINALS)
    .filter((name) => /\.(jpe?g|png|webp)$/i.test(name))
    .map((name) => path.parse(name).name.toUpperCase().replace(/_/g, '-'))
    // Keep exact casing from filename stem
    .map((upper) => {
      const file = fs
        .readdirSync(ORIGINALS)
        .find((n) => path.parse(n).name.toUpperCase() === upper)
      return path.parse(file).name
    })
    .sort()
}

async function main() {
  const args = process.argv.slice(2)
  const force = args.includes('--force')
  const requested = args.filter((a) => a !== '--force')
  if (!fs.existsSync(ORIGINALS)) {
    console.error(`Missing originals directory: ${ORIGINALS}`)
    process.exit(1)
  }

  const slots = requested.length ? requested : listOriginalSlots()
  console.log(`Optimizing ${slots.length} Conservation Season slot(s)…`)
  console.log(`Originals: ${ORIGINALS}`)

  const manifest = loadManifest()
  for (const slot of slots) {
    const entry = await optimizeOne(slot, force, manifest)
    if (entry && !entry.skipped) manifest[slot] = entry
    else if (entry?.skipped && !manifest[slot]) manifest[slot] = entry
  }
  saveManifest(manifest)
  console.log(`\nManifest → ${path.relative(ROOT, MANIFEST_PATH)}`)
  console.log('Done.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
