// A static surface sampled at regular intervals. Only redraw when its bounds change.
export function drawWave(canvas: HTMLCanvasElement) {
  const { clientWidth: width, clientHeight: height } = canvas
  const scale = Math.min(devicePixelRatio, 2)
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  const pen = canvas.getContext('2d')!
  pen.scale(scale, scale)
  const narrow = width <= 700
  const step = narrow ? 5.2 : 7.6
  const rows = narrow ? 25 : 55

  for (let row = 0; row < rows; row++) {
    const depth = row / (rows - 1)
    const fade = Math.sin(Math.PI * depth) ** 0.7
    pen.fillStyle = `rgba(43, 109, 228, ${0.04 + 0.5 * fade})`
    pen.beginPath()
    for (let i = -6; i < width / step + 6; i++) {
      const x = step * (i + 10 * depth - 5)
      const phase = (x / width) * (narrow ? 7.5 : 12.4)
      const crest = 0.19 * Math.sin(phase + depth * 2.1 - 1.65)
      const ripple = 0.07 * Math.cos(phase * 1.75 - depth * 2.6)
      const y = height * ((narrow ? 0.6 : 0.31) + depth * 0.46 + crest + ripple)
      const radius = (narrow ? 0.63 : 0.84) * (0.73 + 0.7 * depth)
      pen.moveTo(x + radius, y)
      pen.arc(x, y, radius, 0, 2 * Math.PI)
    }
    pen.fill()
  }
}
