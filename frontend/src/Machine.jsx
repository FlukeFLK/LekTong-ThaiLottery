import { useEffect, useRef, useState } from 'react'
import { DIVE, still } from './lib.js'

/** เครื่องออกรางวัล 3 มิติ วาดโดย scene.js ใน Web Worker; ถ้าเบราว์เซอร์ไม่รองรับหรือโหลดไม่ได้ แสดง fallback แทน */
export default function Machine({ number, offset, diving, onReady, fallback = null, className }) {
  const ref = useRef(null), worker = useRef(null)
  const [state, setState] = useState('loading')
  useEffect(() => {
    const canvas = ref.current, done = s => { setState(s); onReady?.() }
    if (!canvas.transferControlToOffscreen) return done('failed')
    const w = worker.current = new Worker(new URL('./scene.js', import.meta.url), { type: 'module' })
    const size = () => [canvas.clientWidth, canvas.clientHeight, devicePixelRatio]
    w.onmessage = e => done(e.data)
    w.onerror = () => done('failed')
    const paper = canvas.transferControlToOffscreen()
    w.postMessage(['create', paper, { size: size(), number, offset, still: still() }], [paper])

    const sized = new ResizeObserver(() => w.postMessage(['resize', ...size()]))
    sized.observe(canvas)
    // หยุดวาดเมื่อเลื่อนพ้นจอ
    const seen = new IntersectionObserver(([e]) => w.postMessage(['play', e.isIntersecting]))
    seen.observe(canvas)
    const move = e => { if (e.pointerType === 'mouse') w.postMessage(['look', e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]) } // นิ้วแตะไม่มีตำแหน่งค้างให้หันตาม
    if (!still()) addEventListener('pointermove', move)
    return () => { sized.disconnect(); seen.disconnect(); removeEventListener('pointermove', move); w.terminate() }
  }, [])
  useEffect(() => { if (diving) worker.current?.postMessage(['dive', DIVE]) }, [diving])
  if (state === 'failed') return fallback
  return <canvas ref={ref} aria-hidden onPointerDown={() => worker.current?.postMessage(['blow'])} className={`${className} transition-opacity duration-700 ${state === 'ready' ? '' : 'opacity-0!'}`} />
}
