import { Coffee, Download, X } from 'lucide-react'
import qr from './donate-qr.png'

/** ปุ่มเลี้ยงกาแฟมุมขวาล่าง; popover ของเบราว์เซอร์ปิดเองเมื่อกด Esc หรือแตะข้างนอก */
export default function Donate() {
  return (
    <>
      <button popoverTarget="donate" aria-label="เลี้ยงกาแฟผู้พัฒนา" className="gold fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-20 inline-flex size-14 items-center justify-center gap-2 rounded-full shadow-lg shadow-black/40 transition hover:brightness-110 active:scale-95 lg:bottom-4 lg:w-auto lg:px-5">
        <Coffee className="size-6" aria-hidden /><span className="hidden lg:inline">เลี้ยงกาแฟ</span>
      </button>
      <div id="donate" popover="auto" role="dialog" aria-labelledby="donate-title" className="card inset-auto right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] max-h-[calc(100dvh-6rem)] w-76 max-w-[calc(100vw-2rem)] overflow-y-auto p-4 text-ink shadow-2xl shadow-black/60 lg:bottom-22">
        <div className="flex items-start gap-3">
          <div className="mr-auto">
            <h2 id="donate-title" className="font-semibold">เลี้ยงกาแฟผู้พัฒนา</h2>
            <p className="text-sm text-soft">สแกนด้วยแอปธนาคาร ใส่จำนวนได้ตามใจ</p>
          </div>
          <button popoverTarget="donate" popoverTargetAction="hide" aria-label="ปิด" className="-mt-1.5 -mr-1.5 grid size-11 shrink-0 place-items-center rounded-xl hover:bg-raised"><X className="size-5" aria-hidden /></button>
        </div>
        <img src={qr} width="590" height="924" loading="lazy" alt="QR พร้อมเพย์สำหรับโอนเข้าบัญชี นาย พัชรพล ภักตรชื่น" className="mt-3 h-auto w-full rounded-2xl" />
        <a href={qr} download="lektong-donate-qr.png" className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-raised text-sm hover:bg-line"><Download className="size-4 text-gold" aria-hidden />บันทึกรูป QR</a>
      </div>
    </>
  )
}
