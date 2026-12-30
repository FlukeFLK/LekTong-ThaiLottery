import { useEffect, useRef, useState } from 'react'
import { still } from './lib.js'

/** เครื่องออกรางวัล 3 มิติ; ถ้าเครื่องผู้ใช้ไม่มี WebGL หรือโหลดไม่ได้ แสดง fallback แทน */
export default function Machine({ number, offset, diving, onReady, fallback = null, className }) {
  const canvas = useRef(null), machine = useRef(null)
  const [state, setState] = useState('loading')
  useEffect(() => {
    let gone = false
    const done = s => { if (!gone) { setState(s); onReady?.() } }
    import('./scene.js')
      .then(s => gone ? null : s.createMachine(canvas.current, { number, offset, still: still() }))
      .then(m => { if (gone) m?.dispose(); else { machine.current = m; done('ready') } })
      .catch(() => done('failed'))
    return () => { gone = true; machine.current?.dispose(); machine.current = null }
  }, [])
  useEffect(() => { if (diving) machine.current?.dive() }, [diving])
  if (state === 'failed') return fallback
  return <canvas ref={canvas} aria-hidden className={`${className} transition-opacity duration-700 ${state === 'ready' ? '' : 'opacity-0!'}`} />
}
