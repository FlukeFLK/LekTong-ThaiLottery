import assert from 'node:assert/strict'
import test from 'node:test'
import { RADIUS, makeBalls, step } from './tumble.js'

test('ลูกบอลอยู่ในโถเสมอ ลอยเมื่อมีลม และกองก้นโถเมื่อไม่มีลม', () => {
  const balls = makeBalls(26)
  const run = power => {
    let height = 0
    for (let i = 0; i < 900; i++) {
      step(balls, i % 50 ? 1 / 60 : 1 / 30, power)
      for (const { p } of balls) {
        assert.ok(Math.hypot(...p) <= 0.97 - RADIUS + 1e-9)
        height += p[1] / balls.length / 900
      }
    }
    return height
  }
  const windy = run(1), calm = run(0)
  assert.ok(windy > calm + 0.1, `${windy} ${calm}`)
})
