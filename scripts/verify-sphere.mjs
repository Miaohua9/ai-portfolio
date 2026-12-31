import assert from 'node:assert/strict'
import { topics } from '../src/sphere-topics.ts'

export async function settled(page) {
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  })
}

const activeLabels = async page => page.locator('.orb-label:visible').evaluateAll(list => list.map(l => l.dataset.topic).sort())

export async function inspectSphere(page, where) {
  const results = await page.locator('.ml-orb').evaluate(root => {
    const rect = el => el.getBoundingClientRect()
    const field = rect(root.querySelector('.orb-field'))
    const shade = rect(root)
    const read = el => (el.getAttribute('aria-label') || el.innerText).replaceAll('\n', ' ')
    const intersects = (p, q) => Math.max(p.left, q.left) < Math.min(p.right, q.right) - .6 && Math.max(p.top, q.top) < Math.min(p.bottom, q.bottom) - .6
    const labels = [...root.querySelectorAll('.orb-label:not([hidden])')]
    const tip = root.querySelector('.orb-detail')
    const header = root.querySelector('.orb-head')
    const controls = [...root.querySelectorAll('.orb-tools button, .orb-head h3, .orb-hint')]
    const failures = []
    function check(items, bounds) {
      for (const [i, item] of items.entries()) {
        const a = rect(item)
        if (a.left < bounds.left - 1 || a.top < bounds.top - 1 || a.right > bounds.right + 1 || a.bottom > bounds.bottom + 1) failures.push(['bounds', read(item), [a.left, a.top, a.right, a.bottom], [bounds.left, bounds.top, bounds.right, bounds.bottom]])
        if (item.scrollWidth > item.clientWidth + 2 || item.scrollHeight > item.clientHeight + 2) failures.push(['overflow', read(item)])
        for (const other of items.slice(i + 1)) if (intersects(a, rect(other))) failures.push(['overlap', read(item), read(other)])
      }
    }
    check(controls, shade)
    // Fractional translate3d offsets can introduce rounding in viewport coordinates.
    // Verify the CSS border box at full precision and check that it has not been scaled.
    const heights = labels.map(label => {
      const style = getComputedStyle(label)
      const css = parseFloat(style.height)
      const projected = rect(label).height
      const transform = new DOMMatrixReadOnly(style.transform)
      if (!(css >= 44 && transform.is2D && transform.a === 1 && transform.d === 1
          && transform.b === 0 && transform.c === 0 && Math.round(projected * 64) >= 44 * 64)) {
        failures.push(['label height', read(label), css, projected, style.transform])
      }
      return { css, projected }
    })
    if (!tip.hidden) labels.push(tip)
    check(labels, field)
    const over = rect(header).bottom - field.top
    if (over > 1) failures.push(['header', over])
    if (document.documentElement.scrollWidth > innerWidth + 1) failures.push(['page overflow'])
    return {
      failures, labels: heights.length, box: [shade.width, shade.height, shade.bottom].map(Math.round),
      minHeight: Math.min(...heights.map(h => h.css)),
      minProjected: Math.min(...heights.map(h => h.projected)),
    }
  })
  assert.deepEqual(results.failures, [], 'Topic bounds at ' + where)
  return results
}

