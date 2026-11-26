import {Coffee,ScrollText,Trophy,Map,Store} from 'lucide-react'
import RouteLink from './RouteLink'
import type {LearningRoute} from './routeModel'
import './GardenTravelDock.css'
type Props={disabled:boolean;pending:number;onTravel:(section:LearningRoute['section'])=>void;onMaps:()=>void;onMissions:()=>void;onShop:()=>void;onRanking:()=>void;active?:'tea'|'garden'}
export default function GardenTravelDock({disabled,pending,onTravel,onMaps,onMissions,onShop,onRanking,active='garden'}:Props){

 return <nav className="garden-travel-dock" aria-label="Điểm đến và tính năng" onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()}>
  <RouteLink href="/tiem-tra-dua" active={active==='tea'} disabled={disabled} className={`garden-travel-item ${active==='tea'?'is-current':''}`} ariaLabel="Đến Tiệm Trà Dứa" onNavigate={()=>onTravel('pet-room')}><span className="garden-travel-icon"><Coffee size={21}/></span><span>Tiệm Trà Dứa</span></RouteLink>
  <button className="garden-travel-item is-missions" aria-label="Nhiệm vụ nông trại" disabled={disabled} onClick={onMissions}><span className="garden-travel-icon"><ScrollText size={21}/>{pending>0&&<b>{pending>9?'9+':pending}</b>}</span><span>Nhiệm vụ</span></button>
  <button className="garden-travel-item" disabled={disabled} onClick={onShop} aria-haspopup="dialog"><span className="garden-travel-icon"><Store size={21}/></span><span>Cửa hàng</span></button>
  <button className="garden-travel-item is-ranking" aria-label="Bảng xếp hạng Tài phiệt" disabled={disabled} onClick={onRanking} aria-haspopup="dialog"><span className="garden-travel-icon"><Trophy size={21}/></span><span>BXH</span></button>
  <button className="garden-travel-item" disabled={disabled} onClick={onMaps} aria-label="Bản đồ · Chuyển khu vườn" aria-haspopup="dialog"><span className="garden-travel-icon"><Map size={21}/></span><span>Bản đồ</span></button>
 </nav>
}
