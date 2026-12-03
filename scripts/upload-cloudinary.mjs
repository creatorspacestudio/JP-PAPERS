import fs from 'node:fs/promises'
import path from 'node:path'

const cloud = process.env.CLOUDINARY_CLOUD_NAME
const preset = process.env.CLOUDINARY_UPLOAD_PRESET
if (!cloud || !preset) {
  console.error('Missing CLOUDINARY_CLOUD_NAME or CLOUDINARY_UPLOAD_PRESET. Add both Cloudinary values before running this script.')
  process.exit(1)
}
const dir = path.resolve('public/products')
const files = (await fs.readdir(dir)).filter(f => /\.(png|jpe?g|webp)$/i.test(f))
const manifest = {}
for (const file of files) {
  const form = new FormData()
  form.append('file', new Blob([await fs.readFile(path.join(dir, file))]), file)
  form.append('upload_preset', preset)
  form.append('folder', 'jp-papers/products')
  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: 'POST', body: form })
  const body = await response.json()
  if (!response.ok) throw new Error(`Cloudinary upload failed for ${file}: ${body.error?.message || response.status}`)
  manifest[file] = body.secure_url
  console.log(`Uploaded ${file}`)
}
await fs.writeFile('src/data/cloudinary-images.json', JSON.stringify(manifest, null, 2) + '\n')
console.log(`Done. Uploaded ${files.length} images; manifest saved to src/data/cloudinary-images.json`)
