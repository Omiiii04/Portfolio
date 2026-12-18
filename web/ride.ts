import { drawPassage } from './passage'
// Pin the outgoing illustration during a turn. Native document positions
// remain the targets for deep links, keyboard navigation and history.
export function directRide(root: HTMLElement, change: (i: number) => void) {
  const pages = Array.from(root.querySelectorAll<HTMLElement>('.page'))
  const art = pages.map((p) => p.querySelector<HTMLElement>('.spread')!)
  const canvas = root.querySelector<HTMLCanvasElement>('.passage')!
  const ctx = canvas.getContext('2d')
  const ledge = root.querySelector<HTMLElement>('.ledge')!
  const glow = ledge.querySelector<HTMLElement>('span')!
  let compassX = 0,
    compassY = 0
  let painted = false
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  let starts: number[] = [],
    heights: number[] = [],
    frame = 0,
    last = -1
  let idle = 0,
    touching = false,
    origin = 0
  const clamp = (x: number) => Math.max(0, Math.min(1, x))
  function draw() {
    frame = 0
    const h = innerHeight,
      y = Math.max(0, scrollY)
    let chapter = 0
    let traversing = false
    const w = innerWidth
    for (let j = 0; j < pages.length; j++) {
      const top = starts[j] - y
      if (top < h * 0.51) chapter = j
      const el = art[j]
      if (still.matches || top > h || top + heights[j] < -h) {
        if (el.hasAttribute('style')) el.removeAttribute('style')
        continue
      }
      const entering = clamp(top / h)
      const leaving = clamp((h - top - heights[j]) / h)
      // The next destination is visible inside the rotating compass.
      if (entering > 0) {
        const progress = 1 - entering
        const arc = Math.sin(progress * Math.PI) * entering
        // Start the first aperture at the light in the traveler's hand.
        const launch = j === 1 ? entering ** 4 : 0
        const x = w * (0.5 + (j % 2 ? -0.27 : 0.26) * arc) + (compassX - w / 2) * launch
        const cy = h * (0.5 + 0.12 * arc) + (compassY - h / 2) * launch
        const radius = Math.hypot(w, h) * 0.62 * progress ** 2.1
        el.style.clipPath = 'circle(' + radius + 'px at ' + x + 'px ' + cy + 'px)'
        if (ctx) {
          drawPassage(ctx, w, h, x, cy, radius, progress, j)
          painted = true
          traversing = true
        }
      } else el.style.clipPath = 'none'
      el.style.pointerEvents = entering > 0.4 || leaving > 0.4 ? 'none' : ''
      el.style.setProperty('--reveal', String(clamp(1 - 2.7 * leaving - 2.9 * entering)))
      el.style.transform = 'translate3d(0,' + Math.round(h * (leaving - entering)) + 'px,0)'
      el.style.setProperty('--in', String(entering))
      el.style.setProperty('--out', String(leaving))
    }
    if (ctx && painted && !traversing) {
      ctx.clearRect(0, 0, w, h)
      painted = false
    }
    if (last !== chapter) {
      last = chapter
      change(chapter)
    }
  }
  function measure() {
    starts = pages.map((p) => p.offsetTop)
    heights = pages.map((p) => p.offsetHeight)
    compassX = ledge.offsetLeft + glow.offsetLeft
    compassY = ledge.offsetTop + glow.offsetTop + innerHeight - heights[0]
    const scale = Math.min(1.5, window.devicePixelRatio)
    canvas.width = innerWidth * scale
    canvas.height = innerHeight * scale
    ctx?.setTransform(scale, 0, 0, scale, 0, 0)
    origin = scrollY
    draw()
  }
  // Only finish an interrupted panel transition. If the page is taller than
  // the viewport, its entire reading area is ordinary, unsnapped scroll.
  function finish() {
    if (touching || still.matches) return
    const y = scrollY,
      h = innerHeight
    for (let j = 1; j < starts.length; j++) {
      const end = starts[j],
        start = end - h
      if (y <= start + 1 || y >= end - 1) continue
      const shortTurn = Math.abs(y - origin) > 28 && Math.abs(y - origin) < h * 0.5
      const target = shortTurn ? (y > origin ? end : start) : y - start > h / 2 ? end : start
      fly(y, target)
      origin = target
      return
    }
    origin = y
  }
  let flight = 0
  function stop() {
    cancelAnimationFrame(flight)
    flight = 0
    window.clearTimeout(idle)
  }
  // Finish a wheel or touch gesture with an interruptible glide.
  function fly(start: number, end: number) {
    const duration = 360 + (620 * Math.abs(end - start)) / innerHeight
    const begin = performance.now()
    function step(time: number) {
      const t = clamp((time - begin) / duration)
      window.scrollTo({ top: start + (end - start) * t * t * (3 - 2 * t), behavior: 'instant' })
      flight = t === 1 ? 0 : requestAnimationFrame(step)
    }
    flight = requestAnimationFrame(step)
  }
  function hold() {
    stop()
    touching = true
    origin = scrollY
  }
  function release() {
    touching = false
    request()
  }
  function focus(event: FocusEvent) {
    if (
      still.matches ||
      !(event.target instanceof HTMLElement) ||
      !event.target.matches(':focus-visible')
    )
      return
    const section = event.target.closest('.page')
    const j = pages.indexOf(section as HTMLElement)
    if (j === -1) return
    const low = starts[j],
      high = low + heights[j] - innerHeight
    const top = Math.max(low, Math.min(scrollY, high))
    if (Math.abs(scrollY - top) > 1) window.scrollTo({ top, behavior: 'instant' })
  }
  function request() {
    window.clearTimeout(idle)
    if (!touching && !still.matches && !flight) idle = window.setTimeout(finish, 200)
    if (!frame) frame = requestAnimationFrame(draw)
  }
  const interruptions = ['wheel', 'keydown', 'pointerdown', 'hashchange']
  interruptions.forEach((key) => window.addEventListener(key, stop, { passive: true }))
  measure()
  const observer = new ResizeObserver(measure)
  pages.forEach((p) => observer.observe(p))
  window.addEventListener('scroll', request, { passive: true })
  window.addEventListener('resize', measure)
  window.addEventListener('touchstart', hold, { passive: true })
  window.addEventListener('touchend', release)
  window.addEventListener('touchcancel', release)
  root.addEventListener('focusin', focus)
  still.addEventListener('change', measure)
  return () => {
    stop()
    interruptions.forEach((key) => window.removeEventListener(key, stop))
    observer.disconnect()
    window.clearTimeout(idle)
    window.removeEventListener('touchstart', hold)
    window.removeEventListener('touchend', release)
    window.removeEventListener('touchcancel', release)
    root.removeEventListener('focusin', focus)
    cancelAnimationFrame(frame)
    window.removeEventListener('scroll', request)
    window.removeEventListener('resize', measure)
    still.removeEventListener('change', measure)
  }
}
