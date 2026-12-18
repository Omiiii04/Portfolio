// Pin the outgoing illustration during a turn. Native document positions
// remain the targets for deep links, keyboard navigation and history.
export function directRide(root: HTMLElement, change: (i: number) => void) {
  const pages = Array.from(root.querySelectorAll<HTMLElement>('.page'))
  const art = pages.map((p) => p.querySelector<HTMLElement>('.spread')!)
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
      // A different cut for each page of the comic.
      const angle = entering * (1 - entering) * 0.82 * (j % 2 ? -1 : 1)
      const a = (entering - angle) * 100,
        b = (entering + angle) * 100
      const cut =
        j === 3
          ? 'polygon(' + a + '% 0,100% 0,100% 100%,' + b + '% 100%)'
          : `polygon(0 ${(a * h) / 100}px,100% ${(b * h) / 100}px,100% 100%,0 100%)`
      el.style.clipPath = entering > 0 ? cut : 'none'
      el.style.transform = 'translate3d(0,' + Math.round(h * (leaving - entering)) + 'px,0)'
      el.style.setProperty('--in', String(entering))
      el.style.setProperty('--out', String(leaving))
      el.style.setProperty('--travel', String(y))
    }
    if (last !== chapter) {
      last = chapter
      change(chapter)
    }
  }
  function measure() {
    starts = pages.map((p) => p.offsetTop)
    heights = pages.map((p) => p.offsetHeight)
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
      window.scrollTo({ top: target, behavior: 'smooth' })
      origin = target
      return
    }
    origin = y
  }
  function hold() {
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
    if (!touching && !still.matches) idle = window.setTimeout(finish, 200)
    if (!frame) frame = requestAnimationFrame(draw)
  }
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
