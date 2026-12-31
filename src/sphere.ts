import {
  backdrop, byId, clip, distance, dot, facing, identity, interpolate, paintScene, project, rotation, topics, turn,
  type Label, type Projected, type Rect, type SphereTopic, type View,
} from './sphere-geometry'

type Motion =
  | { type: 'orient', start: number, duration: number, startPose: number[], endPose: number[] }
  | { type: 'glide', vx: number, vy: number }

type Drag = { id: number, x: number, y: number, time: number, vx: number, vy: number, moving: boolean }
type Candidate = Label & { cost: number }
const stepKey: Record<string, [number, number]> = {
  ArrowUp: [0, -.48], ArrowDown: [0, .48], ArrowLeft: [-.52, 0], ArrowRight: [.52, 0],
}

export function mountSphere(container: HTMLElement) {
  const el = <T extends HTMLElement = HTMLElement>(selector: string) => container.querySelector<T>(selector)!
  const field = el('.orb-field')
  const cvs = el<HTMLCanvasElement>('canvas')
  const context = cvs.getContext('2d')
  if (!context) return
  const ctx = context
  const browse = el('.orb-browse')
  const reset = el('.orb-reset')
  const expand = el('.orb-zoom')
  const close = el('.orb-close')
  const detail = el('.orb-detail')
  const topicList = el('.orb-index')
  const status = el('[role="status"]')
  const hint = el('.orb-hint span')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const dialog = document.createElement('dialog')
  dialog.className = 'orb-dialog'
  dialog.setAttribute('aria-labelledby', 'ml-orb-title')
  document.body.append(dialog)
  const slot = document.createElement('div')
  const ratio = () => Math.min(2.5, window.devicePixelRatio || 1)
  const blocks = (a: Rect, b: Rect, d: number) => a.x < b.x + b.bw + d && a.x + a.bw + d > b.x && a.y < b.y + b.bh + d && a.y + a.bh + d > b.y
  const buttons = new Map(topics.map(t => [t.id, el('[data-topic="' + t.id + '"]')]))
  const sizes = new Map<string, { bw: number, bh: number, textHeight: number }>()
  let pose = identity
  let view: View
  let hover: SphereTopic | undefined
  let chosen: SphereTopic | undefined
  let drag: Drag | undefined
  let motion: Motion | undefined
  let frame = 0, lastT = 0, blockClick = false
  let lastLabels: Label[] = []
  let lastPose: number[] | undefined
  let points = new Map<string, Projected>()
  let returnTo: number[] | undefined
  const coarse = matchMedia('(pointer: coarse)')

  function updateHint() {
    hint.textContent = !topicList.hidden ? 'Choose a topic' : chosen ? 'Related topics' : coarse.matches ? 'Swipe to rotate' : 'Drag to rotate'
  }

  function resize() {
    const w = field.clientWidth, h = field.clientHeight
    if (!w || !h) return
    const narrow = w < 521
    const widthRatio = narrow ? (dialog.open ? .405 : .308) : .274
    const r = Math.min(w * widthRatio, h * .388)
    const bounds = { w, h, cx: w / 2, cy: h * .477, r, narrow }
    const dpr = ratio()
    cvs.width = Math.round(w * dpr)
    cvs.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    view = { ...bounds, base: backdrop(bounds, dpr) }
    container.style.setProperty('--label-size', clip(w * .0265, w < 345 ? 13 : w < 521 ? 14 : 15, 20) + 'px')
    container.style.setProperty('--label-width', clip(w * .267, w < 345 ? 121 : 132, 218) + 'px')
    for (const button of buttons.values()) {
      button.hidden = false
      button.style.width = ''
      button.style.maxWidth = button.dataset.topic === 'augmentation' && w < 800 ? Math.min(140, w * .36) + 'px' : ''
    }
    const widths = new Map<string, number>()
    for (const [id, button] of buttons) {
      const text = document.createRange()
      text.selectNodeContents(button.firstElementChild!)
      const widest = Math.max(0, ...Array.from(text.getClientRects(), rect => rect.width))
      widths.set(id, Math.ceil(widest * 1.008) + 11)
    }
    for (const [id, button] of buttons) button.style.width = widths.get(id) + 'px'
    for (const [id, button] of buttons) {
      const rect = button.getBoundingClientRect()
      sizes.set(id, { bw: Math.ceil(rect.width), bh: Math.ceil(rect.height), textHeight: (button.firstElementChild as HTMLElement).offsetHeight })
    }
    lastLabels = []
    render()
  }
  // Candidate placements anchor to a rotating point. Keep text upright, inside the
  // card and clear of other targets. Reuse viable placements as the viewer moves.

  function layout() {
    const { w, h, cx, cy, narrow } = view
    const margin = narrow ? 6 : 12
    const near = topics.filter(t => points.get(t.id)!.z > (lastLabels.some(l => l.topic === t) ? .055 : .13))
    const prev = (t: SphereTopic) => lastLabels.find(l => l.topic === t)
    const first = Math.max(0, 1 - 10 * (1 - Math.abs(pose[3])))
    const priority: Record<string, number> = { learning: 1.4, vision: 1.3, multimodal: 1.25, navigation: 1, diffusion: 1, 'few-shot': 1, compression: 1 }
    const score = (t: SphereTopic) => points.get(t.id)!.z + (prev(t) ? .125 : 0) + (hover === t ? .9 : 0) + (narrow ? (priority[t.id] || 0) * first : 0)
    near.sort((a, b) => score(b) - score(a))
    const labels: Label[] = []
    for (const topic of near) {
      const p = points.get(topic.id)!
      const { bw, bh } = sizes.get(topic.id)!
      const dx = p.x - cx, dy = p.y - cy
      const sign = dx < 0 ? -1 : 1
      const old = prev(topic)
      const centre = Math.abs(dx) < view.r * .21 && Math.abs(dy) < view.r * .42
      const options: Candidate[] = []
      const add = (x: number, y: number, mode: string, cost: number, align = 'centre') => {
        x = clip(x, margin, w - margin - bw)
        y = clip(y, 4, h - 7 - bh)
        const box = { x, y, bw, bh, topic, p, mode, align, cost }
        const gap = distance(p, box)
        if (gap < (align === 'centre' ? 2 : 6) || labels.some(l => blocks(box, l, narrow ? 1 : 4))) return
        const clashes = (narrow ? near.slice(0, 7) : near).filter(t => t !== topic && distance(points.get(t.id)!, box) < 7)
        const shift = old ? Math.hypot(x - old.x - (p.x - old.p.x), y - old.y - (p.y - old.p.y)) : 0
        box.cost = cost + gap * .58 + clashes.length * 38 + (old?.mode === mode ? -16 : 0) + Math.min(30, shift * .2)
        options.push(box)
      }
      // The opening mobile angle pairs the two vision topics with two examples above
      // and two below. The positions travel with their vertices as the sphere turns.
      if (narrow && first > 0) {
        const low = -68 * first
        if (topic.id === 'learning') add(p.x - bw / 2, p.y + 15, 'intro-centre', low)
        if (['vision', 'multimodal'].includes(topic.id)) add(p.x + sign * w * .108 - bw / 2, p.y + 7, 'intro-vision', low)
        if (['navigation', 'diffusion', 'compression', 'few-shot'].includes(topic.id)) {
          const bottom = dy > 0
          const jitter = bottom ? 8 : -6
          add(p.x + (sign > 0 ? 12 : -12 - bw), p.y + jitter - bh / 2, 'intro-edge', low, sign > 0 ? 'right' : 'left')
          add(p.x + sign * w * .115 - bw / 2, bottom ? p.y + 8 : p.y - bh - 8, 'intro-outer', low + 15)
        }
      }
      for (const s of [sign, -sign]) {
        const offset = s > 0 ? 10 : -bw - 10
        const baseCost = (s === sign ? 0 : 30) + (centre ? 12 : 0)
        for (const step of [0, 1, -1, 2, -2]) {
          add(p.x + offset, p.y - bh / 2 + step * 23, 's' + s + '-' + step, baseCost + Math.abs(step) * 13, s > 0 ? 'right' : 'left')
        }
      }
      for (const s of [dy < 0 ? -1 : 1, dy < 0 ? 1 : -1]) {
        const spacing = Math.max(4, 12 - (bh - sizes.get(topic.id)!.textHeight) / 2)
        const top = s < 0 ? p.y - bh - spacing : p.y + spacing
        for (const amount of [0, .35, -.35]) {
          const cost = (centre ? 0 : 11) + Math.abs(amount) * 22 + (s === 1 && dy < 0 || s === -1 && dy >= 0 ? 5 : 0)
          add(p.x - bw / 2 + bw * amount, top, 'v' + s + '-' + amount, cost)
        }
      }
      const best = options.sort((a, b) => a.cost - b.cost)[0]
      if (best && best.cost < 53) labels.push(best)
      if (labels.length === (narrow ? 7 : 11)) break
    }
    return labels
  }
  // After a selection the three related topics fan out around the central example.
  // Each callout has its own pin and an unobstructed stem, even if the original
  // point is on the far side. Returning restores the previous spatial view.

  function neighbours(chosen: SphereTopic): Label[] {
    const { w, h, cx, cy, r, narrow } = view
    const near = chosen.related.map(id => byId.get(id)!)
    const edge = h * .49 + detail.offsetHeight / 2
    const top = h * .49 - detail.offsetHeight / 2
    const slots = narrow
      ? [[cx, top * .37], [w * .24, edge + (h - edge) * .65], [w * .76, edge + (h - edge) * .65]]
      : [[cx, h * .085], [cx - .37 * w, h * .786], [cx + .37 * w, h * .786]]
    const arrangements = [[0, 1, 2], [0, 2, 1], [1, 2, 0], [1, 0, 2], [2, 0, 1], [2, 1, 0]]
    const placements = arrangements.map(order => {
      let length = 0
      const labels = near.map((topic, i) => {
        const slotIndex = order[i]
        const [mx, my] = slots[slotIndex]
        const original = points.get(topic.id)!
        const { bw, bh } = sizes.get(topic.id)!
        const left = slotIndex === 1
        let x = clip(mx - bw / 2, 7, w - bw - 7)
        let y = clip(my - bh / 2, 4, h - bh - 9)
        const p = { x: cx, y: y + bh + 12 }
        if (slotIndex === 0) {
          p.y = Math.min(top - 9, Math.max(cy - r * .83, p.y))
        } else if (narrow) {
          p.x = mx
          p.y = Math.max(edge + 10, y - 11)
        } else {
          p.y = Math.max(edge + 19, cy + .69 * r)
          p.x = cx + (left ? -1 : 1) * Math.min(.65 * r, cx - bw - 34)
          x = left ? p.x - bw - 10 : p.x + 10
          y = Math.max(edge + 4, p.y - bh / 2)
        }
        length += Math.hypot(mx - original.x, my - original.y)
        return { topic, p, x, y, bw, bh, align: slotIndex === 0 || narrow ? 'centre' : left ? 'left' : 'right' }
      })
      return { length, labels }
    })
    return placements.sort((a, b) => a.length - b.length)[0].labels
  }

  function render() {
    if (!view || !topicList.hidden) return
    const m = rotation(pose)
    points = new Map(topics.map(t => [t.id, project(m, t.base, view)]))
    const opening = chosen && motion?.type === 'orient'
    const stable = lastPose === pose && lastLabels.length && (!hover || lastLabels.some(label => label.topic === hover))
    const labels = opening ? [] : chosen ? neighbours(chosen) : stable ? lastLabels : layout()
    lastPose = pose
    for (const [id, button] of buttons) {
      const label = labels.find(l => l.topic.id === id)
      button.hidden = !label
      if (!label) continue
      button.style.transform = 'translate3d(' + label.x.toFixed(1) + 'px,' + label.y.toFixed(1) + 'px,0)'
      button.dataset.side = label.align
      button.toggleAttribute('data-over', label.topic === hover)
      button.toggleAttribute('data-lit', !!chosen || !!hover?.related.includes(id))
    }
    paintScene(ctx, view, m, points, labels, hover, chosen)
    lastLabels = labels
  }

  function queue() {
    if (!frame) frame = requestAnimationFrame(tick)
  }

  function tick(now: number) {
    frame = 0
    if (motion?.type === 'orient') {
      const t = clip((now - motion.start) / motion.duration, 0, 1)
      pose = interpolate(motion.startPose, motion.endPose, t * t * (3 - 2 * t))
      if (t >= 1) {
        pose = motion.endPose
        motion = undefined
        lastLabels = []
        if (chosen) reveal()
      }
    } else if (motion?.type === 'glide') {
      const dt = clip(now - lastT, 0, 34)
      const damp = Math.exp(-dt / 135)
      pose = turn(pose, motion.vx * dt, motion.vy * dt)
      motion.vx *= damp
      motion.vy *= damp
      if (Math.hypot(motion.vx, motion.vy) < .000055) motion = undefined
    }
    lastT = now
    render()
    if (motion) queue()
  }

  function clearSelection() {
    motion = undefined
    hover = undefined
    chosen = undefined
    field.style.cursor = ''
    detail.hidden = true
    lastLabels = []
    updateHint()
  }

  function orient(target: number[], duration = 480) {
    motion = undefined
    if (reduce.matches || Math.abs(dot(target, pose)) > .9999) {
      pose = target
      if (chosen) reveal()
      render()
    } else {
      motion = { type: 'orient', start: performance.now(), startPose: pose, endPose: target, duration }
      queue()
    }
  }

  function reveal() {
    if (!chosen) return
    detail.style.setProperty('--accent', chosen.colour)
    el('.orb-detail h4').textContent = chosen.name
    el('.orb-detail p').textContent = chosen.detail
    detail.hidden = false
    status.textContent = chosen.name + '. ' + chosen.detail + ' Related topics include ' + chosen.related.map(id => byId.get(id)!.name).join(', ') + '.'
    updateHint()
    if (document.activeElement === field) close.focus({ preventScroll: true })
  }

  function selectTopic(t: SphereTopic) {
    if (!topicList.hidden) setIndex(false)
    if (!returnTo) returnTo = pose
    clearSelection()
    chosen = t
    field.focus({ preventScroll: true })
    orient(facing(pose, t.base))
  }

  function exitTopic() {
    field.focus({ preventScroll: true })
    clearSelection()
    const prev = returnTo || pose
    returnTo = undefined
    status.textContent = 'Topic view closed.'
    orient(prev, 375)
  }

  function home() {
    if (!topicList.hidden) setIndex(false)
    if (field.contains(document.activeElement)) field.focus({ preventScroll: true })
    clearSelection()
    returnTo = undefined
    status.textContent = 'Starting view restored.'
    orient(identity, 440)
  }

  function setIndex(open: boolean) {
    if (motion?.type === 'orient') {
      pose = motion.endPose
      if (chosen) reveal()
    }
    motion = undefined
    hover = undefined
    topicList.hidden = !open
    field.hidden = open
    browse.setAttribute('aria-expanded', String(open))
    updateHint()
    if (open) {
      topicList.scrollTop = 0
      topicList.querySelector('button')!.focus({ preventScroll: true })
    } else {
      browse.focus({ preventScroll: true })
      resize()
    }
  }

  function enlarge(open: boolean) {
    if (open === dialog.open) return
    if (open) {
      slot.style.height = container.getBoundingClientRect().height + 'px'
      container.replaceWith(slot)
      dialog.append(container)
      container.classList.add('orb-expanded')
      dialog.showModal()
    } else {
      dialog.close()
      slot.replaceWith(container)
      container.classList.remove('orb-expanded')
    }
    expand.title = open ? 'Restore size' : 'Expand sphere'
    expand.setAttribute('aria-label', expand.title)
    expand.focus({ preventScroll: true })
    resize()
  }
  browse.addEventListener('click', () => setIndex(topicList.hidden))
  reset.addEventListener('click', home)
  expand.addEventListener('click', () => enlarge(!dialog.open))
  close.addEventListener('click', exitTopic)
  dialog.addEventListener('cancel', e => { e.preventDefault(); enlarge(false) })
  dialog.addEventListener('click', e => { if (e.target === dialog) enlarge(false) })
  topicList.addEventListener('click', e => {
    const id = (e.target as Element).closest<HTMLElement>('[data-find]')?.dataset.find
    if (id) selectTopic(byId.get(id)!)
  })
  container.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (e.key === 'Escape') {
      if (!topicList.hidden) setIndex(false)
      else if (chosen) exitTopic()
      else if (dialog.open) enlarge(false)
      else return
    } else if (e.key === 'Home' && topicList.hidden) home()
    else if (stepKey[e.key] && field.contains(e.target as Node)) {
      const next = motion?.type === 'orient' ? motion.endPose : pose
      clearSelection()
      returnTo = undefined
      field.focus({ preventScroll: true })
      orient(turn(next, ...stepKey[e.key]), 238)
    } else return
    e.preventDefault()
  })

  function hit(e: MouseEvent) {
    const label = (e.target as Element).closest<HTMLElement>('[data-topic]')
    if (label) return byId.get(label.dataset.topic!)
    if ((e.target as Element).closest('.orb-detail')) return undefined
    const box = field.getBoundingClientRect()
    let found: SphereTopic | undefined
    let nearest = 'pointerType' in e && e.pointerType === 'touch' ? 19 : 13
    const targets = chosen ? lastLabels : topics.map(topic => ({ topic, p: points.get(topic.id)! })).filter(target => target.p.z >= .09)
    for (const { topic: t, p } of targets) {
      const dist = Math.hypot(p.x - e.clientX + box.x, p.y - e.clientY + box.y)
      if (dist < nearest) { found = t; nearest = dist }
    }
    return found
  }

  function highlight(t: SphereTopic | undefined) {
    if (hover === t) return
    hover = t
    field.style.cursor = hover ? 'pointer' : ''
    queue()
  }
  field.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary || (e.target as Element).closest('.orb-close')) return
    blockClick = false
    if (motion?.type === 'glide') motion = undefined
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, time: e.timeStamp, vx: 0, vy: 0, moving: false }
  })
  field.addEventListener('pointermove', e => {
    if (!drag) {
      if (e.pointerType === 'mouse' && !motion && e.buttons === 0) highlight(hit(e))
      return
    }
    if (drag.id !== e.pointerId) return
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y
    if (!drag.moving) {
      if (Math.hypot(dx, dy) < 5) return
      clearSelection()
      returnTo = undefined
      blockClick = drag.moving = true
      field.classList.add('orb-turning')
      field.style.cursor = ''
      field.setPointerCapture(e.pointerId)
      field.focus({ preventScroll: true })
    }
    const gain = 1.14 / view.r
    const dt = Math.max(8, e.timeStamp - drag.time)
    pose = turn(pose, dx * gain, dy * gain)
    drag.vx = clip(dx * gain / dt, -.009, .009) * .58 + drag.vx * .42
    drag.vy = clip(dy * gain / dt, -.009, .009) * .58 + drag.vy * .42
    drag.time = e.timeStamp
    drag.x = e.clientX
    drag.y = e.clientY
    queue()
  })

  function finish(e: PointerEvent) {
    // A touch that starts on a label transfers implicit capture to the field.
    // Its old target can emit a bubbling loss event while the drag is still active.
    if (e.type === 'lostpointercapture' && e.target !== field) return
    if (!drag || e.pointerId !== drag.id) return
    if (drag.moving && e.type === 'pointerup' && !reduce.matches && e.timeStamp - drag.time < 70) {
      motion = { type: 'glide', vx: drag.vx, vy: drag.vy }
      lastT = performance.now()
      queue()
    }
    field.classList.remove('orb-turning')
    drag = undefined
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) field.addEventListener(type, finish)
  field.addEventListener('pointerleave', e => {
    if (!drag?.moving) {
      drag = undefined
      highlight(undefined)
    }
  })
  field.addEventListener('click', e => {
    if (blockClick && e.detail !== 0 || (e.target as Element).closest('.orb-detail')) return
    const topic = hit(e)
    if (topic) selectTopic(topic)
    else if (chosen) exitTopic()
  })
  field.addEventListener('focusin', e => {
    const target = e.target as HTMLElement
    if (target.dataset.topic && target.matches(':focus-visible')) highlight(byId.get(target.dataset.topic))
  })
  field.addEventListener('focusout', () => highlight(undefined))
  container.classList.add('orb-ready')
  updateHint()
  resize()
  new ResizeObserver(resize).observe(field)
  document.fonts.ready.then(resize)
}
