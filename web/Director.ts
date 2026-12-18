import {
  DirectionalLight,
  HemisphereLight,
  Mesh,
  OrthographicCamera,
  Scene,
  WebGLRenderer,
  MathUtils,
  TorusGeometry,
  CylinderGeometry,
  MeshStandardMaterial,
  MeshBasicMaterial,
} from 'three'
import { machine, nextFrame } from './machine'
import type { Film } from './Field'

const { smoothstep, damp } = MathUtils
function cue(p: number, i: number) {
  return 1 - smoothstep(Math.abs(p - i), 0.2, 0.72)
}

export async function run(canvas: HTMLCanvasElement, live: { current: Film }, ready: () => void) {
  const renderer = new WebGLRenderer({
    alpha: true,
    antialias: true,
    canvas,
    powerPreference: 'low-power',
  })
  await nextFrame()
  const stage = new Scene()
  const camera = new OrthographicCamera(-4, 4, 4, -4, 0.1, 80)
  const {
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
  } = await machine()
  stage.add(body)
  const light = new DirectionalLight('#fff1e0', 2.28),
    edge = new DirectionalLight('#fffada', 2.05)
  light.position.set(-3.8, 5, 4.5)
  edge.position.set(4, 4, -4)
  stage.add(light, edge, new HemisphereLight('#fffaff', '#ffc59a', 1.54))
  const ink = '#27242c',
    red = '#ff4820',
    paper = '#fffae4',
    yellow = '#ffc331'
  // Each prop has its own pivot and travels with the desktop as it turns.
  const pages = Array.from({ length: 3 }, (_, i) => {
    const g = group(body)
    box(g, 1.14, 1.43, 0.08, 0.035, paper)
    box(g, 0.52, 0.18, 0.02, 0, [red, '#449356', '#734abb'][i], -0.16, 0.45, 0.05)
    for (let j = 0; j < 5; j++)
      box(g, j === 4 ? 0.46 : 0.83, 0.05, 0.03, 0, ink, 0, 0.19 - j * 0.15, 0.05)
    batch(g)
    return g
  })
  const lens = group(body)
  mesh(lens, new TorusGeometry(0.76, 0.11, 16, 56), ink)
  disk(
    lens,
    0.74,
    0.024,
    new MeshBasicMaterial({ color: '#d6fff6', transparent: true, opacity: 0.27 }),
    0,
    0,
    0,
  )
  cord(
    lens,
    [
      [-0.63, -0.63, 0],
      [-0.8, -0.8, 0],
      [-1.5, -1.5, 0],
    ],
    0.17,
    red,
  )
  cord(
    lens,
    [
      [0.02, 0.56, 0],
      [0.28, 0.49, 0],
      [0.49, 0.27, 0],
    ],
    0.044,
    paper,
  )
  batch(lens)
  const servers = pages.map((_, i) => {
    const g = group(body)
    box(g, 4, 0.55, 2.37, 0.11, ink)
    box(g, 3.88, 0.45, 0.11, 0.04, '#514952', 0, 0, 1.18)
    for (let j = 0; j < 13; j++) box(g, 0.094, 0.25, 0.045, 0.02, '#161318', -1.65 + j * 0.145, 0, 1.24)
    print(g, ['CODE', 'TEXT', 'VISION'][i], 0.83, 0.8, 0, 1.24, paper)
    const lamp = new MeshBasicMaterial()
    disk(g, 0.104, 0.068, lamp, 1.58, 0, 1.24)
    batch(g)
    return { g, lamp }
  })
  await nextFrame()
  const disks = Array.from({ length: 4 }, (_, i) => {
    const g = group(body)
    box(g, 2.8, 2.8, 0.22, 0.09, [red, '#b592ff', '#53bc9a', yellow][i])
    box(g, 2.1, 1.37, 0.04, 0.018, paper, 0, -0.54, 0.12)
    box(g, 1.55, 0.97, 0.04, 0.018, ink, 0.22, 0.91, 0.12)
    box(g, 0.42, 0.74, 0.05, 0.015, '#bbb9b4', 0.66, 0.91, 0.15)
    print(g, ['AGENTS', 'PHOTOS', 'TITANIC', 'NLP'][i], 1.76, 0, -0.4, 0.153)
    box(g, 1.6, 0.037, 0.02, 0, ink, 0, -0.97, 0.16)
    batch(g)
    return g
  })
  const cup = group(body)
  const brass = new MeshStandardMaterial({ color: '#ffb71b', metalness: 0.25, roughness: 0.31 })
  mesh(cup, new CylinderGeometry(0.96, 0.46, 1.24, 36), brass, 0, 0.7, 0)
  mesh(cup, new TorusGeometry(0.96, 0.066, 10, 42), brass, 0, 1.32, 0).rotation.x = Math.PI / 2
  for (const s of [-1, 1]) mesh(cup, new TorusGeometry(0.44, 0.085, 10, 32), brass, s * 0.92, 0.72, 0)
  mesh(cup, new CylinderGeometry(0.17, 0.28, 0.67), brass, 0, -0.21, 0)
  box(cup, 1.38, 0.4, 0.97, 0.09, ink, 0, -0.61, 0)
  print(cup, 'TOP 5', 1, 0, -0.61, 0.505, paper)
  star(cup, 0.31, 0, 0.81, 0.87, red)
  batch(cup)
  const letter = group(body)
  box(letter, 2.9, 1.85, 0.15, 0.065, paper)
  cord(
    letter,
    [
      [-1.37, 0.82, 0.1],
      [0, -0.12, 0.1],
      [1.37, 0.82, 0.1],
    ],
    0.033,
    ink,
  )
  star(letter, 0.38, 0, -0.07, 0.15, red)
  batch(letter)
  await nextFrame()
  const gears = group(body)
  for (let i = 0; i < 3; i++) {
    const g = group(gears, -2 + i * 2, 0, 0)
    for (let k = 0; k < 6; k++)
      box(g, 1.41, 0.26, 0.28, 0.045, i === 1 ? yellow : red).rotation.z = (k * Math.PI) / 6
    disk(g, 0.49, 0.33, ink, 0, 0, 0)
    disk(g, 0.24, 0.35, paper, 0, 0, 0)
    batch(g)
  }
  await nextFrame()
  const props = [...pages, lens, ...servers.map((s) => s.g), ...disks, cup, letter, gears]
  let id = 0,
    last = 0,
    clock = 0,
    first = true,
    yaw = 0,
    p = 0,
    pitch = 0,
    prevKey = ''
  function measure() {
    const n = Math.max(1, canvas.clientWidth)
    renderer.setPixelRatio(Math.min(devicePixelRatio, n < 450 ? 1.65 : 1.5))
    renderer.setSize(n, n, false)
    prevKey = ''
  }
  measure()
  const resize = new ResizeObserver(measure)
  resize.observe(canvas)
  function animate(now: number) {
    id = requestAnimationFrame(animate)
    const dt = Math.min(0.06, (now - last) / 1000)
    if (document.hidden || (!first && now - last < (canvas.clientWidth < 450 ? 31 : 15))) return
    last = now
    const { position, spin, tilt, paused, claim, router, heart } = live.current
    const still = paused || first
    const key = [position, spin, tilt, claim, router, heart].join(':')
    if (paused && prevKey === key && !first) return
    prevKey = key
    if (!paused) clock += dt
    p = still ? position : damp(p, position, 11, dt)
    yaw = still ? spin : damp(yaw, spin, heart ? 5 : 13, dt)
    pitch = still ? tilt : damp(pitch, tilt, 8, dt)
    const chapter = Math.round(p)
    const wave = paused ? 0 : Math.sin(clock * 1.7)
    const verify = cue(p, 1),
      rack = cue(p, 2),
      files = cue(p, 3),
      deploy = cue(p, 4),
      award = cue(p, 5),
      about = cue(p, 6),
      mail = cue(p, 7)
    const open = Math.max(verify, rack, files, deploy, award, mail)
    const transition = Math.sin(p * Math.PI) ** 2
    const angle = [-0.44, 0.21, -0.3, 0.38, -0.54, 0.21, -0.44, 0.33]
    const index = Math.min(6, Math.floor(p))
    body.rotation.y =
      yaw +
      MathUtils.lerp(angle[index], angle[index + 1], p - index) +
      Math.sin(p * 2 * Math.PI) * 0.24 +
      wave * 0.052 +
      Math.PI * 2 * smoothstep(p, 2.23, 2.91)
    body.rotation.z = Math.sin(p * Math.PI) * 0.078 + (heart && !paused ? Math.sin(clock * 7) * 0.08 : 0)
    body.position.y = -0.25 + wave * 0.068 + 0.23 * transition + about * 0.07
    camera.position.set(0, 4.4 + pitch + transition * 3 + files * 1.35 - open * 1.6, 17)
    camera.lookAt(0, 0, 0)
    camera.zoom =
      1.04 + transition * 0.045 + about * 0.04 - open * 0.115 - 0.085 * Math.abs(Math.sin(yaw))
    camera.updateProjectionMatrix()
    monitor.position.y = 0.18 + rack * 1.14 + files * 0.55 + deploy * 0.55 - award * 0.76
    monitor.scale.setScalar(1 - 0.18 * rack - 0.26 * files - 0.16 * award)
    headset.scale.setScalar(1 - 0.995 * Math.max(award, files, verify, rack, deploy))
    headset.position.y = 1.62 * (1 - headset.scale.x)
    const desk = 1 - smoothstep(open, 0.13, 0.99)
    for (const part of [keyboard, mouse, wires, base]) part.scale.setScalar(Math.max(0.001, desk))
    keyboard.position.z = 2.36 + 0.65 * transition
    keyboard.rotation.x = 0.12 + 0.27 * transition
    pages.forEach((page, i) => {
      page.position.set(2.46 + 0.31 * Math.sin(p * 3 + i), 1.85 - i * 1.64 + 0.1 * wave, 1.62)
      page.rotation.z = (i - 1) * -0.26 + 0.13 * wave
      page.scale.setScalar(verify * (claim[i] === '1' ? 1 : 0.35))
    })
    lens.position.set(
      -1.98 + Math.sin(p * 4 + 0.75) * 0.45 + 0.2 * wave,
      -0.43 + Math.cos(p * 5) * 0.63,
      2.58,
    )
    lens.scale.setScalar(verify)
    servers.forEach(({ g, lamp }, i) => {
      const active = router[i] === '1'
      g.position.set(0, -0.66 - i * 0.79, active ? 1.15 : 0.11)
      g.rotation.y = 0.2 * Math.sin(5 * p + i)
      g.scale.setScalar(rack)
      lamp.color.set(active ? '#80ff7b' : router[i] === '2' ? '#ffc449' : '#fc6750')
    })
    disks.forEach((g, i) => {
      g.position.set((i - 1.5) * 1.12, -1.04 + 0.14 * Math.sin(clock * 2 + i), 1.5 + 0.33 * i)
      g.rotation.z = (1.5 - i) * 0.28 - 0.19 * Math.sin(p * 4)
      g.scale.setScalar(files * 0.85)
    })
    gears.scale.setScalar(deploy)
    gears.position.set(0, -1.68, 1.4)
    gears.children.forEach((part, i) => (part.rotation.z = (i === 1 ? -1 : 1) * (clock * 0.71 + p * 2)))
    cup.scale.setScalar(award)
    cup.position.set(0.08, 1.89 + 0.1 * wave, 0)
    cup.rotation.y = Math.sin(p * 6) * 0.43
    letter.scale.setScalar(mail)
    letter.position.set(0.22, -1.27 + 0.17 * wave, 2.56)
    letter.rotation.z = -0.17
    props.forEach((g) => (g.visible = g.scale.x > 0.005))
    drawScreen(
      chapter,
      clock % 4.7 > 4.49,
      heart,
      Math.floor(clock * 5) % 12,
      chapter === 1 ? claim : router,
    )
    renderer.render(stage, camera)
    if (first) {
      ready()
      first = false
    }
  }
  camera.position.set(0, 4.4, 17)
  camera.lookAt(0, 0, 0)
  await renderer.compileAsync(stage, camera)
  await nextFrame()
  animate(performance.now())
  return () => {
    cancelAnimationFrame(id)
    resize.disconnect()
    stage.traverse((m) => {
      if (m instanceof Mesh) {
        m.geometry.dispose()
        m.material.map?.dispose()
        m.material.dispose()
      }
    })
    renderer.dispose()
  }
}
