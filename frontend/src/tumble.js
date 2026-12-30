// ลูกบอลในโถแก้วรัศมี 1: แรงโน้มถ่วง ลมเป่าจากก้นโถ และการชนกัน
export const RADIUS = 0.17

export const makeBalls = count => Array.from({ length: count }, (_, i) => {
  // เรียงเป็นเกลียวให้เริ่มโดยไม่ซ้อนกัน
  const y = -0.6 + 1.2 * i / count, a = i * 2.4
  return { p: [0.5 * Math.cos(a), y, 0.5 * Math.sin(a)], v: [0, 0, 0] }
})

/** เดินเวลา dt วินาที; power = แรงลม (0 คือปล่อยให้กองก้นโถ) */
export function step(balls, dt, power) {
  for (const { p, v } of balls) {
    const jet = power * Math.exp(-(p[0] ** 2 + p[2] ** 2) * 7) // แรงตรงแกนกลาง ลูกบอลจึงพุ่งขึ้นแล้วไหลลงข้างโถ
    v[0] += (-p[2] * 2 * power + (Math.random() - 0.5) * 30 * jet) * dt
    v[1] += (-5 + 20 * jet) * dt
    v[2] += (p[0] * 2 * power + (Math.random() - 0.5) * 30 * jet) * dt
    for (let k = 0; k < 3; k++) {
      v[k] *= 1 - 0.7 * dt
      p[k] += v[k] * dt
    }
  }
  for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
    const a = balls[i], b = balls[j]
    const n = a.p.map((x, k) => b.p[k] - x), d = Math.hypot(...n)
    if (d >= 2 * RADIUS || d === 0) continue
    const hit = n.reduce((s, x, k) => s + (a.v[k] - b.v[k]) * x / d, 0)
    for (let k = 0; k < 3; k++) {
      const u = n[k] / d, push = (RADIUS - d / 2) * u, bounce = Math.max(0, hit) * 0.85 * u
      a.p[k] -= push; b.p[k] += push
      a.v[k] -= bounce; b.v[k] += bounce
    }
  }
  const wall = 0.97 - RADIUS
  for (const { p, v } of balls) {
    const d = Math.hypot(...p)
    if (d <= wall) continue
    const out = Math.max(0, p.reduce((s, x, k) => s + v[k] * x / d, 0)) * 1.6
    for (let k = 0; k < 3; k++) {
      v[k] -= out * p[k] / d
      p[k] *= wall / d
    }
  }
}
