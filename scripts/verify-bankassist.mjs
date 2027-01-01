import assert from 'node:assert/strict'
import { projects } from '../src/content.ts'
import { site } from '../site.mjs'

const bank = projects.find(project => project.id === 'bankassist-ai')
const formats = ['mobile', 'desktop']
const source = (slide, format) => 'images/bankassist-ai/' + format + '/' + slide.name + '.webp'
export const bankScreens = bank.slides.flatMap(slide => formats.map(format => source(slide, format)))

export async function checkBankContent(row, files) {
  assert.equal(bank.title + ' ' + bank.subtitle, 'BankAssist AI A Multi-Agent Conversational Assistant for Everyday Banking')
  assert.equal(await row.locator('.eyebrow').innerText(), 'Financial AI · Independent Project')
  assert.equal((await row.textContent()).split(bank.subtitle).length, 2)
  assert.doesNotMatch(await row.textContent(), /LedgerSail|\b(?:76\.9|88\.5)%|(?:20|23)\/26/i)
  assert.equal(await row.locator('.project-copy > p').count(), 3)
  assert.equal(bank.link, 'https://miaohua9.github.io/BankAssist-AI/')
  const links = row.locator('.project-copy .text-link')
  assert.deepEqual((await links.allTextContents()).map(text => text.trim()), ['View project', 'View source code'])
  const sourceLink = row.getByRole('link', { name: 'View source code — BankAssist AI', exact: true })
  assert.equal(await sourceLink.getAttribute('href'), 'https://github.com/Miaohua9/BankAssist-AI-Assistant')
  assert.equal(await sourceLink.getAttribute('target'), '_blank')
  assert.equal(await sourceLink.getAttribute('rel'), 'noopener noreferrer')
  assert.match(await row.locator('.bank-source').innerText(), /Synthetic data/)
  assert.deepEqual(bank.slides.map(slide => slide.name), ['spending-breakdown', 'duplicate-payment', 'pharmacy-evidence'])
  assert.deepEqual(await row.locator('.bank-notes p').allTextContents(), bank.slides.map(slide => slide.note))
  const highlights = row.locator('.technical-highlights')
  assert.equal(await highlights.locator('button, details, summary').count(), 0)
  const icons = highlights.locator('h5 > svg[aria-hidden="true"]:visible')
  assert.equal(await icons.count(), 6)
  assert.equal(new Set(await icons.evaluateAll(items => items.map(icon => icon.innerHTML))).size, 6)
  assert.deepEqual(bank.technology.groups.map(group => group.id), [
    'agents', 'conversation', 'analytics', 'backend', 'safety', 'observability',
  ])
  assert.deepEqual(bank.technology.groups.map(group => group.title), [
    'Agent workflows', 'Conversational AI', 'Financial analytics',
    'Backend & data engineering', 'Security & responsible AI', 'Evaluation & observability',
  ])
  assert.deepEqual(await highlights.locator('.technical-groups > div').evaluateAll(groups =>
    groups.map(group => group.querySelectorAll('li').length)), [5, 5, 5, 5, 5, 5])
  assert.equal(await highlights.locator('.technical-groups li:visible').count(), 30)
  assert.deepEqual(bank.technology.stack, ['Python', 'LangGraph', 'FastAPI', 'Pydantic', 'MCP', 'OpenAI GPT', 'SQLite', 'Streamlit'])
  assert.equal(await row.locator('button:visible').count(), 0, 'No inactive controls when JavaScript is unavailable')
  assert.equal(await row.locator('.diagram:visible').getAttribute('href'), site.pathname + source(bank.slides[0], 'mobile'))
  for (const slide of bank.slides) {
    for (const format of formats) {
      const link = row.locator('#' + bank.id + '-' + slide.name + ' a[data-device="' + format + '"]')
      const asset = source(slide, format)
      assert.equal(await link.getAttribute('href'), site.pathname + asset)
      assert.equal(await link.locator('img').getAttribute('src'), site.pathname + asset)
      assert.equal(await link.locator('img').getAttribute('alt'), slide[format].alt)
      assert.ok(files.includes('dist/' + asset))
    }
  }
  assert.ok(!files.some(file => /ledgersail/i.test(file)))
}

