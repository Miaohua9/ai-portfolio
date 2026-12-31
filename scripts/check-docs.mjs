import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { posix as path } from 'node:path'

// Include new files before the first commit. Never use ignored evidence to satisfy a link.
const list = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
const files = new Set(list.split('\0').filter(Boolean))
const texts = new Map()
const decoder = new TextDecoder('utf-8', { fatal: true })
const chinese = /[\p{Script=Han}\p{Script=Bopomofo}]/u

function checkText(text, file) {
  // Include common Unicode escapes, numeric HTML entities and percent-encoded UTF-8.
  const decoded = text.replace(/(?:%[a-f\d]{2})+/gi, part => {
    try { return decodeURIComponent(part) } catch { return part }
  }).replace(/\\u([a-f\d]{4})|\\u\{([a-f\d]{1,6})\}|&#x([a-f\d]{1,6});|&#(\d{1,7});/gi,
    (part, hex, extended, entity, decimal) => {
      const code = decimal ? Number(decimal) : parseInt(hex || extended || entity, 16)
      return code <= 0x10ffff ? String.fromCodePoint(code) : part
    })
  for (const [index, line] of decoded.split('\n').entries()) {
    const punctuation = [...line].some(char => {
      const point = char.codePointAt(0)
      return (point >= 0x3000 && point <= 0x303f) || (point >= 0xff01 && point <= 0xff60)
    })
    if (chinese.test(line) || punctuation) throw new Error(file + ':' + (index + 1) + ' contains a Chinese character or punctuation mark')
  }
}

for (const file of files) {
  checkText(file, 'File path ' + file)
  if (/\.(png|webp)$/i.test(file)) continue
  const text = decoder.decode(readFileSync(file))
  checkText(text, file)
  texts.set(file, text)
}

function headings(text) {
  return new Set([...text.matchAll(/^#{1,6} (.+)$/gm)].map(([, title]) =>
    title.trim().toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu, '').replaceAll(' ', '-')))
}

let linkCount = 0
const docs = [...texts.keys()].filter(file => file.endsWith('.md'))
for (const file of docs) {
  const markdown = texts.get(file).replace(/^```[\s\S]*?^```/gm, '')
  for (const [, url] of markdown.matchAll(/\]\(([^)\s]+)\)/g)) {
    assert.doesNotMatch(url, /^(?:file:|https?:\/\/(?:localhost|127\.0\.0\.1)\b)/i, file + ' links to a local machine')
    if (/^https?:\/\//.test(url)) continue
    const [relative, fragment] = decodeURIComponent(url).split('#')
    const target = relative ? path.join(path.dirname(file), relative) : file
    const message = file + ' has an invalid link to ' + url
    assert.ok(files.has(target), message)
    if (fragment && target.endsWith('.md')) {
      assert.ok(headings(texts.get(target)).has(fragment), message)
    } else if (fragment) {
      const range = /^L(\d+)(?:-L(\d+))?$/.exec(fragment)
      assert.ok(range && texts.has(target), message)
      const first = Number(range[1])
      const last = Number(range[2] ?? range[1])
      assert.ok(first > 0 && first <= last && last <= texts.get(target).trimEnd().split('\n').length, message)
    }
    linkCount++
  }
}

// Compare each mapping in both directions with the two source tables.
function rows(name) {
  const entries = new Map()
  for (const [, id, rest] of texts.get('specs/' + name + '.md').matchAll(/^\| (R\d+|[LHP]\d+)\b(.*)$/gm)) {
    assert.ok(!entries.has(id), 'Duplicate ' + id + ' in ' + name)
    entries.set(id, rest)
  }
  return entries
}
const requirements = rows('requirements')
const criteria = rows('acceptance-criteria')
const matrix = rows('traceability-matrix')
const decisions = rows('acceptance-report')
const report = texts.get('specs/acceptance-report.md')
const local = [...criteria].filter(([id]) => id.startsWith('L'))
const pendingReview = [...criteria.keys()].filter(id => !id.startsWith('L'))
assert.ok(requirements.size && local.length && pendingReview.length, 'Missing source tables')
assert.deepEqual(new Set(matrix.keys()), new Set([...requirements.keys(), ...pendingReview]))
for (const id of requirements.keys()) {
  const expected = local.filter(([, row]) => row.split('|')[1].split(',').some(ref => ref.trim() === id)).map(([key]) => key)
  const actual = [...matrix.get(id).matchAll(/\[(L\d+)\]\(acceptance-report\.md#(l\d+)\)/g)]
  assert.ok(expected.length && actual.every(([, label, anchor]) => label.toLowerCase() === anchor), id)
  assert.deepEqual(actual.map(([, label]) => label).sort(), expected.sort(), 'Local coverage for ' + id)
}
assert.deepEqual(new Set(decisions.keys()), new Set(pendingReview))
for (const id of pendingReview) {
  const cells = matrix.get(id).split('|')
  assert.equal(cells[1], criteria.get(id).split('|')[1], 'Requirement coverage for ' + id)
  assert.equal(cells[3], decisions.get(id).split('|')[1], 'Decision for ' + id)
}
const results = JSON.parse(texts.get('docs/evidence/results.json'))
assert.ok(report.includes(results.buildSha256), 'The evidence and acceptance report refer to different builds')
console.log(files.size + ' paths, ' + texts.size + ' text files, ' + docs.length + ' Markdown files, ' + linkCount + ' local links checked.')
console.log(requirements.size + ' requirements and ' + criteria.size + ' acceptance criteria mapped. Review image text separately.')
