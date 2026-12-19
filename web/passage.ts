import { PerspectiveCamera, Vector3 } from 'three'

const clamp = (x: number) => Math.max(0, Math.min(1, x))
function ease(x: number) {
  const v = clamp(x)
  return v * v * (3 - 2 * v)
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const span = (t: number, a: number, b: number) => ease((t - a) / (b - a))
const steps = [0.14, 0.34, 0.54, 0.74, 1.08]
const effects: [number, string][] = [
  ...steps.map((t) => [t, 'boot'] as [number, string]),
  [1.22, 'wire'],
  [1.48, 'wind'],
  [2.11, 'wind'],
  [2.66, 'land'],
  [3.23, 'boot'],
  [3.47, 'boot'],
]

// A perspective camera looks into a stack of painted planes. Project to DOM
// layers to keep text crisp and support phones without a WebGL context.
export function passage(root: HTMLElement) {
  const plates = Array.from(root.querySelectorAll<HTMLImageElement>('.vista'))
  const distance = root.querySelector<HTMLElement>('.distance')!
  const ledge = root.querySelector<HTMLElement>('.rampart')!
  const actor = root.querySelector<HTMLCanvasElement>('.actor')!
  const ctx = actor.getContext('2d')
  const camera = new PerspectiveCamera(54, 1, 0.05, 100)
  const point = new Vector3()
  let w = 0,
    h = 0,
    portrait = false,
    floor = 0,
    homeX = 0,
    homeSize = 0
  let position = 0,
    still = false,
    timer = 0,
    disposed = false,
    last = -1
  const sheets = ['turn', 'run', 'jump', 'watch'].map((name) => {
    const image = new Image()
    image.onload = () => {
      if (!disposed) draw(position, still)
    }
    image.fetchPriority = name === 'turn' ? 'high' : 'low'
    image.src = '/' + name + '.webp'
    return image
  })
  function resize() {
    w = innerWidth
    h = innerHeight
    portrait = (w <= 960 && h > 630) || h >= w
    const ratio = Math.min(devicePixelRatio, 1.6)
    actor.width = w * ratio
    actor.height = h * ratio
    ctx?.setTransform(ratio, 0, 0, ratio, 0, 0)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    floor = portrait ? h - Math.max(104, h * 0.15) : h * 0.865
    homeX = w * (portrait ? 0.61 : 0.782)
    homeSize = portrait ? Math.min(h * 0.395, w * 0.93) : Math.min(h * 0.46, w * 0.31)
  }
  function project(x: number, y: number, z: number) {
    point.set(x, y, z).project(camera)
    return [((point.x + 1) * w) / 2, ((1 - point.y) * h) / 2]
  }
  function track(p: number) {
    const shot = Math.floor(p),
      t = p - shot
    // Zero camera velocity at a reading stop, even on a fast pass through.
    const arc = Math.sin(t * Math.PI) ** 2
    camera.position.set(-arc * 0.95 * camera.aspect, arc * (shot === 1 ? -0.7 : 0.18), 8 - arc * 1.9)
    camera.rotation.z = arc * [0.025, -0.123, 0.076, -0.025, 0][shot]
    camera.updateMatrixWorld()
    distance.style.setProperty('--mist', String(span(t, 0.32, 0.49) * (1 - span(t, 0.49, 0.64))))
    plates.forEach((plate, i) => {
      const delta = p - i
      if (Math.abs(delta) >= 1) {
        plate.style.opacity = '0'
        return
      }
      const depth = delta >= 0 ? 0 : -5
      const [cx, cy] = project(0, 0, depth)
      const [edgeX, edgeY] = project(1, 0, depth)
      const magnification =
        (Math.hypot(edgeX - cx, edgeY - cy) * (8 - depth) * 2 * Math.tan((camera.fov * Math.PI) / 360)) /
        h
      const scale = magnification + arc * (0.12 + Math.abs(camera.rotation.z) * Math.max(w / h, h / w))
      const angle = -camera.rotation.z
      plate.style.opacity = String(delta >= 0 ? 1 : span(t, 0.43, 0.55))
      plate.style.transform =
        'translate3d(' +
        cx +
        'px,' +
        cy +
        'px,0) rotate(' +
        angle +
        'rad) scale(' +
        scale +
        ') translate(-50%,-50%)'
    })
  }
  function draw(p: number, reduce: boolean) {
    clearTimeout(timer)
    position = p
    still = reduce
    if (!w) return
    const shot = Math.floor(p),
      t = p - shot
    const travel = Math.sin(Math.PI * t) ** 2
    const hero = 1 - span(p, 0, 0.85)
    track(p)
    if (!reduce && last >= 0 && p - last > 0 && p - last < 0.17) {
      const cue = effects.find(([v]) => last < v && p >= v)
      if (cue) window.dispatchEvent(new CustomEvent('scout-cue', { detail: cue[1] }))
    }
    last = p
    const right = w * (portrait ? 0.65 : 0.812)
    let x = mix(right, homeX, hero),
      y = floor
    let size = mix(homeSize * 0.76, homeSize, hero)
    let sheet = 0,
      cel = 0,
      angle = 0,
      wire = 0
    let ground = 1
    if (p < 0.04 || p >= 3.96) {
      if (!reduce) {
        cel = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(performance.now() / 205) % 8]
        if (!document.hidden) timer = window.setTimeout(() => draw(position, still), 205)
      } else sheet = 3
    } else if (p < 1) {
      x -= w * (portrait ? 0.19 : 0.36) * travel
      y -= h * 0.085 * travel
      size *= 1 - 0.23 * travel
      sheet = 2
      cel = p < 0.08 ? 0 : 1
      if (p > 0.12 && p < 0.91) {
        sheet = 1
        const stride = (p - 0.12) * 30
        cel = Math.floor(stride) % 12
        // The feet in cels 0 and 6 are on the stone.
        y -= Math.sin((stride * Math.PI) / 6) ** 2 * size * 0.045
      } else if (p >= 0.91) {
        sheet = 0
        cel = 4
      }
    } else if (p < 3) {
      sheet = 2
      // Compress at takeoff, coast in an arc, load the cable, then fall.
      const air = clamp((p - 1.13) / 1.53)
      const departure = span(p, 1.13, 1.42)
      const landing = span(p, 2.31, 2.6)
      ground = 1 - departure + landing
      x -= w * (portrait ? 0.2 : 0.34) * travel
      const dip = Math.sin(Math.PI * air)
      // Launch steeply, dip under the anchor, then accelerate into contact.
      const lift = 1 - (1 - clamp((p - 1.13) / 0.39)) ** 2
      const fall = clamp((p - 2.29) / 0.37) ** 2
      const swing = Math.sin(Math.PI * clamp((p - 1.52) / 0.77)) ** 2
      y -= h * (0.38 * (lift - fall) - 0.19 * swing)
      size *= 1 - 0.18 * dip
      angle = 0.26 * Math.sin(air * 2 * Math.PI)
      cel =
        p < 1.22
          ? Math.min(5, Math.floor((p - 1) * 27))
          : p < 1.37
            ? 5
            : p < 1.52
              ? 6
              : p < 2.24
                ? 7
                : p < 2.48
                  ? 8
                  : p < 2.66
                    ? 9
                    : p < 2.79
                      ? 10
                      : p < 2.92
                        ? 11
                        : 0
      wire = span(p, 1.22, 1.31) * (1 - span(p, 2.25, 2.37))
    } else {
      x -= w * (portrait ? 0.22 : 0.32) * travel
      cel =
        t < 0.12
          ? 4
          : t < 0.8
            ? 8 + (Math.floor(((t - 0.12) * 12) / 0.68) % 4)
            : t < 0.87
              ? 4
              : t < 0.92
                ? 5
                : 0
      size *= 1 - 0.24 * travel
    }
    if (p > 3.7)
      size = mix(size, homeSize * (portrait ? (h < 680 ? 0.61 : 0.81) : 1), span(p, 3.7, 3.97))
    // Let the narrow-screen reading panel cover the whole character as it arrives.
    actor.style.opacity = String(
      (portrait || w <= 960) && p > 0.5 && p < 3.5 ? span(Math.abs(p - Math.round(p)), 0.035, 0.22) : 1,
    )
    const platformY = floor - h * 0.085 * (shot === 0 ? travel : 0) + h * 0.45 * (1 - ground)
    // Travel across the masonry underfoot while the camera follows the runner.
    const approach = span(p, 0, 0.29)
    const start = mix(homeX - 0.29 * homeSize, -w * 0.96, approach)
    const pan = span(p, 0.29, 0.98) * w * 0.86
    const walk = span(p, 3.1, 3.85) * w * 0.09
    ledge.style.transform =
      'translate3d(' + (start + pan + walk) + 'px,' + platformY + 'px,0) translateY(-43%)'
    ledge.style.opacity = String(ground)
    if (!ctx) return
    ctx.clearRect(0, 0, w, h)
    let image = sheets[sheet]
    if (!image.naturalWidth) {
      image = sheets[3]
      sheet = 3
    }
    if (!image.naturalWidth) return
    actor.classList.add('ready')
    // Registration points are measured on each 362px cel in the 4x3 atlases.
    const unit = size / 327
    const ox = sheet === 0 ? [180, 171, 161, 151, 192, 177, 174, 169, 155, 145, 156, 161][cel] : 181
    const oy = sheet === 0 ? (cel >= 8 ? 339 : 334) : sheet === 1 ? 341 : 348
    if (ground > 0) {
      ctx.save()
      ctx.globalAlpha = ground * clamp(1 - (platformY - y) / size)
      ctx.translate(x, platformY)
      ctx.scale(size * 0.28, size * 0.038)
      const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
      shade.addColorStop(0, 'rgba(20,7,2,.74)')
      shade.addColorStop(1, 'rgba(14,7,3,0)')
      ctx.fillStyle = shade
      ctx.fillRect(-1, -1, 2, 2)
      ctx.restore()
    }
    // Parametric dust arcs rewind with the scout and never outlive a scene.
    if (!reduce && p >= 2.66 && p < 2.96) {
      const age = (p - 2.66) / 0.3
      ctx.save()
      ctx.translate(x, floor)
      ctx.scale(size, size)
      for (let i = 0; i < 18; i++) {
        const seed = ((i * 7) % 19) / 19
        const u = clamp(age * (1 + seed * 0.6))
        const dx = (i % 2 ? 1 : -1) * (0.11 + u * (0.15 + 0.36 * seed))
        const dy = -4 * u * (1 - u) * (0.025 + seed * 0.09)
        ctx.globalAlpha = (1 - u) ** 2 * 0.75
        ctx.fillStyle = i % 3 ? '#d2a96d' : '#ffe2aa'
        ctx.beginPath()
        ctx.ellipse(dx, dy, 0.012 + u * 0.038, 0.004 + u * 0.023, 0, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }
    ctx.save()
    ctx.translate(x, y - size * 0.49)
    ctx.rotate(angle)
    ctx.translate(0, size * 0.49)
    if (wire > 0) {
      const hand = cel === 5 ? [48, 55] : cel === 6 ? [44, 19] : cel === 7 ? [97, 36] : [81, 146]
      const sx = (hand[0] - ox) * unit,
        sy = (hand[1] - oy) * unit
      ctx.strokeStyle = '#120f0d'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(sx, sy)
      // Keep the cable endpoint in world space as the body rotates.
      const anchorX = (p - 1.9) * w * 1.7,
        anchorY = -h * 1.5
      ctx.lineTo(
        sx + (anchorX * Math.cos(angle) + anchorY * Math.sin(angle)) * wire,
        sy + (anchorY * Math.cos(angle) - anchorX * Math.sin(angle)) * wire,
      )
      ctx.stroke()
      ctx.lineWidth = 0.7
      ctx.strokeStyle = '#e6d5b7'
      ctx.stroke()
    }
    if (sheet === 3) ctx.drawImage(image, -size * 0.233, -size, (size * 2) / 3, size)
    else
      ctx.drawImage(
        image,
        (cel % 4) * 362,
        Math.floor(cel / 4) * 362,
        362,
        362,
        -ox * unit,
        -oy * unit,
        362 * unit,
        362 * unit,
      )
    ctx.restore()
  }
  function wake() {
    if (!document.hidden) draw(position, still)
  }
  document.addEventListener('visibilitychange', wake)
  return {
    scout: sheets[matchMedia('(prefers-reduced-motion: reduce)').matches ? 3 : 0],
    resize,
    draw,
    destroy() {
      disposed = true
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', wake)
    },
  }
}
