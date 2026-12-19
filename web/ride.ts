import { gsap } from 'gsap'
import { passage } from './passage'
import { chapterPages } from './pages'
import { chapters } from './chapters'
import { opening } from './opening'

export function directRide(root: HTMLElement, change: (i: number) => void) {
  const pages = Array.from(root.querySelectorAll<HTMLElement>('.page'), chapterPages)
  const announcement = root.querySelector<HTMLElement>('[data-announcement]')!
  const world = passage(root)
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const controller = new AbortController()
  const { signal } = controller
  const dialog = () => !!document.querySelector('dialog[open]')
  let current = 0
  let flight: gsap.core.Tween | undefined
  let destination = 0
  let destinationPage = 0
  let anchor: HTMLElement | undefined
  let linkedEntry: HTMLElement | undefined
  let originalPage = 0
  let gesture = 0
  let lastWheel = -Infinity
  let wheelSum = 0

  function targetFor(hash: string) {
    const el = document.getElementById(hash.slice(1))
    const index = pages.findIndex((p) => p.section.contains(el))
    return index < 0 || !el ? undefined : { index, el }
  }

  function activate(i: number) {
    current = i
    change(i)
    const page = pages[i]
    for (const p of pages) {
      p.section.inert = p !== page
      p.spread.style.opacity = p === page ? '1' : '0'
      p.spread.style.transform = ''
    }
    world.draw(i, false)
    root.dataset.stop = chapters[i].id
    delete root.dataset.moving
    announcement.textContent = chapters[i].name +
      (page.count > 1 ? ', page ' + (page.index + 1) + ' of ' + page.count : '')
  }

  function land() {
    flight?.kill()
    flight = undefined
    const next = pages[destination]
    next.show(destinationPage)
    anchor = linkedEntry ?? next.first
    activate(destination)
  }

  function travel(to: number, page = 0, focus = false, target?: HTMLElement) {
    if (flight) land()
    linkedEntry = target
    const from = current
    const outgoing = pages[from]
    const incoming = pages[to]
    const turn = from === to
    if (turn && outgoing.index === page) {
      anchor = target ?? outgoing.first
      outgoing.body.scrollTop = 0
      if (focus) outgoing.section.focus({ preventScroll: true })
      return
    }
    originalPage = outgoing.index
    const sign = turn ? Math.sign(page - outgoing.index) : Math.sign(to - from)
    destination = to
    destinationPage = page
    root.dataset.moving = 'true'
    delete root.dataset.stop
    if (!turn) {
      incoming.show(page)
      outgoing.section.inert = true
    }
    const camera = { t: 0 }
    flight = gsap.to(camera, {
      t: 1,
      duration: turn ? 0.3 : 0.7,
      ease: 'power1.inOut',
      onUpdate() {
        const t = camera.t
        if (turn) {
          const visible = t >= 0.5 ? page : originalPage
          if (incoming.index !== visible) incoming.show(visible)
          incoming.spread.style.opacity = String(Math.abs(2 * t - 1))
          incoming.spread.style.transform =
            'translateY(' + sign * (t < 0.5 ? -t : 1 - t) * 48 + 'px)'
        } else {
          world.draw(from + (to - from) * t, false)
          outgoing.spread.style.opacity = String(Math.max(0, 1 - t * 3))
          incoming.spread.style.opacity = String(Math.max(0, 3 * t - 2))
        }
      },
      onComplete() {
        land()
        if (focus) incoming.section.focus({ preventScroll: true })
      },
    })
  }

  function step(sign: number) {
    if (flight) {
      const direction = Math.sign(destination - current || destinationPage - originalPage)
      if (direction === sign) {
        flight.play()
        return
      }
      flight.reverse()
      flight.eventCallback('onReverseComplete', () => {
        flight = undefined
        pages[current].show(originalPage)
        activate(current)
      })
      return
    }
    const active = pages[current]
    const next = active.index + sign
    if (next >= 0 && next < active.count) travel(current, next)
    else {
      const i = current + sign
      if (pages[i]) travel(i, sign > 0 ? 0 : pages[i].count - 1)
    }
  }

  function canRead(direction: number) {
    const { body } = pages[current]
    return direction > 0
      ? body.scrollHeight - body.clientHeight - body.scrollTop > 1
      : body.scrollTop > 1
  }

  function wheel(e: WheelEvent) {
    if (still.matches || e.ctrlKey || !e.deltaY || dialog() || e.defaultPrevented ||
        (e.target instanceof Element && e.target.closest('.ost-player'))) return
    const sign = Math.sign(e.deltaY)
    if (canRead(sign) && pages[current].body.contains(e.target as Node)) return
    e.preventDefault()
    const now = performance.now()
    if (now - lastWheel > 160 || Math.sign(wheelSum) !== sign) {
      gesture = 0
      wheelSum = 0
    }
    lastWheel = now
    wheelSum += e.deltaY * (e.deltaMode ? 40 : 1)
    if (gesture || Math.abs(wheelSum) < 28) return
    gesture = sign
    if (canRead(sign)) pages[current].body.scrollBy(0, wheelSum)
    else step(sign)
  }

  let start: Touch | undefined
  let reading = false
  function touchStart(e: TouchEvent) {
    start = undefined
    if (still.matches || dialog() || e.touches.length !== 1 ||
        (e.target instanceof Element && e.target.closest('.ost-player'))) return
    start = e.touches[0]
    reading = false
  }
  function touchMove(e: TouchEvent) {
    if (!start || reading || e.touches.length !== 1 || dialog()) return
    const dy = start.clientY - e.touches[0].clientY
    if (Math.abs(dy) < 8 || Math.abs(dy) < Math.abs(start.clientX - e.touches[0].clientX)) return
    if (canRead(dy)) {
      reading = true
      return
    }
    if (e.cancelable) e.preventDefault()
    if (Math.abs(dy) >= 44) {
      start = undefined
      step(Math.sign(dy))
    }
  }

  function keys(e: KeyboardEvent) {
    if (still.matches || dialog() || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey ||
        (e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable]'))) return
    if (e.key === ' ' && e.target instanceof Element && e.target.closest('button')) return
    if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault()
      if (!e.repeat) travel(e.key === 'Home' ? 0 : pages.length - 1, 0, true)
      return
    }
    if (!['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', ' '].includes(e.key)) return
    e.preventDefault()
    const sign = e.key.endsWith('Up') || (e.key === ' ' && e.shiftKey) ? -1 : 1
    if (canRead(sign)) {
      const body = pages[current].body
      body.scrollBy(0, sign * (e.key.startsWith('Arrow') ? 45 : body.clientHeight * 0.85))
    } else if (!e.repeat) step(sign)
  }

  function follow(hash: string, focus = false) {
    const target = targetFor(hash || '#main')
    if (!target) return
    const { el, index } = target
    travel(index, pages[index].locate(el), focus, el)
  }

  function click(e: MouseEvent) {
    if (still.matches || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey ||
        e.shiftKey || e.altKey || !(e.target instanceof Element)) return
    const button = e.target.closest<HTMLElement>('[data-step]')
    if (button) {
      if (!flight) step(Number(button.dataset.step))
      return
    }
    const a = e.target.closest('a')
    if (!a || a.origin !== location.origin || a.pathname !== location.pathname || !a.hash ||
        !targetFor(a.hash)) return
    e.preventDefault()
    if (a.hash !== location.hash) history.pushState(null, '', a.hash)
    follow(a.hash, e.detail === 0)
  }

  function read() {
    if (!still.matches) return
    const i = pages.reduce((index, page, n) =>
      page.section.getBoundingClientRect().top <= innerHeight / 2 ? n : index, 0)
    current = i
    anchor = Array.from(pages[i].body.querySelectorAll<HTMLElement>('[data-entry]'))
      .find((entry) => entry.getBoundingClientRect().bottom > innerHeight * 0.4)
    change(i)
    world.draw(i, true)
  }

  function measure() {
    if (signal.aborted) return
    if (flight) land()
    world.resize()
    if (still.matches) return read()
    pages.forEach((p, i) => p.measure(i === current ? anchor : p.first))
    activate(current)
  }

  function mode() {
    if (flight) land()
    root.classList.toggle('deck', !still.matches)
    if (still.matches) {
      delete root.dataset.stop
      pages.forEach((p) => p.reset())
      world.resize()
      const target = anchor || pages[current].section
      target.scrollIntoView({ block: 'start', behavior: 'instant' })
      read()
    } else {
      window.scrollTo(0, 0)
      measure()
    }
  }

  const initial = targetFor(location.hash)
  current = initial?.index ?? 0
  anchor = initial?.el
  for (const p of pages) p.section.tabIndex = -1
  mode()
  opening(root, current, world.scout, signal)
  document.fonts.ready.then(measure)
  const observer = new ResizeObserver(measure)
  observer.observe(root.querySelector('.world')!)
  window.addEventListener('resize', measure, { signal })
  window.addEventListener('scroll', read, { passive: true, signal })
  window.addEventListener('hashchange', () => {
    if (!still.matches) follow(location.hash)
  }, { signal })
  document.addEventListener('click', click, { signal })
  window.addEventListener('wheel', wheel, { passive: false, signal })
  window.addEventListener('touchstart', touchStart, { passive: true, signal })
  window.addEventListener('touchmove', touchMove, { passive: false, signal })
  window.addEventListener('keydown', keys, { signal })
  still.addEventListener('change', mode, { signal })
  return () => {
    controller.abort()
    observer.disconnect()
    flight?.kill()
    world.destroy()
  }
}
