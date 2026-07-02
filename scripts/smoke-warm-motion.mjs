/**
 * Packaging smoke test for warm-motion.
 *
 * The site dogfoods the package from source (vite alias), so nothing else
 * exercises the artifact that actually ships to npm. This script packs the
 * package exactly like `npm publish` would (prepack → build), extracts the
 * tarball, and verifies every declared export resolves and loads.
 *
 * Extracts under node_modules/ so the dist's bare imports (react,
 * framer-motion) resolve against the workspace's installed dependencies.
 */
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { existsSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pkgDir = path.join(root, 'packages/warm-motion')
const workDir = path.join(root, 'node_modules/.smoke-warm-motion')

const fail = (message) => {
  console.error(`✗ ${message}`)
  process.exit(1)
}

rmSync(workDir, { recursive: true, force: true })
mkdirSync(workDir, { recursive: true })

console.log('Packing warm-motion (runs prepack → build)…')
const { name, version } = JSON.parse(readFileSync(path.join(pkgDir, 'package.json'), 'utf8'))
execFileSync('npm', ['pack', '--pack-destination', workDir], { cwd: pkgDir, stdio: 'inherit' })
const tarball = path.join(workDir, `${name}-${version}.tgz`)
if (!existsSync(tarball)) fail(`npm pack did not produce ${tarball}`)
execFileSync('tar', ['-xzf', tarball, '-C', workDir])
const extracted = path.join(workDir, 'package')

const manifest = JSON.parse(readFileSync(path.join(extracted, 'package.json'), 'utf8'))

// Every file the exports map (and legacy fields) points at must be in the tarball.
const targets = new Set([manifest.main, manifest.module, manifest.types])
for (const entry of Object.values(manifest.exports)) {
  if (typeof entry === 'string') targets.add(entry)
  else for (const target of Object.values(entry)) targets.add(target)
}
for (const target of targets) {
  if (!target) continue
  const file = path.join(extracted, target)
  if (!existsSync(file)) fail(`exports target missing from tarball: ${target}`)
  if (statSync(file).size === 0) fail(`exports target is empty: ${target}`)
}

// The ESM and CJS entries must actually load and expose the public API.
const expected = ['Reveal', 'useSpotlight', 'useMagnetic', 'withViewTransition', 'EASE']

const esm = await import(pathToFileURL(path.join(extracted, manifest.exports['.'].import)))
for (const name of expected) {
  if (!(name in esm)) fail(`ESM entry is missing export: ${name}`)
}

const requireFromExtracted = createRequire(path.join(extracted, 'noop.js'))
const cjs = requireFromExtracted(path.join(extracted, manifest.exports['.'].require))
for (const name of expected) {
  if (!(name in cjs)) fail(`CJS entry is missing export: ${name}`)
}

console.log(`✓ warm-motion@${manifest.version} tarball is sound (${targets.size} export targets, ESM + CJS load)`)
rmSync(workDir, { recursive: true, force: true })
