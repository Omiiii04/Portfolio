type Point = [number, number]
const clamp = (x: number) => Math.max(0, Math.min(1, x))
const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const tau = 2 * Math.PI

// The plane is folded from four triangles. Bank in 3D around the fuselage,
// then project into screen space using the tangent to the flight path.
function plane(ctx: CanvasRenderingContext2D, span: number, heading: number, roll: number) {
  const vertex = (x: number, y: number, z: number): Point => {
    const depth = y * Math.sin(roll) + z * Math.cos(roll)
    const k = span / (1 - depth * 0.34)
    return [x * k, (y * Math.cos(roll) - z * Math.sin(roll)) * k]
  }
  const nose = vertex(0.64, 0, 0)
  const keel = vertex(-0.39, 0, -0.31)
  const foldL = vertex(-0.36, -0.065, 0),
    foldR = vertex(-0.36, 0.065, 0)
  const left = vertex(-0.56, -0.55, 0.055),
    right = vertex(-0.56, 0.55, 0.055)
  ctx.save()
  ctx.rotate(heading)
  ctx.lineWidth = Math.max(0.5, span * 0.009)
  ctx.strokeStyle = 'rgba(22,49,78,.63)'
  ctx.lineJoin = 'round'
  function face(a: Point, b: Point, c: Point, fill: string) {
    ctx.beginPath()
    ctx.moveTo(...a)
    ctx.lineTo(...b)
    ctx.lineTo(...c)
    ctx.closePath()
    ctx.fillStyle = fill
    ctx.fill()
    ctx.stroke()
  }
  face(keel, foldL, nose, '#758bab')
  face(left, foldL, nose, '#fffdf1')
  face(keel, foldR, nose, '#f77a43')
  face(foldR, right, nose, '#d9e6f8')
  ctx.restore()
}

