const TAU = Math.PI * 2

// Draw the fixed aperture, two independently gimballed hoops and a field
// of stars. The camera moves along the local z-axis of the compass.
export function drawPassage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  x: number,
  y: number,
  r: number,
  t: number,
  stage: number,
) {
  ctx.clearRect(0, 0, w, h)
  if (t <= 0 || t >= 1) return
  const presence = Math.min(1, t * 6, (1 - t) * 6)
  const size = Math.min(w, h)
  ctx.save()
  ctx.translate(x, y)
  ctx.globalAlpha = presence
  const sky = ctx.createRadialGradient(0, 0, r * 0.72, 0, 0, r + size * 0.36)
  sky.addColorStop(0, 'rgba(149,191,255,0)')
  sky.addColorStop(0.35, 'rgba(169,217,255,.32)')
  sky.addColorStop(1, 'rgba(162,132,198,0)')
  ctx.fillStyle = sky
  ctx.fillRect(-x, -y, w, h)
  for (let i = 1; i < 275; i++) {
    const a = i * 2.39996 + t * 0.36
    const z = (i * 0.618034 + 1 - t * 0.83) % 1
    const distance = (size * (0.085 + (0.41 * ((i * 17) % 67)) / 67)) / (z + 0.038)
    const dx = Math.cos(a),
      dy = Math.sin(a)
    const streak = 1 + Math.pow(1 - z, 5) * size * 0.055
    ctx.globalAlpha = presence * Math.sin(z * Math.PI) * 0.9
    ctx.strokeStyle = i % 3 ? '#ffe3a8' : '#d5f1ff'
    ctx.lineWidth = 0.4 + (i % 5) * 0.27
    ctx.beginPath()
    ctx.moveTo(distance * dx, distance * dy)
    ctx.lineTo((distance + streak) * dx, (distance + streak) * dy)
    ctx.stroke()
  }
  ctx.globalAlpha = presence
  if (r < 3) {
    ctx.restore()
    return
  }
  const spin = (stage % 2 ? 1 : -1) * t * 1.85
  const gold = ctx.createLinearGradient(-r, -r, r, r)
  for (const [i, color] of [
    '#613623',
    '#ffe5a3',
    '#bb803b',
    '#fff7c7',
    '#a86824',
    '#ffe6a9',
    '#614337',
  ].entries())
    gold.addColorStop(i / 6, color)
  function hoop(tilt: number, axis: number, radius: number, thickness: number) {
    const c = Math.cos(tilt),
      s = Math.sin(tilt)
    ctx.save()
    ctx.rotate(axis)
    ctx.beginPath()
    for (let k = 0; k <= 160; k++) {
      const a = (k / 160) * TAU
      const depth = Math.sin(a) * s
      const lens = radius / (1 - depth * 0.34)
      ctx.lineTo(Math.cos(a) * lens, Math.sin(a) * c * lens)
    }
    ctx.closePath()
    ctx.strokeStyle = '#261c37'
    ctx.lineWidth = thickness + 2
    ctx.stroke()
    ctx.strokeStyle = gold
    ctx.lineWidth = thickness
    ctx.stroke()
    ctx.restore()
  }
  const band = Math.max(2, r * 0.035)
  const tilt = Math.sin(t * Math.PI)
  hoop(1.26 * tilt, spin + 0.4, r * 1.23, band * 0.43)
  hoop(0.96 * tilt, -spin + 0.8, r * 1.14, band * 0.34)
  ctx.shadowColor = '#94dcff'
  ctx.shadowBlur = 16
  hoop(0, 0, r, band)
  ctx.shadowBlur = 0
  hoop(0, 0, r * 1.08, band * 0.24)
  ctx.rotate(spin)
  for (let i = 0; i < 120; i++) {
    ctx.rotate(TAU / 120)
    ctx.fillStyle = i % 5 ? '#ffe1a0' : '#fff4db'
    ctx.fillRect(-0.8, r * 1.025, 1.6, r * (i % 5 ? 0.022 : 0.051))
    if (i % 15 === 0) {
      ctx.beginPath()
      ctx.moveTo(0, r * 0.9)
      ctx.lineTo(band, r)
      ctx.lineTo(0, r * 1.18)
      ctx.lineTo(-band, r)
      ctx.closePath()
      ctx.fillStyle = gold
      ctx.fill()
      ctx.fillStyle = '#a0edff'
      ctx.beginPath()
      ctx.arc(0, r, band * 0.38, 0, TAU)
      ctx.fill()
    }
  }
  ctx.restore()
}
