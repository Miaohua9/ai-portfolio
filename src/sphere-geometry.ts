import { groups, topics as definitions } from './sphere-topics'

type Context = CanvasRenderingContext2D
type Paint = string | CanvasGradient | null
export type Position = { x: number, y: number }
export type Rect = Position & { bw: number, bh: number }
export type Bounds = { w: number, h: number, cx: number, cy: number, r: number, narrow: boolean }
export type View = Bounds & { base: HTMLCanvasElement }
export type Projected = Position & { z: number }
export type Label = Rect & { topic: SphereTopic, p: Position, align: string, mode?: string }

export const distance = (p: Position, b: Rect) =>
  Math.hypot(p.x - clip(p.x, b.x, b.x + b.bw), p.y - clip(p.y, b.y, b.y + b.bh))

// Positive z points toward the camera. Project the silhouette at exactly one radius.
const tau = Math.PI * 2
export const clip = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))

function unit(a: number[]) {
  const length = Math.hypot(...a)
  return a.map(x => x / length)
}
export const dot = (a: number[], b: number[]) => a.reduce((sum, x, i) => sum + x * b[i], 0)
export const identity = [0, 0, 0, 1]
const product = ([a, b, c, d]: number[], [e, f, g, h]: number[]) => [
  d * e + a * h + b * g - c * f, d * f - a * g + b * h + c * e, d * g + a * f - b * e + c * h, d * h - a * e - b * f - c * g,
]

export function turn(pose: number[], dx: number, dy: number) {
  const angle = Math.hypot(dx, dy)
  if (angle < 1e-8) return pose
  const scale = Math.sin(angle / 2) / angle
  return unit(product([-dy * scale, dx * scale, 0, Math.cos(angle / 2)], pose))
}

export function facing(pose: number[], v: number[]) {
  const [x, y, z] = transform(rotation(pose), v)
  const delta = z < -.999999 ? [0, 1, 0, 0] : unit([y, -x, 0, 1 + z])
  return unit(product(delta, pose))
}

export function interpolate(a: number[], b: number[], t: number) {
  const direction = dot(a, b) < 0 ? -1 : 1
  return unit(a.map((x, i) => x * (1 - t) + b[i] * t * direction))
}

export function rotation([x, y, z, w]: number[]) {
  return [
    1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w),
    2 * (x * y + z * w), 1 - 2 * (z * z + x * x), 2 * (y * z - x * w),
    2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (y * y + x * x),
  ]
}

function transform(m: number[], [x, y, z]: number[]) {
  return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z]
}
const camera = 5.8
const focal = Math.sqrt(camera * camera - 1)
const point = (lat: number, lon: number) => [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)]

function arc(a: number[], b: number[]) {
  const angle = Math.acos(clip(dot(a, b), -1, 1))
  const steps = Math.ceil(angle * 21)
  // Geodesic interpolation, with a gentle lift at the midpoint of each connection.
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps, lift = 1 + .075 * Math.sin(t * Math.PI)
    return a.map((value, j) => (value * Math.sin((1 - t) * angle) + b[j] * Math.sin(t * angle)) * lift / Math.sin(angle))
  })
}

// Keep render state separate from the published topic data.
export const topics = definitions.map(topic => ({
  ...topic,
  base: unit(topic.position),
  colour: groups[topic.group].colour,
}))
export type SphereTopic = (typeof topics)[number]
export const byId = new Map(topics.map(topic => [topic.id, topic]))
const pairs = new Map<string, { a: SphereTopic, b: SphereTopic, path: number[][] }>()
for (const a of topics) for (const id of a.related) {
  const b = byId.get(id)!
  const key = [a.id, b.id].sort().join('-')
  if (!pairs.has(key)) pairs.set(key, { a, b, path: arc(a.base, b.base) })
}
let seed = 912011

