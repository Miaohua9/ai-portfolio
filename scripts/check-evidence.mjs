import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { lstatSync, readdirSync, readFileSync } from 'node:fs'
import { portfolioUrl, site } from '../site.mjs'

const evidence = 'docs/evidence'
const recorded = JSON.parse(readFileSync(`${evidence}/results.json`, 'utf8'))
const report = readFileSync('specs/acceptance-report.md', 'utf8')

// configure-pages returns the full URL, usually without the trailing slash.
if (process.env.PAGES_BASE_URL !== undefined) {
  const url = new URL(process.env.PAGES_BASE_URL)
  if (!url.pathname.endsWith('/')) url.pathname += '/'
  assert.equal(url.href, site.href, 'Check the GitHub Pages destination against site.mjs')
}

// Recompute the browser suite's digest from the actual files about to be uploaded.
const hash = createHash('sha256')
let count = 0
let size = 0
for (const name of readdirSync('dist', { recursive: true }).sort()) {
  const path = `dist/${name}`
  const stat = lstatSync(path)
  if (stat.isDirectory()) continue
  assert.ok(stat.isFile() && stat.nlink === 1, `Unexpected link or special file in ${path}`)
  const bytes = readFileSync(path)
  hash.update(path).update('\0').update(bytes).update('\0')
  size += bytes.length
  count++
}
assert.equal(hash.digest('hex'), recorded.buildSha256, 'Build differs from the recorded browser run')
assert.deepEqual(recorded.entryPaths, [site.pathname, portfolioUrl.pathname], 'Entry URLs differ from the recorded browser run')
assert.equal(count, recorded.filesChecked)
assert.ok(report.includes(recorded.buildSha256), 'Stale build digest in the acceptance report')
assert.ok(report.includes(`**${count} files** totalling **${size.toLocaleString('en-US')} bytes**`),
  'Stale inventory in the acceptance report')
console.log(`Verified ${count} files and ${size} bytes for ${site.href}`)

// Raw browser evidence stays local and is never required by the deployment runner.
if (process.argv.includes('--captures')) {
  const summary = execFileSync(process.execPath, ['scripts/summarise-evidence.mjs'], { encoding: 'utf8' })
  assert.deepEqual(JSON.parse(summary), recorded, 'Results differ from the local verification run')
  const images = readdirSync(`${evidence}/screenshots`).filter(name => name.endsWith('.png'))
  assert.ok(images.length > 0, 'No screenshots selected')
  for (const name of images) {
    const selected = readFileSync(`${evidence}/screenshots/${name}`)
    assert.ok(selected.equals(readFileSync(`review/candidate/${name}`)), `Stale screenshot: ${name}`)
  }
  console.log(`Verified the local summary and ${images.length} selected screenshots.`)
}
