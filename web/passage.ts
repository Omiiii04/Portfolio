import { PerspectiveCamera, Vector3 } from 'three'

const clamp = (x: number) => Math.max(0, Math.min(1, x))
function ease(x: number) {
  const v = clamp(x)
  return v * v * (3 - 2 * v)
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const span = (t: number, a: number, b: number) => ease((t - a) / (b - a))
const steps = [0.18, 0.32, 0.46, 0.6, 0.74, 1.08]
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
    const arc = Math.sin(t * Math.PI)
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
      const scale = magnification + arc * (0.22 + 0.13 * Math.max(w / h, h / w))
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
    const travel = Math.sin(Math.PI * t)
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
    if (p < 0.055 || p >= 3.9) {
      if (!reduce) {
        cel = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(performance.now() / 205) % 8]
        if (!document.hidden) timer = window.setTimeout(() => draw(position, still), 205)
      } else sheet = 3
    } else if (p < 1) {
      x -= w * (portrait ? 0.19 : 0.36) * travel
      y -= h * 0.085 * travel
      size *= 1 - 0.23 * travel
      sheet = 2
      cel = p < 0.09 ? 0 : 1
      if (p > 0.12 && p < 0.91) {
        sheet = 1
        cel = Math.floor((p - 0.12) * 30) % 12
        y -= Math.abs(Math.sin((cel * Math.PI) / 6)) * size * 0.045
      } else if (p >= 0.91) {
        sheet = 0
        cel = 4
      }
    } else if (p < 3) {
      sheet = 2
      // Compress at takeoff, coast in an arc, load the cable, then fall.
      const air = clamp((p - 1.13) / 1.53)
      const departure = span(p, 1.07, 1.42)
      const landing = span(p, 2.48, 2.66)
      ground = 1 - departure + landing
      x -= w * (portrait ? 0.2 : 0.34) * travel
      const dip = Math.sin(Math.PI * air)
      y -= h * ((departure - landing) * 0.28 + 0.13 * Math.sin(air * 3 * Math.PI))
      size *= 1 - 0.18 * dip
      angle = 0.32 * Math.sin(air * 2 * Math.PI)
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
    } else if (p < 3.9) {
      x -= w * (portrait ? 0.22 : 0.32) * travel
      cel =
        t < 0.14 ? 4 : t < 0.74 ? 8 + (Math.floor((t - 0.14) * 15) % 4) : t < 0.79 ? 6 : t < 0.83 ? 5 : 4
      size *= 1 - 0.24 * travel
    }
    if (p > 3.7)
      size = mix(size, homeSize * (portrait ? (h < 680 ? 0.61 : 0.81) : 1), span(p, 3.7, 3.97))
    // Let the narrow-screen reading panel cover the whole character as it arrives.
    actor.style.opacity = String(
      portrait && p > 0.5 && p < 3.5 ? span(Math.abs(p - Math.round(p)), 0.035, 0.22) : 1,
    )
    const platformY = floor - h * 0.085 * (shot === 0 ? travel : 0) + h * 0.45 * (1 - ground)
    // Travel across the masonry underfoot while the camera follows the runner.
    const start = mix(homeX - 0.29 * homeSize, -w * 0.96, span(p, 0, 0.2))
    const pan = clamp((p - 0.2) / 0.7) * w * 0.86
    ledge.style.left = (p < 1 ? start + pan : -0.1 * w) + 'px'
    ledge.style.top = platformY + 'px'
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
      ctx.translate(x, platformY)
      ctx.scale(size * 0.28, size * 0.038)
      const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
      shade.addColorStop(0, 'rgba(20,7,2,.74)')
      shade.addColorStop(1, 'rgba(14,7,3,0)')
      ctx.fillStyle = shade
      ctx.fillRect(-1, -1, 2, 2)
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
      ctx.lineTo(sx + (p - 1.9) * w * 1.7 * wire, sy - h * wire * 1.5)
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
    resize,
    draw,
    destroy() {
      disposed = true
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', wake)
    },
  }
}