export async function exerciseSphere(page, output, scan) {
  const { width, height } = page.viewportSize()
  const v = {}
  const capture = name => page.locator('.ml-orb').screenshot({ path: output + '/sphere-' + name + '-' + width + '.png' })
  const field = page.locator('.orb-field')
  const start = page.url()
  const pick = page.locator('.orb-browse')
  const restore = page.locator('.orb-reset')
  const zoom = page.locator('.orb-zoom')
  await field.waitFor()
  const initial = await inspectSphere(page, width + ' opening')
  v.box = initial.box
  v.initial = await activeLabels(page)
  assert.ok(v.initial.includes('vision') && v.initial.includes('multimodal'))
  assert.ok(v.initial.length >= 5)
  assert.ok(v.box[2] <= height, 'The sphere fits on arrival at ' + width)
  await capture('opening')
  await zoom.click()
  await settled(page)
  assert.ok(await page.locator('.orb-dialog').isVisible())
  v.expanded = await inspectSphere(page, width + ' expanded')
  await capture('expanded')
  await scan('expanded sphere')
  await page.keyboard.press('Escape')
  await settled(page)
  assert.ok(!await page.locator('.orb-dialog').isVisible())
  assert.deepEqual(await activeLabels(page), v.initial)
  const pos = await field.boundingBox()
  const [sx, sy] = [pos.x + .24 * pos.width, pos.y + .54 * pos.height]
  await page.mouse.move(sx, sy)
  await page.mouse.down()
  await page.mouse.move(sx + pos.width * .52, sy - pos.height * .11, { steps: 14 })
  await page.mouse.up()
  await settled(page)
  v.dragged = await activeLabels(page)
  assert.notDeepEqual(v.dragged, v.initial)
  assert.ok(!await page.locator('.orb-detail').isVisible())
  await inspectSphere(page, width + ' mouse drag')
  await capture('rotated')
  await restore.click()
  assert.deepEqual(await activeLabels(page), v.initial)
  await field.focus()
  const visible = new Set(v.initial)
  v.turns = 0
  v.minLabels = 100
  for (const key of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']) {
    for (let i = 0; i < 13; i++) {
      await page.keyboard.press(key)
      const { labels } = await inspectSphere(page, width + ' ' + key + ' ' + i)
      v.minLabels = Math.min(v.minLabels, labels)
      v.turns++
      for (const name of await activeLabels(page)) visible.add(name)
    }
  }
  v.spotted = visible.size
  assert.deepEqual([...visible].sort(), topics.map(t => t.id).sort(), 'All topics reachable by rotation at ' + width)
  await page.keyboard.press('Home')
  assert.deepEqual(await activeLabels(page), v.initial)
  await pick.click()
  await capture('topics')
  assert.equal(await page.locator('.orb-index button:visible').count(), 19)
  await scan('all topics')
  await page.keyboard.press('Escape')
  assert.equal(await pick.getAttribute('aria-expanded'), 'false')
  const detail = page.locator('.orb-detail')
  v.inspected = []
  for (const t of topics) {
    await pick.click()
    const item = page.locator('[data-find="' + t.id + '"]')
    await item.click()
    await detail.waitFor()
    assert.equal(await detail.locator('h4').innerText(), t.name)
    assert.equal(await detail.locator('p').innerText(), t.detail)
    assert.deepEqual(await activeLabels(page), [...t.related].sort())
    const state = await inspectSphere(page, width + ' ' + t.id)
    assert.equal(state.box[1], v.box[1], 'Height changed for ' + t.name)
    assert.equal(page.url(), start)
    if (t.id === 'diffusion') await capture('diffusion')
    v.inspected.push(t.id)
  }
  await scan('topic detail')
  await page.keyboard.press('Escape')
  assert.ok(!await detail.isVisible())
  await restore.click()
  const item = page.locator('[data-topic="vision"]')
  await item.focus()
  await page.keyboard.press('Enter')
  await detail.waitFor()
  assert.equal(await detail.locator('h4').innerText(), 'Advanced Computer Vision')
  const next = page.locator('[data-topic="segmentation"]')
  await page.keyboard.press('Tab')
  assert.ok(await page.evaluate(() => document.activeElement.matches('.orb-label:focus-visible')))
  await page.keyboard.press('Shift+Tab')
  assert.ok(await page.locator('.orb-close').evaluate(node => node === document.activeElement))
  await next.click()
  assert.equal(await detail.locator('h4').innerText(), 'Segmentation')
  await page.locator('.orb-close').click()
  assert.ok(!await detail.isVisible())
  return v
}