function random() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return seed / 4294967296
}
const stars = Array.from({ length: 172 }, () => [random(), random(), random()])
const mesh: number[] = []
for (let i = 1; i < 86; i++) {
  const lat = (i / 86 - .5) * Math.PI, falloff = Math.cos(lat)
  const n = Math.ceil(157 * falloff)
  for (let j = 0; j < n; j++) {
    const lon = (j + i * .19) * tau / n
    const offset = (.101 * Math.sin(3 * lon + 2.3 * lat) + .08 * Math.cos(lon - 5 * lat)) * falloff
    mesh.push(...point(lat + offset, lon - .58 * lat), .57 + .43 * random())
  }
}
const ribbons: { path: number[][], opacity: number }[] = []

function ribbonSet(count: number, tilt: number, phase: number, bend: number, opacity: number) {
  const m = rotation([0, 0, Math.sin(tilt / 2), Math.cos(tilt / 2)])
  for (let j = 0; j < count; j++) {
    const f = j / (count - 1) - .5
    const path = []
    for (let k = 0; k <= 164; k++) {
      const t = k * tau / 164
      const a = bend * Math.cos(t * 2 + phase) + .18 * Math.sin(t - phase) + f * (.36 + .28 * Math.sin(t * 3 + phase))
      path.push(transform(m, point(a, t)))
    }
    ribbons.push({ path, opacity: opacity * (.9 + .30 * Math.sin(f * 5)) })
  }
}
ribbonSet(19, -.48, 1.5, .245, .355)
ribbonSet(13, .96, 2.5, .21, .186)
const orbits = [[1.26, .54, -.46], [1.125, .805, .97]]
const skyColours = ['#60f2eb', '#54defb', '#56c2ff', '#569fff', '#8c9dff', '#ad9bff']

function circle(ctx: Context, x: number, y: number, r: number, fill: Paint, stroke?: Paint, width = 1) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, tau)
  if (fill) { ctx.fillStyle = fill; ctx.fill() }
  if (stroke) { ctx.lineWidth = width; ctx.strokeStyle = stroke; ctx.stroke() }
}

function gradient(ctx: Context, x: number, y: number, r: number, stops: [number, string][]) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  for (const [offset, col] of stops) g.addColorStop(offset, col)
  return g
}

function ramp(ctx: Context, cx: number, cy: number, r: number) {
  const g = ctx.createLinearGradient(cx - r * .35, cy - r, cx + r * .32, cy + r)
  skyColours.forEach((c, i) => g.addColorStop(i / (skyColours.length - 1), c))
  return g
}
// Static lighting and distant orbital paths are drawn once per size.

export function backdrop(view: Bounds, ratio: number) {
  const { w, h, cx, cy, r } = view
  const surface = document.createElement('canvas')
  surface.width = Math.round(w * ratio)
  surface.height = Math.round(h * ratio)
  const ctx = surface.getContext('2d')!
  ctx.scale(ratio, ratio)
  for (const [sx, sy, k] of stars) {
    ctx.globalAlpha = .07 + .36 * k
    circle(ctx, w * sx, h * sy, .4 + .47 * k, '#9ad6ff')
  }
  ctx.globalAlpha = 1
  circle(ctx, cx, cy, r * 1.36, gradient(ctx, cx, cy, r * 1.36, [[0, '#1e7ac62a'], [.61, '#1987e95e'], [.75, '#147bfd38'], [1, '#075ab400']]))
  const spectrum = ramp(ctx, cx, cy, r)
  for (const [rx, ry, a] of orbits) {
    ctx.beginPath()
    ctx.ellipse(cx, cy, rx * r, ry * r, a, 0, tau)
    ctx.strokeStyle = spectrum
    ctx.lineWidth = .72
    ctx.globalAlpha = .44
    ctx.stroke()
    for (const t of [0, Math.PI, Math.PI - .31]) {
      const dx = rx * r * Math.cos(t), dy = ry * r * Math.sin(t)
      const x = cx + dx * Math.cos(a) - dy * Math.sin(a), y = cy + dx * Math.sin(a) + dy * Math.cos(a)
      ctx.globalAlpha = .85
      circle(ctx, x, y, 6, gradient(ctx, x, y, 6, [[0, '#8edeffee'], [1, '#72ccff00']]))
      circle(ctx, x, y, 1.46, '#e9faff')
    }
  }
  ctx.globalAlpha = .55
  ctx.setLineDash([.8, 5.5])
  circle(ctx, cx, cy, r * 1.062, null, spectrum, .87)
  ctx.setLineDash([])
  ctx.globalAlpha = 1
  circle(ctx, cx, cy, r, gradient(ctx, cx, cy, r, [[0, '#092047'], [.47, '#0a2652'], [.77, '#0d3568'], [.955, '#125791'], [1, '#2980ab']]))
  circle(ctx, cx, cy, r, gradient(ctx, cx - .5 * r, cy - .74 * r, r * 1.43, [[0, '#15ecd529'], [.5, '#0a557920'], [1, '#151d6100']]))
  circle(ctx, cx, cy, r, gradient(ctx, cx + .54 * r, cy + .87 * r, r * 1.08, [[0, '#9c66ff57'], [1, '#4934bb00']]))
  ctx.globalAlpha = .74
  ctx.shadowColor = '#56dfff'
  ctx.shadowBlur = 6 * ratio
  circle(ctx, cx, cy, r, null, spectrum, 1.18)
  ctx.shadowBlur = 0
  return surface
}

