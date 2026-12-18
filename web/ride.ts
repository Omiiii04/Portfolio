import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { passage } from './passage'

const clamp = (x: number) => Math.max(0, Math.min(1, x))

export function directRide(root: HTMLElement, change: (i: number) => void) {
  const pages = Array.from(root.querySelectorAll<HTMLElement>('.page'))
  const art = pages.map((p) => p.querySelector<HTMLElement>('.spread')!)
  gsap.registerPlugin(ScrollTrigger)
  const world = passage(root)
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  let starts: number[] = [],
    heights: number[] = []
  let h = 0,
    w = 0,
    last = -1,
    origin = 0,
    direction = 0
  let touching = false,
    idle = 0,
    frame = 0,
    previousTime = 0
  let flight: gsap.core.Tween | undefined
  let progress = 0,
    target = 0,
    velocity = 0
  let smooth = false,
    previousY = 0,
    autoY = 0

  // Long chapters have a native reading range before the next camera move.
  function position(y: number) {
    let p = 0
    for (let i = 1; i < starts.length; i++) p += clamp((y + h - starts[i]) / h)
    return p
  }

  function paint() {
    const chapter = Math.round(progress)
    world.draw(still.matches ? chapter : progress, still.matches)
    if (!still.matches) placePanels()
    if (chapter !== last) {
      last = chapter
      change(chapter)
    }
  }

  function placePanels() {
    for (let i = 0; i < art.length; i++) {
      const el = art[i],
        delta = progress - i
      const fade = clamp(1 - Math.abs(delta) / 0.31)
      const opacity = fade * fade * (3 - 2 * fade)
      if (!opacity && el.style.opacity === '0') continue
      // Compensate for the native scroll only while the camera catches up.
      const offset = h * (target - progress + delta * 0.77)
      el.style.transform = 'translate3d(0,' + offset + 'px,0)'
      el.style.opacity = String(opacity)
      el.style.pointerEvents = opacity < 0.55 ? 'none' : ''
    }
  }

  // Exact critically damped spring. A new wheel tick redirects the same
  // playhead without throwing away its velocity or replaying a timeline.
  function advance(now: number) {
    frame = 0
    const dt = Math.max(0, (now - previousTime) / 1000)
    previousTime = now
    const omega = 10,
      decay = Math.exp(-omega * dt)
    const error = progress - target
    const slope = velocity + omega * error
    progress = target + (error + slope * dt) * decay
    velocity = (velocity - omega * slope * dt) * decay
    if (Math.abs(progress - target) * h < 0.5 && Math.abs(velocity) < 0.01) {
      progress = target
      velocity = 0
    } else frame = requestAnimationFrame(advance)
    paint()
  }

  function sync(immediate = false) {
    target = position(scrollY)
    if (immediate || still.matches || !smooth || Math.abs(target - progress) > 1) {
      cancelAnimationFrame(frame)
      frame = velocity = 0
      progress = target
      paint()
    } else if (progress !== target) {
      // Offset the native scroll in this frame, before the next camera tick.
      placePanels()
      if (frame) return
      previousTime = performance.now()
      frame = requestAnimationFrame(advance)
    }
  }

  function stop() {
    flight?.kill()
    flight = undefined
    window.clearTimeout(idle)
  }

  function measure() {
    const next = pages.map((p) => p.offsetHeight)
    if (h === innerHeight && w === innerWidth && next.every((size, i) => size === heights[i])) return
    const oldIndex = starts.indexOf(Math.round(scrollY))
    const destination = flight ? starts.indexOf(origin) : -1
    const boundary = flight ? starts.indexOf(origin + h) : -1
    const moving = touching || !!frame
    stop()
    h = innerHeight
    w = innerWidth
    heights = next
    starts = pages.map((p) => p.offsetTop)
    world.resize()
    if (oldIndex > 0) window.scrollTo({ top: starts[oldIndex], behavior: 'instant' })
    previousY = origin = scrollY
    sync(true)
    if (destination >= 0) fly(starts[destination])
    else if (boundary > 0) fly(starts[boundary] - h)
    else if (moving) settle()
  }

  function fly(end: number) {
    stop()
    autoY = scrollY
    const camera = { y: autoY }
    smooth = true
    direction = 0
    origin = end
    flight = gsap.to(camera, {
      y: end,
      duration: 0.5,
      ease: 'power1.inOut',
      onUpdate: () => {
        autoY = Math.round(camera.y)
        window.scrollTo({ top: autoY, behavior: 'instant' })
      },
      onComplete: () => {
        flight = undefined
        settle()
      },
    })
  }

  function finish() {
    smooth = false
    if (touching || still.matches || document.querySelector('dialog[open]')) return
    const y = scrollY
    for (let j = 1; j < starts.length; j++) {
      const end = starts[j],
        start = end - h
      if (y <= start + 1 || y >= end - 1) continue
      const distance = Math.abs(y - origin)
      const forward = distance > 28 && distance < h / 2 ? y > origin : y - start > h / 2
      fly(forward ? end : start)
      return
    }
    origin = y
    direction = 0
  }

  function settle() {
    window.clearTimeout(idle)
    if (!touching && !still.matches && !flight) idle = window.setTimeout(finish, 125)
  }

  function scroll() {
    // A passive wheel event may arrive after Chrome has already scrolled.
    // Determine intent from the observed displacement, not the event timing.
    const y = scrollY
    if (flight && Math.abs(y - autoY) > 1) stop()
    const sign = Math.sign(y - previousY)
    if (!flight && sign) {
      if (sign !== direction) origin = previousY
      direction = sign
      if (!Number.isInteger(position(y))) smooth = true
    }
    previousY = y
    sync()
    settle()
  }

  function wheel(event: WheelEvent) {
    if (still.matches || event.ctrlKey || !event.deltaY || document.querySelector('dialog[open]')) return
    if (flight) {
      origin = previousY = autoY
      direction = 0
      stop()
    }
    smooth = true
    settle()
  }
  function hold() {
    if (document.querySelector('dialog[open]')) return
    stop()
    touching = true
    smooth = true
    origin = scrollY
  }
  function release() {
    if (!touching) return
    touching = false
    settle()
  }
  function keys(event: KeyboardEvent) {
    if (!['Home', 'End', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', ' ', 'Tab'].includes(event.key))
      return
    if (document.querySelector('dialog[open]')) return
    stop()
    smooth = false
    origin = scrollY
    settle()
  }
  function motionPreference() {
    stop()
    smooth = false
    for (const el of art) el.removeAttribute('style')
    sync(true)
    settle()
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
  // The visible text moves independently of its page during a transition.
  // Keep nested links within the chapter's fully readable scroll range.
  function followLink() {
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
    previousY = scrollY
    direction = 0
    smooth = false
    sync(true)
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
    if (i >= 0 && event.detail > 0 && !still.matches && Math.abs(i - last) === 1) {
      event.preventDefault()
      stop()
      if (location.hash !== link.hash) history.pushState(null, '', link.hash)
      origin = starts[i]
      fly(origin)
    } else if (link.hash === location.hash) {
      event.preventDefault()
      followLink()
    }
  }
  measure()
  const observer = new ResizeObserver(measure)
  pages.forEach((p) => observer.observe(p))
  const trigger = ScrollTrigger.create({
    trigger: root,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: scroll,
    onRefresh: measure,
  })
  const controller = new AbortController()
  const { signal } = controller
  followLink()
  if (location.hash) window.addEventListener('load', followLink, { once: true, signal })
  window.addEventListener('hashchange', followLink, { signal })
  document.addEventListener('click', followClick, { signal })
  window.addEventListener('wheel', wheel, { passive: true, signal })
  window.addEventListener('keydown', keys, { signal })
  window.addEventListener('resize', measure, { signal })
  window.addEventListener('touchstart', hold, { passive: true, signal })
  window.addEventListener('touchend', release, { signal })
  window.addEventListener('touchcancel', release, { signal })
  root.addEventListener('focusin', focus, { signal })
  still.addEventListener('change', motionPreference, { signal })
  return () => {
    controller.abort()
    stop()
    cancelAnimationFrame(frame)
    trigger.kill()
    world.destroy()
    observer.disconnect()
  }
}
