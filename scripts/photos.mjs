// Resizes chosen photos into public/photos and writes src/data/photos.json (with credits).
// Usage: node scripts/photos.mjs <choices.json>
//   choices.json: { "r:tomato-egg": { "file": "/abs/path.img", "title": "...", "author": "...", "license": "...", "licenseUrl": "...", "page": "...", "for": "..." } }
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const choices = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
const outDir = path.resolve('public/photos')
fs.mkdirSync(outDir, { recursive: true })
const manifest = {}
for (const [key, c] of Object.entries(choices)) {
  const name = key.replace(':', '-') + '.webp'
  const img = sharp(c.file).rotate()
  if (key.startsWith('i:')) await img.resize(400, 400, { fit: 'cover', position: sharp.strategy.attention }).webp({ quality: 74 }).toFile(path.join(outDir, name))
  else await img.resize(800, 560, { fit: 'cover', position: sharp.strategy.attention }).webp({ quality: 72 }).toFile(path.join(outDir, name))
  manifest[key] = { file: name, title: c.title.replace(/^File:/, ''), author: c.author || 'Unknown', license: c.license, licenseUrl: c.licenseUrl || '', page: c.page, for: c.for || key }
}
fs.writeFileSync('src/data/photos.json', JSON.stringify(manifest, null, 1) + '\n')
const kb = fs.readdirSync(outDir).reduce((s, f) => s + fs.statSync(path.join(outDir, f)).size, 0) / 1024
console.log(`wrote ${Object.keys(manifest).length} photos, ${Math.round(kb)} KB`)
