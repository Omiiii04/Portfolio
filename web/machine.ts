import {
  Group,
  Mesh,
  MeshStandardMaterial,
  MeshBasicMaterial,
  CanvasTexture,
  SRGBColorSpace,
  PlaneGeometry,
  BoxGeometry,
  TubeGeometry,
  CatmullRomCurve3,
  Vector3,
  CylinderGeometry,
  TorusGeometry,
  Shape,
  ExtrudeGeometry,
  type Material,
  type BufferGeometry,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const cream = '#ffefd4',
  trim = '#b69777',
  black = '#242126',
  red = '#ff4920',
  gold = '#ffb521'
type Surface = string | Material
// Yield between assemblies to keep scrolling responsive on slower phones.
export const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
export async function machine() {
  const body = new Group()
  const paints = new Map<string, MeshStandardMaterial>()
  function paint(c: Surface) {
    if (typeof c !== 'string') return c
    if (!paints.has(c)) paints.set(c, new MeshStandardMaterial({ color: c, roughness: 0.52 }))
    return paints.get(c)!
  }
  function group(parent: Group, x = 0, y = 0, z = 0) {
    const g = new Group()
    g.position.set(x, y, z)
    parent.add(g)
    return g
  }
  function mesh(parent: Group, geo: BufferGeometry, s: Surface, x = 0, y = 0, z = 0) {
    const m = new Mesh(geo, paint(s))
    m.position.set(x, y, z)
    parent.add(m)
    return m
  }
  function box(g: Group, w: number, h: number, d: number, r: number, c: Surface, x = 0, y = 0, z = 0) {
    return mesh(
      g,
      r > 0 ? new RoundedBoxGeometry(w, h, d, r > 0.09 ? 3 : 1, r) : new BoxGeometry(w, h, d),
      c,
      x,
      y,
      z,
    )
  }
  function disk(g: Group, r: number, d: number, c: Surface, x: number, y: number, z: number) {
    const m = mesh(g, new CylinderGeometry(r, r, d, 48), c, x, y, z)
    m.rotation.x = Math.PI / 2
    return m
  }
  function cord(g: Group, points: number[][], r: number, c: Surface) {
    const curve = new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z)))
    return mesh(g, new TubeGeometry(curve, Math.max(points.length * 3, 28), r, 9), c)
  }
  function canvas(w: number, h: number) {
    const el = document.createElement('canvas')
    el.width = w
    el.height = h
    const ctx = el.getContext('2d')!
    const map = new CanvasTexture(el)
    map.colorSpace = SRGBColorSpace
    const mat = new MeshBasicMaterial({ map, transparent: true, depthWrite: false })
    return { ctx, mat, map }
  }
  function print(g: Group, text: string, w: number, x: number, y: number, z: number, color = black) {
    const { ctx, mat } = canvas(512, 128)
    ctx.fillStyle = color
    ctx.textAlign = 'center'
    ctx.font = '900 106px Arial'
    ctx.fillText(text, 256, 101, 500)
    return mesh(g, new PlaneGeometry(w, w / 4), mat, x, y, z)
  }
  function star(g: Group, size: number, x: number, y: number, z: number, color: string) {
    const path = new Shape()
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + (i * Math.PI) / 5,
        r = size * (i % 2 ? 0.49 : 1)
      if (!i) path.moveTo(0, r)
      else path.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    }
    path.closePath()
    const m = mesh(
      g,
      new ExtrudeGeometry(path, {
        depth: 0.015,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 2,
      }),
      color,
      x,
      y,
      z,
    )
    m.rotation.z = -0.26
    return m
  }
  // Merge the stationary parts of each moving assembly. Keep screen and decal textures separate.
  function batch(g: Group) {
    const buckets = new Map<Material, BufferGeometry[]>()
    for (const child of [...g.children]) {
      if (!(child instanceof Mesh) || child.material.transparent) continue
      child.updateMatrix()
      const geo = child.geometry.index ? child.geometry.toNonIndexed() : child.geometry
      if (geo !== child.geometry) child.geometry.dispose()
      geo.applyMatrix4(child.matrix)
      const list = buckets.get(child.material) ?? []
      list.push(geo)
      buckets.set(child.material, list)
      g.remove(child)
    }
    for (const [material, list] of buckets) {
      mesh(g, mergeGeometries(list), material)
      list.forEach((part) => part.dispose())
    }
  }
  await nextFrame()
  const monitor = group(body, 0, 0.18, 0)
  box(monitor, 3.92, 3.26, 2.42, 0.35, '#d3b791', 0, 0, -0.39)
  box(monitor, 4.08, 3.4, 0.42, 0.2, '#81634c', 0, 0, 0.57)
  box(monitor, 4.16, 3.48, 0.92, 0.24, cream, 0, 0, 1.01)
  // Layered inset bezel, rounded glass tube and a strip of controls.
  box(monitor, 3.69, 2.64, 0.28, 0.14, '#dfc6a6', 0, 0.22, 1.37)
  box(monitor, 3.56, 2.52, 0.45, 0.22, '#837261', 0, 0.22, 1.33)
  box(monitor, 3.45, 2.41, 0.58, 0.28, black, 0, 0.22, 1.32)
  box(monitor, 3.31, 2.27, 0.56, 0.28, '#12161b', 0, 0.22, 1.37)
  const screen = canvas(600, 400)
  const glass = mesh(monitor, new PlaneGeometry(3.26, 2.21, 36, 28), screen.mat, 0, 0.22, 1.655)
  const vertices = glass.geometry.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i) / 1.63,
      y = vertices.getY(i) / 1.105
    vertices.setZ(i, 0.093 * (1 - x * x) * (1 - y * y))
  }
  const crt = screen.ctx
  let last = ''
  function drawScreen(scene: number, blink: boolean, smile: boolean, phase: number, readout: string) {
    const frame = [scene, blink, smile, scene > 0 && scene < 5 ? phase : 0, readout].join('/')
    if (last === frame) return
    last = frame
    const bg = crt.createRadialGradient(260, 140, 0, 300, 200, 350)
    bg.addColorStop(0, '#283035')
    bg.addColorStop(0.7, '#181d20')
    bg.addColorStop(1, '#090e12')
    crt.save()
    crt.beginPath()
    crt.roundRect(0, 0, 600, 400, 49)
    crt.clip()
    crt.fillStyle = bg
    crt.fillRect(0, 0, 600, 400)
    const lit = scene === 2 ? '#ffca57' : '#abffcd'
    crt.fillStyle = lit
    crt.shadowBlur = 15
    crt.shadowColor = lit + '88'
    const pixel = (x: number, y: number, w = 1, h = 1) =>
      crt.fillRect(300 + x * 13, 181 + y * 13, w * 13, h * 13)
    if (scene === 1 || scene === 2) {
      crt.font = 'bold 35px monospace'
      crt.textAlign = 'center'
      crt.fillText(scene === 1 ? 'CHECKING CLAIM' : 'ROUTING REQUEST', 300, 84)
      for (let i = 0; i < 3; i++) {
        const active = readout[i] === '1'
        crt.fillStyle = active ? lit : '#535555'
        crt.fillRect(112 + i * 135, 135, 104, 91)
        crt.fillStyle = '#181d20'
        crt.font = 'bold 39px monospace'
        crt.fillText(scene === 1 ? 'S' + (i + 1) : ['</>', 'Aa', '*'][i], 164 + i * 135, 195)
        if (active) {
          crt.fillStyle = lit
          crt.fillRect(112 + i * 135, 242, 15 + ((phase * 9 + i * 22) % 90), 7)
        }
      }
      crt.fillStyle = lit
      crt.font = 'bold 40px monospace'
      crt.fillText(readout.slice(3).toUpperCase(), 300, 328, 525)
    } else if (scene === 3 || scene === 4) {
      crt.textAlign = 'center'
      crt.font = 'bold 38px monospace'
      crt.fillText(scene === 3 ? 'OM’S ARCHIVE' : 'DEPLOYMENT', 300, 116)
      for (let i = 0; i < 12; i++) {
        crt.fillStyle = i <= phase ? lit : '#444d51'
        crt.fillRect(88 + 36 * i, 170, 29, 46)
      }
      crt.font = 'bold 40px monospace'
      crt.fillStyle = lit
      crt.fillText(scene === 3 ? '4 PROJECTS' : 'CI / CD', 300, 300)
    } else {
      for (const side of [-1, 1]) {
        const x = side * 8
        if (scene === 7 || smile) {
          for (const [dy, line] of [
            '0110110',
            '1111111',
            '1111111',
            '0111110',
            '0011100',
            '0001000',
          ].entries()) {
            crt.fillStyle = '#ff7886'
            for (let k = 0; k < 7; k++) if (line[k] === '1') pixel(x - 3 + k, dy - 5)
          }
        } else if (blink) pixel(x - 2, -1, 4, 1)
        else if (scene === 5 || (scene === 6 && side === 1)) {
          pixel(x - 3, -3, 2, 2)
          pixel(x - 1, -5, 3, 2)
          pixel(x + 2, -3, 2, 2)
        } else {
          pixel(x - 1, -6, 3, 7)
          pixel(x, -7, 1, 9)
        }
        crt.fillStyle = '#ff8790'
        pixel(x - 2, 3, 4, 1)
        crt.fillStyle = lit
      }
      pixel(-5, 3, 1.5, 2)
      pixel(4.5, 3, 1.5, 2)
      pixel(-4, 5, 2, 1.5)
      pixel(3, 5, 2, 1.5)
      pixel(-2, 6, 5, 1.5)
    }
    crt.shadowBlur = 0
    crt.fillStyle = '#0002'
    for (let i = 0; i < 400; i += 5) crt.fillRect(0, i, 600, 1.6)
    const gleam = crt.createLinearGradient(0, 0, 60, 185)
    gleam.addColorStop(0, '#ffffff20')
    gleam.addColorStop(1, '#ffffff00')
    crt.fillStyle = gleam
    crt.fillRect(0, 0, 600, 400)
    crt.restore()
    screen.map.needsUpdate = true
  }
  box(monitor, 0.78, 0.25, 0.055, 0.027, black, -1.39, -1.34, 1.48)
  print(monitor, 'OM–01', 0.63, -1.39, -1.336, 1.512, cream)
  disk(monitor, 0.078, 0.035, '#554938', -0.72, -1.34, 1.48)
  disk(monitor, 0.05, 0.04, new MeshBasicMaterial({ color: '#52e573' }), -0.72, -1.34, 1.49)
  box(monitor, 1.03, 0.105, 0.045, 0.02, black, 0.81, -1.34, 1.47)
  box(monitor, 0.29, 0.23, 0.11, 0.05, red, 1.61, -1.33, 1.5)
  star(monitor, 0.275, 1.73, 1.38, 1.56, '#362119')
  star(monitor, 0.235, 1.73, 1.38, 1.59, gold)
  for (let i = 0; i < 13; i++)
    box(monitor, 0.065, 0.78, 0.025, 0.01, '#635340', -0.94 + i * 0.16, 0.71, -1.604)
  for (const side of [-1, 1])
    for (let i = 0; i < 6; i++)
      box(monitor, 0.02, 0.075, 0.93, 0.01, '#685343', side * 1.963, -1.22 + i * 0.137, -0.48)
  const rear = group(monitor, 0, -0.43, -1.61)
  rear.rotation.y = Math.PI
  box(rear, 1.94, 0.77, 0.038, 0.014, black)
  print(rear, 'BUILT IN PUNE', 1.63, 0, 0.09, 0.022, cream)
  for (let k = 0; k < 26; k++)
    box(rear, k % 3 === 0 ? 0.046 : 0.018, 0.13, 0.025, 0, cream, -0.77 + k * 0.061, -0.18, 0.02)
  for (const s of [-1, 1]) disk(rear, 0.075, 0.045, black, s * 1.53, -0.71, 0)
  batch(rear)
  batch(monitor)
  await nextFrame()
  const headset = group(monitor, 0, 0, 0.39)
  const chrome = paint('#999296') as MeshStandardMaterial
  chrome.metalness = 0.42
  const arc = Array.from({ length: 33 }, (_, i) => {
    const t = (i / 32) * Math.PI
    return [Math.cos(t) * 2.49, 0.43 + Math.sin(t) * 2.48, 0]
  })
  for (const z of [-0.22, 0.22])
    cord(
      headset,
      arc.map(([x, y]) => [x, y, z]),
      0.077,
      chrome,
    )
  for (let n = -2; n <= 2; n++)
    cord(
      headset,
      arc.slice(4, -4).map(([x, y]) => [x, y, n * 0.12]),
      0.148,
      black,
    )
  for (const s of [-1, 1]) {
    const ear = group(headset, 2.06 * s, 0.14, 0)
    ear.rotation.y = (s * Math.PI) / 2
    disk(ear, 1.0, 0.4, '#191619', 0, 0, 0.11)
    mesh(ear, new TorusGeometry(0.792, 0.242, 16, 56), black, 0, 0, 0.1)
    disk(ear, 0.96, 0.16, '#07070b', 0, 0, 0.34)
    disk(ear, 0.933, 0.39, '#bb2a13', 0, 0, 0.57)
    mesh(ear, new TorusGeometry(0.763, 0.167, 18, 56), red, 0, 0, 0.68)
    disk(ear, 0.776, 0.18, red, 0, 0, 0.753)
    disk(ear, 0.55, 0.025, '#e03512', 0, 0, 0.847)
    disk(ear, 0.515, 0.032, red, 0, 0, 0.855)
    for (let i = 0; i < 8; i++)
      box(ear, 0.095, 0.69, 0.026, 0.013, cream, 0, 0, 0.884).rotation.z = (i * Math.PI) / 4
    box(ear, 0.54, 0.58, 0.38, 0.083, black, 0, 1, 0.38)
    box(ear, 0.39, 0.19, 0.415, 0.035, '#3f3c40', 0, 1.06, 0.39)
    batch(ear)
  }
  batch(headset)
  await nextFrame()
  const base = group(body, 0, -1.74, 0)
  box(base, 3.16, 0.45, 2.02, 0.115, trim)
  box(base, 3.82, 0.31, 2.5, 0.11, cream, 0, -0.25, 0.03)
  box(base, 3.65, 0.1, 2.37, 0.04, '#665344', 0, -0.42, 0.03)
  batch(base)
  const keyboard = group(body, -0.15, -1.95, 2.36)
  keyboard.rotation.x = 0.12
  box(keyboard, 3.95, 0.3, 1.22, 0.123, '#b89a78')
  box(keyboard, 3.96, 0.21, 1.22, 0.098, cream, 0, 0.1, 0)
  box(keyboard, 3.68, 0.12, 1.025, 0.055, '#6f5845', 0, 0.167, 0)
  for (let row = 0; row < 4; row++) {
    for (let k = 0; k < 14; k++) {
      if (row === 3 && k > 3 && k < 10) continue
      const long = row === 3 && k === 3
      const color =
        (row === 0 && k === 0) || (row === 2 && k === 13)
          ? red
          : k === 0 || k === 13 || row === 3
            ? trim
            : cream
      box(
        keyboard,
        long ? 1.795 : 0.233,
        0.135,
        0.208,
        0.029,
        color,
        (k - 6.5 + (long ? 3 : 0)) * 0.26,
        0.258,
        (row - 1.5) * 0.244,
      )
    }
  }
  batch(keyboard)
  await nextFrame()
  const mouse = group(body, 2.36, -2, 1.99)
  mouse.rotation.y = -0.24
  box(mouse, 0.62, 0.36, 1.01, 0.17, cream)
  box(mouse, 0.54, 0.05, 0.96, 0.024, trim, 0, -0.123, 0)
  box(mouse, 0.046, 0.04, 0.36, 0.02, trim, 0, 0.16, -0.12)
  box(mouse, 0.08, 0.08, 0.16, 0.04, black, 0, 0.187, -0.056)
  batch(mouse)
  const wires = group(body)
  cord(
    wires,
    [
      [2.44, -2, 1.69],
      [2.62, -2.12, 1],
      [3.12, -2.12, 0.19],
      [3.15, -2.12, -0.61],
      [2.55, -2.12, -1.2],
      [1, -1.6, -1.1],
    ],
    0.042,
    black,
  )
  cord(
    wires,
    [
      [-2.52, -0.43, 0.34],
      [-2.7, -1.61, 0.56],
      [-2.89, -2.11, 1.51],
      [-2.72, -2.12, 1.98],
      [-2.21, -2.12, 1.84],
      [-1.73, -1.99, 1.02],
    ],
    0.056,
    black,
  )
  batch(wires)
  return {
    body,
    monitor,
    headset,
    base,
    keyboard,
    mouse,
    wires,
    drawScreen,
    box,
    star,
    batch,
    group,
    mesh,
    cord,
    print,
    disk,
  }
}
