import {useEffect,useRef} from 'react'
import {Gift,ArrowRight,Check} from 'lucide-react'
import GardenPanel from './GardenPanel'
import GardenCow from './GardenCow'
import GardenSnake from './GardenSnake'
import './GardenWelcomeGift.css'

export default function GardenWelcomeGift({busy,error,full,onClose,onChoose}:{busy:boolean;error:string;full:boolean;onClose:()=>void;onChoose:(animal:'cow'|'snake')=>void}){
 const heading=useRef<HTMLHeadingElement>(null)
 useEffect(()=>{heading.current?.focus({preventScroll:true})},[])
 return <GardenPanel title="Quà nhập hội nông dân" className="garden-welcome-panel" dismissible={!busy} onClose={onClose}>
  <section className="garden-welcome-gift">
   <div className="garden-welcome-intro"><span className="garden-welcome-seal" aria-hidden="true"><Gift size={25}/></span><p className="garden-welcome-eyebrow">MÓN QUÀ ĐẦU TIÊN</p><h3 ref={heading} tabIndex={-1}>Một khu vườn, một người bạn.</h3><p>Chọn bạn đồng hành để nông trại thêm rộn ràng.</p></div>
   <div className="garden-welcome-choices">
    <button disabled={busy||full} onClick={()=>onChoose('cow')} aria-label="Nhận Bò sữa"><span className="garden-welcome-portrait portrait-cow"><GardenCow growth={0}/></span><span className="garden-welcome-personality">ĐỒNG ĐỘI CHILL</span><strong>Bò sữa</strong><span>Chăm gặm cỏ, ít drama.</span><b>Chọn bạn bò <ArrowRight size={15}/></b></button>
    <button disabled={busy||full} onClick={()=>onChoose('snake')} aria-label="Nhận Rắn xanh"><span className="garden-welcome-portrait portrait-snake"><GardenSnake growth={0}/></span><span className="garden-welcome-personality">CAO THỦ DEADLINE</span><strong>Rắn xanh</strong><span>Không chân vẫn chạy deadline.</span><b>Chọn bạn rắn <ArrowRight size={15}/></b></button>
   </div>
   <small className="garden-welcome-note"><Check size={14}/> Miễn phí · Chọn 1 bạn · Nhận một lần</small>
   {full&&<p className="garden-welcome-full" role="status">Đồng cỏ đã đầy vật nuôi. Bạn cứ chăm vườn trước, quà vẫn chờ khi có chỗ nhé!</p>}
   <button className="garden-welcome-later" disabled={busy} onClick={onClose}>Để sau</button>
   {busy&&<p role="status">Đang đón bạn mới về trại…</p>}
   {error&&<p role="alert">{error}</p>}
  </section>
 </GardenPanel>
}
