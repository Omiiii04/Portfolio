import { useEffect, useRef, useState } from 'react'

export type Film = {
  position: number
  spin: number
  tilt: number
  paused: boolean
  heart: boolean
  claim: string
  router: string
}
const colors = [
  [255, 219, 86],
  [190, 178, 255],
  [153, 219, 193],
  [255, 178, 134],
  [174, 203, 253],
  [255, 216, 89],
  [255, 184, 206],
  [255, 219, 86],
]
const sections = ['.hero', '#osint', '#inference', '#more', '#experience', '#wins', '#about', '#contact']
const clamp = (n: number) => Math.min(1, Math.max(0, n))

export function useFilm(claim: string, router: string) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const live = useRef<Film>({
    position: 0,
    spin: 0,
    tilt: 0,
    paused: false,
    heart: false,
    claim,
    router,
  })
  live.current.claim = claim
  live.current.router = router
  const [paused, pause] = useState(false)
  const [status, set] = useState('loading')
  const [frame, select] = useState(0)
  live.current.paused = paused
  const timer = useRef(0)
  function tap() {
    const film = live.current
    film.heart = true
    if (!film.paused) film.spin += 2 * Math.PI
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      film.heart = false
    }, 1400)
  }
  useEffect(() => {
    const element = stage.current!,
      c = canvas.current!
    const media = matchMedia('(prefers-reduced-motion:reduce)')
    const sync = () => {
      live.current.paused = media.matches
      pause(media.matches)
    }
    sync()
    media.addEventListener('change', sync)
    const film = live.current
    let unmount: (() => void) | undefined,
      disposed = false
    function lost() {
      disposed = true
      unmount?.()
      unmount = undefined
      set('fallback')
    }
    c.addEventListener('webglcontextlost', lost)
    import('./Director')
      .then(async ({ run }) => {
        if (disposed) return
        unmount = await run(c, live, () => {
          if (!disposed) set('ready')
        })
        if (disposed) unmount()
      })
      .catch((e) => {
        if (!disposed) {
          console.warn('Using illustrated fallback', e)
          lost()
        }
      })
    const els = sections.map((s) => document.querySelector<HTMLElement>(s)!)
    const slot = document.querySelector<HTMLElement>('.mobile-slot')!
    const root = document.documentElement
    const ribbon = document.querySelector<HTMLElement>('.tape-track')!
    let marks: number[] = [],
      offset = 0,
      slotH = 0,
      small = false,
      bar = 0,
      compact = 0,
      lastFrame = 0
    let drag: { x: number; y: number; start: number; id: number } | null = null
    function paint() {
      const y = Math.max(0, scrollY)
      let i = 0
      while (i < 6 && y >= marks[i + 1]) i++
      const f = clamp((y - marks[i]) / Math.max(1, marks[i + 1] - marks[i]))
      // Ease between the physical centres of adjacent sections, in either direction.
      const t = f * 0.26 + f * f * (3 - 2 * f) * 0.74
      const pos = i + t
      const current = Math.round(pos)
      film.position = film.paused ? current : pos
      const tone = colors[i].map((v, j) => Math.round(v + (colors[i + 1][j] - v) * t))
      root.style.setProperty('--page', 'rgb(' + tone.join(',') + ')')
      root.style.setProperty('--travel', String(clamp(y / marks[7])))
      ribbon.style.transform = 'translateX(' + (-50 - (film.paused ? 0 : y * 0.42)) + 'px)'
      element.style.setProperty('--start', String(1 - clamp(pos * 2.6)))
      element.dataset.scene = String(current)
      if (small) {
        const top = Math.max(bar, offset - y)
        element.style.top = top + 'px'
        const h = slotH + (compact - slotH) * clamp((y - offset + bar + 100) / 200)
        element.style.height = h + 'px'
        element.classList.toggle('docked', top <= bar + 0.5)
      } else {
        element.style.removeProperty('top')
        element.style.removeProperty('height')
        element.classList.remove('docked')
      }
      if (lastFrame !== current) {
        lastFrame = current
        select(current)
        if (!drag) {
          film.spin = Math.round(film.spin / (2 * Math.PI)) * 2 * Math.PI
          element.classList.remove('turning')
        }
      }
    }
    function measure() {
      small = matchMedia('(max-width:820px)').matches
      bar = document.querySelector('header')!.getBoundingClientRect().height
      offset = slot.getBoundingClientRect().top + scrollY
      slotH = slot.offsetHeight
      compact = Math.min(245, innerHeight * 0.27)
      root.style.setProperty('--dock', small ? compact + 'px' : '0px')
      const max = Math.max(1, root.scrollHeight - innerHeight)
      marks = els.map((el, i) => {
        const rect = el.getBoundingClientRect()
        if (!i) return 0
        if (i === 7) return max
        return Math.min(
          max - 1,
          rect.top + scrollY + rect.height * 0.48 - (innerHeight + bar + (small ? compact : 0)) * 0.5,
        )
      })
      paint()
    }
    function down(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return
      drag = { x: e.clientX, y: e.clientY, start: film.spin, id: e.pointerId }
      c.setPointerCapture(e.pointerId)
    }
    function move(e: PointerEvent) {
      if (!drag || drag.id !== e.pointerId) return
      film.spin = drag.start + ((e.clientX - drag.x) / c.clientWidth) * 6.28
      film.tilt = Math.max(-2, Math.min(2, (e.clientY - drag.y) * 0.015))
      element.classList.add('turning')
      const step = ((Math.round((film.spin * 6) / Math.PI) % 12) + 12) % 12
      element.style.setProperty(
        '--sprite',
        ((step % 4) / 3) * 100 + '% ' + Math.floor(step / 4) * 50 + '%',
      )
    }
    function end(e: PointerEvent) {
      if (!drag || drag.id !== e.pointerId) return
      if (e.type === 'pointerup' && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) tap()
      drag = null
      film.tilt = 0
      film.spin = Math.round(film.spin / (2 * Math.PI)) * 2 * Math.PI
      element.classList.remove('turning')
      element.style.setProperty('--sprite', '0% 0%')
    }
    const resizer = new ResizeObserver(measure)
    resizer.observe(document.body)
    resizer.observe(slot)
    measure()
    window.addEventListener('scroll', paint, { passive: true })
    window.addEventListener('resize', measure)
    c.addEventListener('pointerdown', down)
    c.addEventListener('pointermove', move)
    c.addEventListener('pointerup', end)
    c.addEventListener('pointercancel', end)
    return () => {
      disposed = true
      unmount?.()
      resizer.disconnect()
      clearTimeout(timer.current)
      c.removeEventListener('webglcontextlost', lost)
      c.removeEventListener('pointerdown', down)
      c.removeEventListener('pointermove', move)
      c.removeEventListener('pointerup', end)
      c.removeEventListener('pointercancel', end)
      window.removeEventListener('scroll', paint)
      window.removeEventListener('resize', measure)
      media.removeEventListener('change', sync)
    }
  }, [])
  return { canvas, stage, status, frame, paused, pause, live, tap }
}