export function project(m: number[], v: number[], view: Bounds): Projected {
  const [x, y, z] = transform(m, v)
  const f = view.r * focal / (camera - z)
  return { x: view.cx + x * f, y: view.cy + y * f, z }
}

function surfaceDots(ctx: Context, m: number[], { cx, cy, r }: Bounds) {
  const k = clip(r / 143, .69, 1.42)
  for (let i = 0; i < mesh.length; i += 4) {
    const x = mesh[i], y = mesh[i + 1], z = mesh[i + 2]
    const pz = m[6] * x + m[7] * y + m[8] * z
    if (pz < .12) continue
    const factor = focal / (camera - pz)
    const px = (m[0] * x + m[1] * y + m[2] * z) * factor
    const py = (m[3] * x + m[4] * y + m[5] * z) * factor
    const side = 1 - pz
    const size = k * (.94 + side * .38)
    ctx.globalAlpha = (.26 + side * .62) * mesh[i + 3]
    ctx.fillStyle = skyColours[clip(Math.floor((py + 1) * 3), 0, 5)]
    ctx.fillRect(cx + px * r - size * .5, cy + py * r - size * .5, size, size)
  }
  ctx.globalAlpha = 1
}
// Split each path at the viewer's horizon to reduce the brightness on the far side.

function path3d(ctx: Context, m: number[], path: number[][], view: Bounds, opacity: number, back: number) {
  let prev = false, lastX, lastY
  for (const [x, y, z] of path) {
    const depth = m[6] * x + m[7] * y + m[8] * z
    const scale = view.r * focal / (camera - depth)
    const px = view.cx + (m[0] * x + m[1] * y + m[2] * z) * scale
    const py = view.cy + (m[3] * x + m[4] * y + m[5] * z) * scale
    const near = depth > .14
    if (lastX === undefined || prev !== near) {
      if (lastX !== undefined) ctx.stroke()
      ctx.beginPath()
      ctx.globalAlpha = near ? opacity : back
      ctx.moveTo(lastX ?? px, lastY ?? py)
    }
    ctx.lineTo(px, py)
    lastX = px; lastY = py; prev = near
  }
  ctx.stroke()
}

function paintNode(ctx: Context, p: Position, color: string, k: number, lit: boolean, marked: boolean) {
  const { x, y } = p
  const size = k * (lit ? 5.5 : marked ? 4.0 : 2.25)
  const glow = size * 4.6
  circle(ctx, x, y, glow, gradient(ctx, x, y, glow, [[0, color + 'a6'], [.34, color + '52'], [1, color + '00']]))
  circle(ctx, x, y, size * 1.64, '#051e48aa', color + '70', .85)
  circle(ctx, x, y, size, color, lit ? '#ffffff' : color, .7)
  circle(ctx, x - size * .16, y - size * .16, size * .49, '#f6ffffdd')
  if (lit) circle(ctx, x, y, size * 2.17, null, color, 1.1)
}