function flight(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  compact: boolean,
  launch: number,
  landing: number,
) {
  ctx.clearRect(0, 0, w, h)
  const beat = time % 1
  const passing = Math.sin(beat * Math.PI) ** 2
  // Each illustration has a different clear area for the plane to fly through.
  const stops = compact
    ? [
        [0.35, launch],
        [0.8, 0.16],
        [0.21, 0.25],
        [0.77, 0.26],
        [0.24, 0.22],
        [0.22, landing],
      ]
    : [
        [0.64, 0.305],
        [0.72, 0.265],
        [0.59, 0.41],
        [0.87, 0.39],
        [0.57, 0.28],
        [0.6, 0.38],
      ]
  function path(t: number): Point {
    if (t < 0) {
      // A looping contrail leads from the hilltop to the opening position.
      const [x, y] = stops[0],
        size = Math.min(w * 0.18, h * 0.31) * (compact ? 1.65 : 1)
      const u = -t * 2.5
      return [
        w * x + size * (u * 0.86 + Math.sin(u * tau) * 0.265),
        h * y + size * (0.66 * u + Math.sin(u * tau * 1.14) * 0.21),
      ]
    }
    const i = Math.min(4, Math.floor(t)),
      f = t - i
    const [x, y] = stops[i],
      [x1, y1] = stops[i + 1]
    const sway = Math.sin(f * Math.PI)
    return [
      (x + (x1 - x) * f - Math.sin(tau * f) * (0.105 + 0.085 * sway)) * w,
      (y + (y1 - y) * f + (0.22 - 0.09 * Math.cos(tau * f)) * sway - 0.13 * Math.sin(tau * f)) * h,
    ]
  }
  const [x, y] = path(time)
  const [x1, y1] = path(time + 0.001)
  const a = Math.atan2(y1 - y, x1 - x)
  const readable = Math.max(0.12, 1 - ease((time - 0.25) / 0.55))
  const sz = Math.min(w, h) * (compact ? 0.122 : 0.094) * (readable * 0.64 + 0.36 + passing * 0.93)
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineWidth = compact ? 1.45 : 1.9
  ctx.setLineDash([5, 7])
  ctx.beginPath()
  const tail = 0.09 + 0.24 * (1 - ease(time / 0.34))
  for (let i = 0; i <= 130; i++) {
    const [px, py] = path(time - tail * (1 - i / 130))
    if (!i) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.strokeStyle = time < 0.36 ? 'rgba(19,57,83,.56)' : 'rgba(255,251,218,.71)'
  ctx.stroke()
  ctx.setLineDash([])
  ctx.translate(x, y)
  plane(ctx, sz, a, 0.65 + 0.56 * Math.sin(time * tau))
  ctx.restore()

  // Project windborne flecks along the depth axis as a scene opens.
  if (passing < 0.02) return
  ctx.save()
  for (let i = 1; i < 68; i++) {
    const seed = (Math.sin(i * 173.3) + 1) * 0.5
    const depth = (seed + time * 0.82) % 1
    const theta = i * 2.4 + time * 0.66
    const radius = 0.09 + 0.92 * depth * depth
    const px = w * (0.63 + radius * Math.cos(theta)),
      py = h * (0.48 + radius * Math.sin(theta))
    const size = depth * depth * (compact ? 6 : 11)
    ctx.globalAlpha = passing * Math.sin(depth * Math.PI) * 0.9
    const chapter = Math.floor(time)
    ctx.fillStyle = i % 3 ? '#fff6d5' : '#ffae58'
    ctx.beginPath()
    if (chapter === 1 && i % 3 === 0) {
      // Paper fragments tumble into the archive.
      ctx.save()
      ctx.translate(px, py)
      ctx.rotate(theta + depth * 7)
      ctx.fillStyle = '#fff0ca'
      ctx.rect(-size, -size * 0.7, size * 2, size * 1.4)
      ctx.restore()
    } else if (chapter === 2 || chapter === 4) {
      // Traffic becomes streaks of light. The last flight trails stars.
      ctx.ellipse(
        px,
        py,
        size * (chapter === 2 ? 4 : 2.6),
        size * 0.11,
        chapter === 2 ? theta : -0.62,
        0,
        tau,
      )
    } else ctx.ellipse(px, py, size, size * 0.24, theta + depth * 5, 0, tau)
    ctx.fill()
  }
  ctx.restore()
}

export function playStory(root: HTMLElement, change: (index: number) => void) {
  const frames = Array.from(root.querySelectorAll<HTMLElement>('.frame'))
  const art = frames.map((f) => f.querySelector<HTMLElement>('.art')!)
  const lines = frames.map((f) => f.querySelector<HTMLElement>('.narration')!)
  const canvas = root.querySelector<HTMLCanvasElement>('canvas')!
  const ctx = canvas.getContext('2d')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let settled = 0,
    timer = 0,
    touching = false,
    reading = false
  let starts: number[] = [],
    w = 0,
    h = 0,
    raf = 0,
    last = -1,
    compact = false,
    launch = 0.5,
    landing = 0.58
  const end = frames.length - 1
  function render() {
    raf = 0
    const y = Math.max(0, scrollY)
    let i = 0
    while (i < end - 1 && y >= starts[i + 1]) i++
    const ratio = clamp((y - starts[i]) / Math.max(starts[i + 1] - starts[i], 1))
    const pos = i + ratio
    const current = Math.round(pos)
    if (Math.abs(scrollY - starts[current]) < 1) settled = current
    const still = reduce.matches
    if (current !== last) {
      root.dataset.chapter = String(current)
      last = current
      change(current)
    }
    root.style.setProperty('--progress', String(pos / end))
    if (reading) return
    const wipe = ease((ratio - 0.19) / 0.59)
    for (let j = 0; j <= end; j++) {
      const layer = art[j]
      const onTop = j === i + 1
      const visible = still ? j === current : (j === i && wipe < 1) || (onTop && wipe > 0)
      layer.style.visibility = visible ? 'visible' : 'hidden'
      layer.style.position = visible ? 'fixed' : 'absolute'
      if (visible) {
        // A soft iris opens at the next chapter's focal point.
        const mask =
          still || !onTop || wipe === 1
            ? 'none'
            : 'radial-gradient(circle at ' +
              (compact ? '58% 34%' : '72% 46%') +
              ',black ' +
              (wipe * 1.26 - 0.24) * Math.hypot(w, h) +
              'px,transparent ' +
              wipe * 1.26 * Math.hypot(w, h) +
              'px)'
        layer.style.maskImage = mask
        layer.style.opacity = String(still || !onTop ? 1 : ease(wipe * 3))
      }
      const distance = Math.abs(pos - j)
      const alpha = still ? Number(j === current) : 1 - ease((distance - 0.12) / 0.33)
      lines[j].style.opacity = String(alpha)
      lines[j].style.visibility = alpha < 0.01 ? 'hidden' : 'visible'
      lines[j].style.transform =
        'translate3d(0,' +
        (y - starts[j] + (still ? 0 : (j - pos) * h * (compact ? 0.17 : 0.33))) +
        'px,0)'
    }
    if (ctx) {
      if (still) ctx.clearRect(0, 0, w, h)
      else flight(ctx, w, h, pos, compact, launch, landing)
    }
  }
  function measure() {
    w = innerWidth
    h = innerHeight
    compact = matchMedia('(max-width:760px) and (orientation:portrait), (max-aspect-ratio: 4/5)').matches
    const atRest = starts.length > 0 && !touching && Math.abs(scrollY - starts[settled]) < 1
    const dpr = Math.min(devicePixelRatio, 1.8)
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
    starts = frames.map((el) => el.offsetTop)
    const textBottom = (index: number) => {
      const block = lines[index].querySelector<HTMLElement>('.lines')!
      return (block.offsetTop + block.offsetHeight) / h
    }
    launch = Math.max(0.505, textBottom(0) + 0.075)
    landing = Math.max(0.6, textBottom(end) + 0.06)
    // Allow ordinary document scrolling at high zoom or very short heights.
    const tooTall = frames.some((frame) => frame.offsetHeight > h + 2)
    if (tooTall && !reading) {
      for (const layer of [...art, ...lines]) layer.removeAttribute('style')
      ctx?.clearRect(0, 0, w, h)
    }
    if (atRest && !reading && !tooTall && Math.abs(scrollY - starts[settled]) > 1)
      window.scrollTo({ top: starts[settled], behavior: 'instant' })
    reading = tooTall
    root.classList.toggle('reading', reading)
    render()
  }
  // Let browser momentum, anchors and the keyboard scroll normally. After
  // a short gesture, finish the turn instead of snapping back a wheel tick.
  function settle() {
    if (touching || reading || !starts.length) return
    const y = scrollY
    const delta = y - starts[settled]
    const nearest = starts.reduce(
      (best, start, j) => (Math.abs(start - y) < Math.abs(starts[best] - y) ? j : best),
      0,
    )
    const turn = nearest === settled && Math.abs(delta) > Math.min(48, h * 0.08)
    const target = turn ? Math.min(end, Math.max(0, settled + Math.sign(delta))) : nearest
    if (Math.abs(y - starts[target]) > 1)
      window.scrollTo({ top: starts[target], behavior: reduce.matches ? 'instant' : 'smooth' })
  }
  function request() {
    if (!raf) raf = requestAnimationFrame(render)
    window.clearTimeout(timer)
    timer = window.setTimeout(settle, 140)
  }
  function hold() {
    touching = true
  }
  function release() {
    touching = false
    request()
  }
  root.classList.add('playing')
  measure()
  const observer = new ResizeObserver(measure)
  observer.observe(root)
  lines.forEach((line) => observer.observe(line.firstElementChild!))
  window.addEventListener('scroll', request, { passive: true })
  window.addEventListener('resize', measure)
  window.addEventListener('touchstart', hold, { passive: true })
  window.addEventListener('touchend', release)
  window.addEventListener('touchcancel', release)
  reduce.addEventListener('change', measure)
  return () => {
    window.clearTimeout(timer)
    window.removeEventListener('touchstart', hold)
    window.removeEventListener('touchend', release)
    window.removeEventListener('touchcancel', release)
    observer.disconnect()
    cancelAnimationFrame(raf)
    window.removeEventListener('scroll', request)
    window.removeEventListener('resize', measure)
    reduce.removeEventListener('change', measure)
  }
}
