// เครื่องออกรางวัล 3 มิติ ทำงานใน Web Worker (ดู Machine.jsx) หน้าเว็บจึงไม่ค้างระหว่างเตรียมและวาดภาพ
import {
  ACESFilmicToneMapping, CanvasTexture, CapsuleGeometry, CustomBlending, DirectionalLight, Group, LatheGeometry, MathUtils, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, OneFactor, PerspectiveCamera, PMREMGenerator, Quaternion, Scene, SphereGeometry, SRGBColorSpace,
  TorusGeometry, Vector2, Vector3, WebGLRenderer, ZeroFactor,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import font from '@fontsource/prompt/files/prompt-latin-600-normal.woff2?url'
import { RADIUS, makeBalls, step } from './tumble.js'

const { lerp, clamp } = MathUtils
const ease = t => 1 - (1 - clamp(t, 0, 1)) ** 3

function ballTexture(digit, skin, disc, ink) {
  const c = new OffscreenCanvas(512, 256)
  const g = c.getContext('2d')
  g.fillStyle = skin; g.fillRect(0, 0, 512, 256)
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 92px Prompt, sans-serif'
  for (const x of [128, 384]) { // เลขอยู่สองด้านของลูก
    g.fillStyle = disc; g.beginPath(); g.arc(x, 128, 60, 0, 7); g.fill()
    g.fillStyle = ink; g.fillText(digit, x, 134)
  }
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace; t.anisotropy = 4
  return t
}

/**
 * วาดเครื่องลงใน canvas; size = [กว้าง, สูง, devicePixelRatio], number = เลขที่เรียงบนรางหน้าเครื่อง (ไม่ใส่ก็ได้)
 * offset = จอเต็มหน้า ให้เครื่องหลบข้อความ, still = ภาพนิ่งสำหรับคนที่ปิดภาพเคลื่อนไหว
 */
async function createMachine(canvas, { size, number = '', offset = false, still = false }) {
  fonts.add(await new FontFace('Prompt', `url(${font})`, { weight: 600 }).load())
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.toneMapping = ACESFilmicToneMapping
  const scene = new Scene(), camera = new PerspectiveCamera(35, 1, 0.05, 60), machine = new Group()
  const pmrem = new PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture
  scene.environmentIntensity = 0.55
  pmrem.dispose()
  const sun = new DirectionalLight('#ffd9a0', 2.6)
  sun.position.set(-3, 4, 5)
  const back = new DirectionalLight('#ff8a3c', 3)
  back.position.set(4, 1, -4)
  scene.add(sun, back, machine)

  const add = (geometry, material, parent = machine) => { const m = new Mesh(geometry, material); parent.add(m); return m }
  const gold = new MeshStandardMaterial({ color: '#f2a93f', metalness: 1, roughness: 0.22 })
  const sphere = new SphereGeometry(RADIUS, 32, 24)
  const skin = (d, ...colors) => new MeshStandardMaterial({ map: ballTexture(d, ...colors), roughness: 0.22 })

  // ลูกบอลในโถ สลับสีอ่อนเข้มตามเลขคู่คี่
  const skins = Array.from({ length: 10 }, (_, d) => d % 2 ? skin(d, '#8f3d0c', '#ffe9c4', '#5a2606') : skin(d, '#ffb648', '#fff6e4', '#5a2606'))
  const balls = makeBalls(26).map((b, i) => {
    const mesh = add(sphere, skins[i % 10])
    mesh.quaternion.random()
    return { ...b, mesh }
  })

  // โถแก้ว: บวกเฉพาะแสงสะท้อนและไม่แตะค่าโปร่งใสของ canvas จึงใสโดยไม่ต้องคำนวณการหักเห
  add(new SphereGeometry(1, 64, 48), new MeshStandardMaterial({ color: 'black', roughness: 0.03, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor, transparent: true, depthWrite: false, envMapIntensity: 2.2 }))
  add(new TorusGeometry(1.1, 0.075, 24, 120), gold)
  const lamps = Array.from({ length: 20 }, (_, i) => {
    const lamp = add(new SphereGeometry(0.028, 12, 12), new MeshBasicMaterial({ color: '#fff0d0' })), a = i * Math.PI / 10
    lamp.position.set(1.1 * Math.sin(a), 1.1 * Math.cos(a), 0.075)
    return lamp
  })
  add(new LatheGeometry([[0, -1.54], [0.9, -1.54], [0.86, -1.44], [0.5, -1.34], [0.36, -1.2], [0.42, -1.1], [0, -1.08]].map(p => new Vector2(...p)), 80), gold)

  // เลขที่ออก ลอยจากโถมาเรียงบนราง
  const won = [...number].map((d, i) => {
    const mesh = add(sphere, skin(d, '#ffb648', '#fff6e4', '#5a2606'))
    return { mesh, x: (i - (number.length - 1) / 2) * 0.4 }
  })
  if (number) {
    const rail = add(new CapsuleGeometry(0.035, number.length * 0.4, 8, 24), gold)
    rail.rotation.z = Math.PI / 2
    rail.position.set(0, -1.13, 1.15)
  }

  const pointer = new Vector2(), look = new Vector2(), axis = new Vector3(), spin = new Quaternion()
  let time = 0, last = 0, gust = 0, diving = 0, dive = 1, distance = 6

  function draw() {
    const born = still ? 1 : ease(time / 1.4)
    machine.scale.setScalar(lerp(0.7, 1, born))
    machine.rotation.set(0.1 + look.y * 0.18, look.x * 0.25 + (1 - born) * -1.6, 0)
    for (const { mesh, p } of balls) mesh.position.set(...p)
    won.forEach(({ mesh, x }, i) => {
      const t = still ? 1 : ease((time - 1 - i * 0.16) / 0.9)
      mesh.visible = t > 0
      mesh.position.set(x * t, lerp(0, -0.925, t) + Math.sin(t * Math.PI) * 0.5, 1.15 * t)
      mesh.rotation.x = (1 - t) * 9 - 0.1 // จบที่หันเลขเข้าหากล้อง
      mesh.scale.setScalar(lerp(0.4, 1.12, t))
    })
    lamps.forEach((lamp, i) => lamp.material.color.set(still || (i + Math.floor(time * 5)) % 4 ? '#ffb95e' : '#ffffff'))
    const t = diving ? clamp((time - diving) / dive, 0, 1) ** 2 : 0
    camera.position.set(lerp(0, machine.position.x, t), lerp(0, machine.position.y, t), lerp(distance, 0.2, t))
    renderer.render(scene, camera)
  }

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 1 / 30)
    last = now; time += dt
    gust *= 1 - dt
    step(balls, dt, 1 + gust)
    for (const { mesh, v } of balls) {
      const speed = Math.hypot(...v)
      if (speed > 0.01) mesh.quaternion.premultiply(spin.setFromAxisAngle(axis.set(v[2], 0.3 * speed, -v[0]).normalize(), speed * dt * 2.5))
    }
    look.lerp(pointer, 1 - Math.exp(-4 * dt))
    draw()
  }

  function resize(w, h, ratio) {
    if (!w || !h) return
    const aspect = w / h, wide = aspect > 1
    renderer.setPixelRatio(Math.min(ratio, 2))
    renderer.setSize(w, h, false)
    camera.aspect = aspect
    distance = Math.max(offset ? 6 : 5.4, (offset && wide ? 8.3 : 5.1) / aspect)
    // 0.315 = tan(มุมกล้อง/2): ชิดขวาให้พ้นข้อความซึ่งกว้าง 42% ของจอ โดยรางไม่ตกขอบ
    if (offset) machine.position.set(wide ? Math.min(distance * aspect * 0.315 - 1.75, 0.95) : 0, wide ? 0.2 : 0.2 * distance * 0.63, 0)
    else machine.position.set(0, 0.2, 0)
    camera.updateProjectionMatrix()
    draw()
  }

  if (still) for (let i = 0; i < 300; i++) step(balls, 1 / 60, 0.8)
  resize(...size)

  return {
    resize,
    play(on) { last = performance.now(); renderer.setAnimationLoop(on && !still ? frame : null) },
    look(x, y) { pointer.set(x, y) },
    blow() { gust = 1.6 },
    dive(seconds) { diving = time || 1e-6; dive = seconds; gust = 1.5 },
  }
}

// ข้อความจากหน้าเว็บ: ['create', canvas, options] แล้วตามด้วย [ชื่อคำสั่ง, ...ค่า]
let machine
onmessage = async ({ data: [command, ...args] }) => {
  try {
    if (command === 'create') { await (machine = createMachine(...args)); postMessage('ready') }
    else (await machine)[command](...args)
  } catch (e) {
    console.warn(e)
    postMessage('failed')
  }
}
