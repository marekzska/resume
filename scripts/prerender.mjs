// Build-time prerender: renders the app for both languages and writes real
// HTML into dist/. Runs after `vite build` (client) and `vite build --ssr`
// (server bundle in dist-ssr/). See package.json's `build` script.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ORIGIN = 'https://marekzska.space'

const { render } = await import(pathToFileURL(path.join(root, 'dist-ssr/entry-server.js')).href)

const en = JSON.parse(fs.readFileSync(path.join(root, 'src/locales/en.json'), 'utf8'))
const sk = JSON.parse(fs.readFileSync(path.join(root, 'src/locales/sk.json'), 'utf8'))

const template = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8')
const ROOT_DIV = '<div id="root"></div>'
if (!template.includes(ROOT_DIV)) {
  throw new Error('prerender: could not find empty #root in dist/index.html')
}

const inject = (html, appHtml) => html.replace(ROOT_DIV, `<div id="root">${appHtml}</div>`)

// English page: the template's head is already correct.
fs.writeFileSync(path.join(root, 'dist/index.html'), inject(template, await render('en')))

// Slovak page: same template with the head localized and canonical/og URLs
// pointed at /sk/. The hreflang alternates are identical on both pages.
let skPage = template
  .replace('<html lang="en">', '<html lang="sk">')
  .replaceAll(en.meta.title, sk.meta.title)
  .replaceAll(en.meta.description, sk.meta.description)
  .replace(
    `rel="canonical" href="${ORIGIN}/"`,
    `rel="canonical" href="${ORIGIN}/sk/"`,
  )
  .replace(
    `property="og:url" content="${ORIGIN}/"`,
    `property="og:url" content="${ORIGIN}/sk/"`,
  )
  .replace('<meta property="og:locale" content="en_US" />', '<meta property="og:locale" content="sk_SK" />')
  .replace(
    '<meta property="og:locale:alternate" content="sk_SK" />',
    '<meta property="og:locale:alternate" content="en_US" />',
  )

for (const [needle, label] of [
  ['<html lang="sk">', 'html lang'],
  [sk.meta.title, 'localized title'],
  [sk.meta.description, 'localized description'],
  [`rel="canonical" href="${ORIGIN}/sk/"`, 'sk canonical'],
]) {
  if (!skPage.includes(needle)) throw new Error(`prerender: sk page is missing ${label}`)
}

fs.mkdirSync(path.join(root, 'dist/sk'), { recursive: true })
fs.writeFileSync(path.join(root, 'dist/sk/index.html'), inject(skPage, await render('sk')))

const kb = (file) => (fs.statSync(path.join(root, file)).size / 1024).toFixed(1)
console.log(`prerendered dist/index.html (${kb('dist/index.html')} kB) and dist/sk/index.html (${kb('dist/sk/index.html')} kB)`)