function shadeLabels(ctx: Context, labels: Label[]) {
  // Ease the rim behind each line of text without a visible label box.
  for (const { x, y, bw, bh } of labels) {
    ctx.save()
    ctx.translate(x + bw / 2, y + bh / 2)
    ctx.scale(bw * .82, bh * .90)
    const veil = gradient(ctx, 0, 0, 1, [[0, '#041633ad'], [.49, '#04163386'], [.79, '#0416331f'], [1, '#04163300']])
    circle(ctx, 0, 0, 1, veil)
    ctx.restore()
  }
}

export function paintScene(ctx: Context, view: View, m: number[], points: Map<string, Projected>,
  labels: Label[], hover?: SphereTopic, chosen?: SphereTopic) {
  const { w, h, cx, cy, r, base } = view
  ctx.clearRect(0, 0, w, h)
  ctx.drawImage(base, 0, 0, w, h)
  const spectrum = ramp(ctx, cx, cy, r)
  ctx.lineWidth = clip(r / 220, .53, 1.2)
  ctx.strokeStyle = spectrum
  for (const line of ribbons) path3d(ctx, m, line.path, view, line.opacity, .04)
  surfaceDots(ctx, m, view)
  const focused = chosen && labels.length === 3
  const active = focused ? null : chosen || hover
  const links = active ? new Set(active.related) : new Set<string>()
  for (const pair of pairs.values()) {
    const { a, b, path } = pair
    const emphasis = !!active && ((a === active && links.has(b.id)) || (b === active && links.has(a.id)))
    ctx.lineWidth = emphasis ? 1.65 : .88
    ctx.strokeStyle = emphasis ? '#aef8ff' : '#a2d9ff'
    const opacity = emphasis ? .94 : (active || focused) ? .14 : .43
    path3d(ctx, m, path, view, opacity, emphasis ? .38 : .053)
  }
  ctx.globalAlpha = 1
  shadeLabels(ctx, labels)
  const visible = new Set(labels.map(l => l.topic.id))
  const k = clip(r / 150, .84, 1.25)
  if (focused) {
    for (const { topic, p } of labels) {
      const tint = topic.colour
      const across = p.x - cx
      const edge = ctx.createLinearGradient(cx, cy, p.x, p.y)
      edge.addColorStop(0, chosen.colour)
      edge.addColorStop(1, tint)
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.quadraticCurveTo(cx + across * .84, cy + (p.y - cy) * .41, p.x, p.y)
      ctx.lineWidth = 1.65
      ctx.strokeStyle = edge
      ctx.globalAlpha = .92
      ctx.stroke()
      ctx.globalAlpha = 1
      paintNode(ctx, p, tint, k * .85, true, true)
    }
    return
  }
  for (const t of topics) {
    const p = points.get(t.id)!
    if (p.z < .1 && !visible.has(t.id)) {
      ctx.globalAlpha = .31
      circle(ctx, p.x, p.y, k * 2.1, t.colour)
      ctx.globalAlpha = 1
    }
  }
  for (const box of labels) {
    const { topic, p, x, y, bw, bh } = box
    const qx = clip(p.x, x + 2, x + bw - 2), qy = clip(p.y, y + 6, y + bh - 6)
    if (Math.hypot(qx - p.x, qy - p.y) < 16) continue
    ctx.beginPath()
    ctx.moveTo(p.x, p.y)
    ctx.lineTo(qx, qy)
    ctx.lineWidth = .86
    ctx.strokeStyle = topic.colour
    ctx.globalAlpha = .7
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  for (const t of topics) {
    const p = points.get(t.id)!
    if (p.z < .1 && !visible.has(t.id)) continue
    const shown = visible.has(t.id)
    const lit = t === active || links.has(t.id)
    if (!shown && labels.some(label => distance(p, label) < 9)) continue
    ctx.globalAlpha = lit || shown ? 1 : .5
    paintNode(ctx, p, t.colour, k, lit, shown)
  }
  ctx.globalAlpha = 1
}
