import {ArrowLeft,Coins,Coffee,Droplets,Plus,Sprout,Leaf} from 'lucide-react'
import type {ReactNode} from 'react'
import {AccountButton} from './AuthContext'
import {formatDua} from './duaCurrency.mjs'
import NotificationBell from './NotificationBell'
import RouteLink from './RouteLink'
import './GameAreaHeader.css'

const resourceTypes={
 coins:{label:'DUA Coins',Icon:Coins},
 water:{label:'Nước tưới',Icon:Droplets},
 fertilizer:{label:'Phân bón',Icon:Leaf},
}
export function GameResource({kind,value,onClick,action}:{kind:keyof typeof resourceTypes;value:number;onClick:()=>void;action:string}){
 const {label,Icon}=resourceTypes[kind]
 const amount=kind==='coins'?formatDua(value):value.toLocaleString('vi-VN')
 return <button type="button" className={`game-area-resource is-${kind}`} aria-label={`${label}: ${amount}. ${action}`} title={`${label}: ${amount}`} onClick={onClick}>
  <span className="game-area-resource-icon" aria-hidden="true"><Icon size={18}/></span><strong>{amount}</strong><span className="game-area-resource-add" aria-hidden="true"><Plus size={14}/></span>
 </button>
}
export default function GameAreaHeader({area,onStudy,resources,status}:{area:'garden'|'cafe';onStudy:()=>void;resources?:ReactNode;status?:ReactNode}){
 return <header className={`game-area-header is-${area}`} aria-label={area==='garden'?'Điều hướng Vườn Dứa':'Điều hướng Tiệm Trà Dứa'}>
  <div className="game-area-start">
   <RouteLink href="/theory" active={false} onNavigate={onStudy} className="game-area-back" ariaLabel="Về học tập" title="Về học tập"><ArrowLeft size={22} aria-hidden="true"/></RouteLink>
   <div className="game-area-heading">
    <span className="game-area-emblem" aria-hidden="true">{area==='garden'?<Sprout size={25}/>:<Coffee size={25}/>}</span>
    <div>
     <h1>{area==='garden'?'Vườn Dứa':'Tiệm Trà Dứa'}</h1>
     {status}
    </div>
   </div>
  </div>
  <div className="game-area-end">
   {resources&&<div className="game-area-resources" role="group" aria-label="Tài nguyên">{resources}</div>}
   <div className="game-area-account"><NotificationBell/><AccountButton/></div>
  </div>
 </header>
}
