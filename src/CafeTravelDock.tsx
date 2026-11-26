import {useState} from 'react'
import {MessageCircle,ScrollText,Store,Trophy,Users} from 'lucide-react'
import GardenPanel from './GardenPanel'
import {MissionTabs} from './MissionsPage'
import RankingPopup from './RankingPopup'
import ShopPopup from './ShopPopup'
import type useLearningRoute from './useLearningRoute'
import './GardenTravelDock.css'

type Props={
 route:ReturnType<typeof useLearningRoute>
 shopOpen:boolean
 onShopChange:(open:boolean)=>void
 socialUnread:number
 onSocial:(tab:'friends'|'messages')=>void
}
export default function CafeTravelDock({route,shopOpen,onShopChange,socialUnread,onSocial}:Props){
 const [popup,setPopup]=useState<'missions'|'ranking'|null>(null)
 const [missionTab,setMissionTab]=useState<'daily'|'events'>('events')
 const close=()=>setPopup(null)
 const items=[
  {label:'Nhiệm vụ',tone:'is-missions',Icon:ScrollText,open:()=>setPopup('missions')},
  {label:'Cửa hàng',Icon:Store,open:()=>onShopChange(true)},
  {label:'BXH',tone:'is-ranking',name:'Bảng xếp hạng',Icon:Trophy,open:()=>setPopup('ranking')},
  {label:'Bạn bè',Icon:Users,open:()=>onSocial('friends')},
  {label:'Tin nhắn',Icon:MessageCircle,open:()=>onSocial('messages'),badge:socialUnread},
 ]
 return <>
  <nav className="garden-travel-dock cafe-travel-dock" aria-label="Menu Tiệm Trà Dứa">
   {items.map(({label,name,Icon,open,badge,tone})=><button type="button" key={label} className={`garden-travel-item ${tone??''}`} aria-label={name} aria-haspopup="dialog" onClick={open}>
    <span className="garden-travel-icon" aria-hidden="true"><Icon size={21}/>{!!badge&&<b>{badge>99?'99+':badge}</b>}</span><span>{label}</span>
   </button>)}
  </nav>
  {popup==='missions'&&<GardenPanel title="Nhiệm vụ" className="cafe-missions-popup" onClose={close}>
   <div className="missions-hub missions-hub-main"><MissionTabs tab={missionTab} onChange={setMissionTab}/></div>
  </GardenPanel>}
  {shopOpen&&<ShopPopup route={route} onClose={()=>onShopChange(false)}/>}
  {popup==='ranking'&&<RankingPopup route={route} initialRanking="level" onClose={close}/>}
 </>
}