async function checkScreen(gallery, index, format) {
  const slide = bank.slides[index]
  const expected = site.pathname + source(slide, format)
  assert.equal(await gallery.locator('.diagram:visible').count(), 1)
  assert.equal(await gallery.locator('.diagram:visible').getAttribute('href'), expected)
  assert.equal(await gallery.locator('button[data-device][aria-pressed="true"]').getAttribute('data-device'), format)
  assert.equal(await gallery.locator('.bank-dot[aria-pressed="true"]').getAttribute('aria-controls'), bank.id + '-' + slide.name)
  assert.equal(await gallery.locator('.bank-case-name').innerText(), slide.title)
  assert.equal(await gallery.locator('.bank-notes p:visible').innerText(), slide.note)
  const image = await gallery.locator('img:visible').evaluate(async img => {
    await img.decode()
    const rect = img.getBoundingClientRect()
    const stage = img.closest('.bank-stage').getBoundingClientRect()
    return {
      file: new URL(img.currentSrc).pathname,
      pixels: [img.naturalWidth, img.naturalHeight],
      contained: rect.width > 0 && rect.height > 0 && rect.left >= stage.left - 1 && rect.right <= stage.right + 1
        && rect.top >= stage.top - 1 && rect.bottom <= stage.bottom + 1
        && Math.abs(rect.width * img.naturalHeight / img.naturalWidth - rect.height) < 1,
    }
  })
  assert.deepEqual(image, { file: expected, pixels: [slide[format].width, slide[format].height], contained: true })
  return expected
}

export async function checkBankGallery(page, width, capture) {
  const card = page.locator('#' + bank.id)
  const gallery = card.locator('figure')
  const active = gallery.locator('.diagram:visible')
  const dots = gallery.locator('.bank-dot')
  const play = gallery.locator('.bank-play')
  const dialog = page.getByRole('dialog')
  assert.equal(await dots.count(), 3)
  assert.equal(await play.getAttribute('aria-label'), 'Play slideshow', 'Respect reduced motion')
  await checkScreen(gallery, 0, 'mobile')
  const sources = []
  for (const format of formats) {
    await gallery.locator('button[data-device="' + format + '"]').click()
    await checkScreen(gallery, format === 'desktop' ? 2 : 0, format)
    const height = (await gallery.boundingBox()).height
    for (const [i, slide] of bank.slides.entries()) {
      await dots.nth(i).click()
      const asset = await checkScreen(gallery, i, format)
      sources.push(asset)
      assert.equal((await gallery.boundingBox()).height, height, 'Stable height across ' + format + ' examples')
      await card.evaluate(el => el.scrollIntoView({ behavior: 'instant', block: 'start' }))
      assert.ok((await card.boundingBox()).y >= (await page.locator('header').boundingBox()).height)
      if (format === 'desktop' || i) await capture(page, width, bank.id, bank.id + '-' + format + '-' + slide.name)
      await active.press('Enter')
      assert.ok((await dialog.innerText()).includes(slide.title))
      assert.equal(new URL(await dialog.locator('img').getAttribute('src')).pathname, asset)
      await page.keyboard.press('Escape')
      assert.ok(await active.evaluate(a => a === document.activeElement))
    }
  }
  await dots.last().press('ArrowRight')
  assert.ok(await dots.first().evaluate(dot => dot === document.activeElement))
  await checkScreen(gallery, 0, 'desktop')
  await dots.first().press('ArrowLeft')
  await checkScreen(gallery, 2, 'desktop')
  await dots.last().press('Home')
  await gallery.getByRole('button', { name: 'Desktop', exact: true }).press('ArrowLeft')
  await checkScreen(gallery, 0, 'mobile')
  await play.press('Space')
  assert.equal(await play.getAttribute('aria-label'), 'Pause slideshow')
  await play.press('Space')
  assert.equal(await play.getAttribute('aria-label'), 'Play slideshow')
  const expand = gallery.locator('.bank-expand')
  await expand.press('Enter')
  await dialog.getByRole('button', { name: 'Desktop', exact: true }).click()
  await dialog.locator('.bank-dot').nth(1).click()
  assert.equal(new URL(await dialog.locator('img').getAttribute('src')).pathname, site.pathname + source(bank.slides[1], 'desktop'))
  await page.keyboard.press('Escape')
  await checkScreen(gallery, 1, 'desktop')
  await gallery.locator('button[data-device="mobile"]').click()
  await dots.first().click()
  const highlights = card.locator('.technical-groups')
  assert.equal(await highlights.locator('h5:visible').count(), 6)
  const matchingIcons = await highlights.locator('h5 > svg:visible').evaluateAll(icons => {
    const reference = document.querySelector('#meditalk .technical-groups h5 > svg')
    const style = getComputedStyle(reference)
    return icons.filter(icon => {
      const current = getComputedStyle(icon)
      return current.color === style.color && current.width === style.width && current.height === style.height
        && icon.getBoundingClientRect().width > 0
    }).length
  })
  assert.equal(matchingIcons, 6, 'BankAssist AI should use the same icon style as MediTalk')
  assert.deepEqual(await highlights.locator('li:visible').allTextContents(), bank.technology.groups.flatMap(group => group.points))
  assert.equal(await card.locator('.technical-highlights :is(button, details, summary)').count(), 0)
  return { sources, zoom: true, keyboard: true, reducedMotion: true, visibleGroups: 6, visiblePoints: 30, matchingIcons }
}