async function stopped(page) {
  await page.locator('.orb-field').evaluate(field => new Promise((resolve, reject) => {
    let old = '', unchanged = 0, frames = 0
    const inspect = () => {
      const ids = Array.from(field.querySelectorAll('.orb-label:not([hidden])'), b => b.dataset.topic + b.style.transform).join(';')
      unchanged = ids && old === ids ? unchanged + 1 : 0
      old = ids
      if (unchanged >= 5) return resolve()
      if (++frames > 220) return reject(new Error('The rotation did not settle.'))
      requestAnimationFrame(inspect)
    }
    requestAnimationFrame(inspect)
  }))
}
export async function checkSphereGestures(browser, root, output, trackRequests) {
  const review = {}
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })
  trackRequests(page, 1440)
  await page.goto(root + '#research')
  await settled(page)
  const card = page.locator('.ml-orb')
  const detail = page.locator('.orb-detail')
  const initial = await activeLabels(page)
  const first = page.locator('[data-topic="vision"]')
  await first.hover()
  await settled(page)
  assert.ok(await first.evaluate(b => b.hasAttribute('data-over')))
  const box = await first.boundingBox()
  await page.mouse.down()
  await page.mouse.move(box.x + 255, box.y + 80, { steps: 18 })
  await page.mouse.up()
  await stopped(page)
  review.afterGlide = await activeLabels(page)
  assert.notDeepEqual(review.afterGlide, initial)
  assert.ok(!await detail.isVisible())
  await inspectSphere(page, 'after label drag')
  await page.locator('.orb-reset').click()
  await stopped(page)
  assert.deepEqual(await activeLabels(page), initial)
  const yBefore = (await card.boundingBox()).y
  await first.focus()
  await page.keyboard.press('Enter')
  await detail.waitFor()
  assert.equal(await detail.locator('h4').innerText(), 'Advanced Computer Vision')
  assert.equal(await page.evaluate(() => document.activeElement.className), 'orb-close')
  await page.keyboard.press('Tab')
  assert.ok(await page.evaluate(() => !!document.activeElement.dataset.topic))
  await page.keyboard.press('Escape')
  await stopped(page)
  assert.deepEqual(await activeLabels(page), initial)
  await page.locator('.orb-zoom').click()
  await settled(page)
  await page.locator('[data-topic="diffusion"]').click()
  await detail.waitFor()
  assert.equal(await detail.locator('h4').innerText(), 'Diffusion Models')
  await page.locator('[data-topic="augmentation"]').click()
  await detail.waitFor()
  assert.equal(await detail.locator('h4').innerText(), 'Data Augmentation')
  await page.keyboard.press('Escape')
  await stopped(page)
  assert.ok(await page.locator('.orb-dialog').isVisible())
  await page.keyboard.press('Escape')
  await settled(page)
  assert.ok(!await page.locator('.orb-dialog').isVisible())
  review.shift = Math.abs(yBefore - (await card.boundingBox()).y)
  assert.ok(review.shift < 2, 'Expanded sphere shifted the page')
  review.animatedPath = true
  await page.close()

  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'no-preference', deviceScaleFactor: 2 })
  trackRequests(phone, 390)
  await phone.goto(root + '#research')
  await settled(phone)
  await phone.locator('.orb-field').waitFor()
  // Deep links may still be scrolling after the font is ready when motion is on.
  await phone.waitForFunction(() => {
    const rect = document.querySelector('.ml-orb').getBoundingClientRect()
    return rect.top > 80 && rect.bottom <= innerHeight
  })
  await phone.locator('.ml-orb').evaluate(card => new Promise(resolve => {
    let prev = 0, count = 0
    const compare = () => {
      const y = card.getBoundingClientRect().y
      count = y === prev ? count + 1 : 0
      prev = y
      if (count >= 5) resolve()
      else requestAnimationFrame(compare)
    }
    requestAnimationFrame(compare)
  }))
  review.touchStart = await phone.locator('[data-topic="vision"]').evaluate(button => {
    const { x, y } = button.getBoundingClientRect()
    return { x, y, target: document.elementFromPoint(x + 30, y + 20).closest('button')?.dataset.topic }
  })
  assert.equal(review.touchStart.target, 'vision')
  // Exercise a continuous finger gesture across the label and canvas in the local test browser.
  const touch = await phone.context().newCDPSession(phone)
  const send = (type, x, y) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
  const gesture = async (x, y, dx, dy) => {
    await send('touchStart', x, y)
    for (let i = 1; i <= 14; i++)await send('touchMove', x + dx * i / 14, y + dy * i / 14)
    await send('touchEnd')
    await stopped(phone)
  }
  const before = await activeLabels(phone)
  const firstTouch = await phone.locator('[data-topic="vision"]').boundingBox()
  const initialY = await phone.evaluate(() => scrollY)
  await gesture(firstTouch.x + 30, firstTouch.y + 20, 173, 2)
  review.afterSwipe = await activeLabels(phone)
  review.scrollChange = await phone.evaluate(() => scrollY) - initialY
  assert.notDeepEqual(before, review.afterSwipe)
  assert.ok(!await phone.locator('.orb-detail').isVisible())
  assert.equal(initialY, await phone.evaluate(() => scrollY))
  await inspectSphere(phone, 'swipe from label')
  await phone.locator('.ml-orb').screenshot({ path: output + '/sphere-swipe-390.png' })
  const area = await phone.locator('.orb-field').boundingBox()
  await gesture(area.x + area.width * .48, area.y + area.height * .75, 1, -136)
  review.verticalScroll = Math.round((await phone.evaluate(() => scrollY)) - initialY)
  assert.ok(review.verticalScroll > 55, 'Vertical scrolling on a phone')
  await touch.detach()
  await phone.locator('.orb-reset').tap()
  await stopped(phone)
  await phone.locator('.orb-browse').tap()
  await phone.locator('[data-find="diffusion"]').tap()
  await phone.locator('.orb-detail').waitFor()
  assert.equal(await phone.locator('.orb-detail h4').innerText(), 'Diffusion Models')
  await phone.locator('[data-topic="augmentation"]').tap()
  await phone.getByRole('heading', { name: 'Data Augmentation', exact: true }).waitFor()
  review.tap = true
  await phone.close()
  return review
}
