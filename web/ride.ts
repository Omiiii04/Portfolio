import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { passage } from './passage'
export function directRide(root: HTMLElement, change: (i: number) => void) {
  const pages = Array.from(root.querySelectorAll<HTMLElement>('.page'))
  const art = pages.map((p) => p.querySelector<HTMLElement>('.spread')!)
  gsap.registerPlugin(ScrollTrigger)
  const world = passage(root)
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
    const y = Math.max(0, scrollY),
      h = innerHeight
    let p = 0
    for (let i = 1; i < pages.length; i++) p += clamp((y + h - starts[i]) / h)
    const chapter = Math.round(p)
    world.draw(still.matches ? chapter : p, still.matches)
    for (let j = 0; j < pages.length; j++) {
      const el = art[j]
      const delta = p - j
      if (still.matches) {
        el.removeAttribute('style')
        continue
      }
      const opacity = clamp(1 - 3.7 * Math.abs(delta))
      el.style.opacity = String(opacity)
      el.style.pointerEvents = opacity < 0.3 ? 'none' : ''
      el.style.transform = 'translateY(' + delta * h * 0.77 + 'px)'
    }
    if (chapter !== last) {
      last = chapter
      change(chapter)
    }
  }
  function measure() {
    starts = pages.map((p) => p.offsetTop)
    heights = pages.map((p) => p.offsetHeight)
    world.resize()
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
  let flight: gsap.core.Tween | undefined
  function stop() {
    flight?.kill()
    flight = undefined
    window.clearTimeout(idle)
  }
  function fly(start: number, end: number) {
    const camera = { y: start }
    flight = gsap.to(camera, {
      y: end,
      duration: 0.42 + (1.15 * Math.abs(end - start)) / innerHeight,
      ease: 'power1.inOut',
      onUpdate: () => window.scrollTo({ top: camera.y, behavior: 'instant' }),
      onComplete: () => {
        flight = undefined
      },
    })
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
  // The visible text moves independently of its page during a transition.
  // Keep nested links within the chapter's fully readable scroll range.
  let pendingLink = 0
  function followLink() {
    cancelAnimationFrame(pendingLink)
    pendingLink = requestAnimationFrame(() => {
      const target = document.getElementById(location.hash.slice(1))
      const section = target?.closest<HTMLElement>('.page')
      if (!target || !section) return
      const i = pages.indexOf(section)
      if (i < 0) return
      stop()
      const offset =
        target === section ? 0 : target.getBoundingClientRect().top - art[i].getBoundingClientRect().top
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 90
      origin = starts[i] + Math.max(0, Math.min(heights[i] - innerHeight, offset - margin))
      window.scrollTo({ top: origin, behavior: 'instant' })
      request()
    })
  }
  function followClick(event: MouseEvent) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    )
      return
    const link = event.target instanceof Element && event.target.closest('a')
    if (!link || link.origin !== location.origin || link.pathname !== location.pathname || !link.hash)
      return
    const target = document.getElementById(link.hash.slice(1))
    if (!target) return
    const i = pages.indexOf(target)
    // Play the whole transition for adjacent stops. Distant links jump directly.
    if (i >= 0 && !still.matches && Math.abs(i - last) === 1) {
      event.preventDefault()
      stop()
      if (location.hash !== link.hash) history.pushState(null, '', link.hash)
      origin = starts[i]
      fly(scrollY, origin)
    } else if (link.hash === location.hash) followLink()
  }
  const interruptions = ['wheel', 'keydown', 'pointerdown', 'hashchange']
  interruptions.forEach((key) => window.addEventListener(key, stop, { passive: true }))
  measure()
  const observer = new ResizeObserver(measure)
  pages.forEach((p) => observer.observe(p))
  const trigger = ScrollTrigger.create({
    trigger: root,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: request,
    onRefresh: measure,
  })
  followLink()
  if (location.hash) window.addEventListener('load', followLink, { once: true })
  window.addEventListener('hashchange', followLink)
  document.addEventListener('click', followClick)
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
    cancelAnimationFrame(pendingLink)
    window.removeEventListener('load', followLink)
    window.removeEventListener('hashchange', followLink)
    document.removeEventListener('click', followClick)
    trigger.kill()
    world.destroy()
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
