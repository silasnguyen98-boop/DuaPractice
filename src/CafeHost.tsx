import {useState} from 'react'
import {Coffee} from 'lucide-react'
import CompanionArt from './CompanionArt'
import './CafeHost.css'

export const CAFE_HOST_POSITION={x:50,y:34}
export default function CafeHost({onOrder}:{onOrder:()=>void}){
 const [greetingOpen,setGreetingOpen]=useState(false)
 return <div className="cafe-host" style={{left:`${CAFE_HOST_POSITION.x}%`,top:`${CAFE_HOST_POSITION.y}%`}}>
  {greetingOpen&&<div className="cafe-host-greeting" id="cafe-host-greeting"><span>DỨA MỜI BẠN GHÉ CHƠI</span><p>Tiệm Trà Dứa sắp khai trương rồi! Chọn một món ở quầy, rồi tìm chỗ ngồi nhâm nhi ly nước nha.</p><span className="cafe-host-greeting-heart" aria-hidden="true">♡</span></div>}
  <button type="button" className="cafe-host-character" aria-label="Trò chuyện với chủ quán Dứa" aria-expanded={greetingOpen} aria-controls={greetingOpen?'cafe-host-greeting':undefined} onClick={()=>setGreetingOpen(open=>!open)}>
   <span className="cafe-host-name">Dứa <small>· chủ quán</small></span>
   <span className="cafe-host-art" aria-hidden="true"><CompanionArt species="data-barista"/></span>
  </button>
  <button type="button" className="cafe-host-order" onClick={onOrder} aria-label="Xem menu đồ uống"><Coffee size={12}/>Xem menu</button>
 </div>
}