export async function checkBankInteraction(browser, url, trackRequests, axePath) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })
  trackRequests(page, 1440, url)
  await page.goto(url + '#' + bank.id, { waitUntil: 'networkidle' })
  const gallery = page.locator('.bank-gallery')
  await checkScreen(gallery, 0, 'mobile')
  await gallery.locator('#bankassist-ai-duplicate-payment img:visible').waitFor({ timeout: 14000 })
  await gallery.locator('.bank-play').click()
  await checkScreen(gallery, 1, 'mobile')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addScriptTag({ path: axePath })
  await page.locator('#bankassist-ai .technical-highlights').scrollIntoViewIfNeeded()
  const issues = await page.evaluate(async () => (await window.axe.run(document.getElementById('bankassist-ai'))).violations
    .filter(item => ['critical', 'serious'].includes(item.impact)).map(item => [item.id, item.nodes.map(n => n.target)]))
  assert.deepEqual(issues, [])
  await page.close()

  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' })
  trackRequests(phone, 390, url)
  await phone.goto(url + '#' + bank.id, { waitUntil: 'networkidle' })
  const stage = phone.locator('.bank-stage')
  await stage.scrollIntoViewIfNeeded()
  const box = await stage.boundingBox()
  const top = await phone.evaluate(() => scrollY)
  const session = await phone.context().newCDPSession(phone)
  for (const [direction, index] of [[-1, 1], [1, 0]]) {
    for (let i = -5; i <= 5; i++) {
      const x = box.x + box.width / 2 + direction * i * 15
      await session.send('Input.dispatchTouchEvent', {
        type: i === -5 ? 'touchStart' : 'touchMove', touchPoints: [{ x, y: box.y + box.height / 2 }],
      })
    }
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await checkScreen(phone.locator('.bank-gallery'), index, 'mobile')
    assert.equal(await phone.evaluate(() => scrollY), top)
    assert.equal(await phone.locator('dialog:visible').count(), 0)
  }
  await phone.close()
  return { link: bank.link, defaultFormat: 'mobile', autoplay: true, swipe: true, cardIssues: issues }
}
