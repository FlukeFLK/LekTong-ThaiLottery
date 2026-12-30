import { ArrowRight } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { DIVE, day, hideLoader, still, useData } from './lib.js'
import Machine from './Machine.jsx'
import { Button, MotionToggle } from './ui.jsx'

export default function Welcome() {
  const recent = useData('recent')
  const [leaving, setLeaving] = useState(false)
  const draw = recent.data?.draws[0]

  useEffect(() => {
    const timer = setTimeout(hideLoader, 6000) // เน็ตช้า: ให้เข้าเว็บได้โดยไม่ต้องรอภาพ 3 มิติ
    return () => clearTimeout(timer)
  }, [])
  useEffect(() => {
    if (!leaving) return
    const timer = setTimeout(() => { location.hash = 'home' }, still() ? 0 : DIVE * 1000)
    return () => clearTimeout(timer)
  }, [leaving])

  return (
    <motion.main animate={{ opacity: leaving ? 0 : 1 }} transition={{ delay: leaving ? DIVE * 0.6 : 0, duration: DIVE * 0.4 }}
      className="relative h-svh min-h-[34rem] overflow-hidden bg-radial-[at_50%_32%] from-[#7a4313] via-[#2f1d13] to-bg to-75% side:min-h-80 side:bg-radial-[at_68%_42%]">
      {!recent.loading && <Machine number={draw?.first[0]} offset diving={leaving} onReady={hideLoader} className="absolute inset-0 size-full" />}
      <motion.div animate={{ opacity: leaving ? 0 : 1, x: leaving ? -40 : 0 }}
        className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-bg from-55% px-6 pt-16 pb-10 *:pointer-events-auto side:inset-y-0 side:right-auto side:flex side:w-[42%] side:flex-col side:items-start side:justify-center side:bg-none side:py-4 side:pr-0 side:pl-[6vw]">
        <h1 className="text-6xl leading-tight font-semibold side:text-[min(7.5vw,18vh)] side:leading-tight">เลข<span className="text-gold">ทอง</span></h1>
        <p className="mt-2 max-w-md text-lg leading-relaxed xl:mt-4 xl:text-xl xl:leading-relaxed">ผลสลากกินแบ่งรัฐบาลย้อนหลังถึงปี 2559 ตรวจรางวัลและดูสถิติได้ในที่เดียว</p>
        {draw && <p className="mt-3 text-soft">รางวัลที่ 1 งวด {day(draw.date)} <b className="font-semibold tracking-wider text-gold tabular-nums">{draw.first[0]}</b></p>}
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 side:mt-[4vh]">
          <Button onClick={() => setLeaving(true)} disabled={leaving} className="inline-flex items-center gap-2">เข้าสู่เว็บ<ArrowRight className="size-5" aria-hidden /></Button>
          <a href="#check" className="inline-flex min-h-12 items-center underline decoration-gold/60 underline-offset-8 hover:decoration-gold">ตรวจรางวัลเลย</a>
        </div>
      </motion.div>
      <MotionToggle className="absolute top-4 right-4" />
    </motion.main>
  )
}
