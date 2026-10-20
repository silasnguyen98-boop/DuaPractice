import {Backpack,BookOpen,ClipboardList,Flower2,Store} from 'lucide-react'
export default function GardenDock({onInventory,onShop,onMissions,onJournal}:{onInventory:()=>void;onShop:()=>void;onMissions:()=>void;onJournal:()=>void}){
 return <nav className="garden-farm-dock" aria-label="Tiện ích khu vườn"><button className="is-active" aria-current="page" onClick={()=>window.scrollTo({top:0,behavior:'instant'})}><Flower2/><span>Vườn</span></button><button onClick={onInventory}><Backpack/><span>Kho đồ</span></button><button onClick={onShop}><Store/><span>Cửa hàng</span></button><button onClick={onMissions}><ClipboardList/><span>Nhiệm vụ</span></button><button onClick={onJournal}><BookOpen/><span>Nhật ký</span></button></nav>
}
