import {useEffect,useRef,useState} from 'react'
import {Coins} from 'lucide-react'
import {useAuth} from './authState'
import type {GardenState} from './gardenModel'
import './DuaCoinBalance.css'
export default function DuaCoinBalance({disabled=false}:{disabled?:boolean}) {
 const {user}=useAuth()
 return user?<BalanceSession key={user.id} disabled={disabled}/>:null
}
function BalanceSession({disabled}:{disabled:boolean}) {
 const [coins,setCoins]=useState<number|null>(null)
 const version=useRef(-1)
 useEffect(()=>{
  const controller=new AbortController()
  const update=(garden:GardenState)=>{
   if(!Number.isSafeInteger(garden?.coins)||garden.coins<0||!Number.isSafeInteger(garden.version)||garden.version<version.current)return
   version.current=garden.version;setCoins(garden.coins)
  }
  const load=async()=>{
   if(document.visibilityState==='hidden')return
   try{
    const response=await fetch('/api/learning/garden',{cache:'no-store',signal:controller.signal})
    if(response.ok){const data=await response.json();if(!controller.signal.aborted)update(data.garden)}
   }catch{/* Keep the last known balance and retry when the page regains focus. */}
  }
  const refresh=()=>void load()
  const changed=(event:Event)=>{const garden=(event as CustomEvent<GardenState>).detail;if(garden)update(garden);else refresh()}
  void load()
  window.addEventListener('focus',refresh)
  document.addEventListener('visibilitychange',refresh)
  window.addEventListener('datalab-garden-changed',changed)
  return()=>{controller.abort();window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);window.removeEventListener('datalab-garden-changed',changed)}
 },[])
 const amount=coins===null?'—':new Intl.NumberFormat('vi-VN',{notation:coins>=100000?'compact':'standard',maximumFractionDigits:1}).format(coins)
 const label=coins===null?'DUA Coins: chưa tải được số dư. Mở khu vườn':`${coins.toLocaleString('vi-VN')} DUA Coins. Mở khu vườn`
 return <a className="navigation-dua-coins" href="/garden" aria-label={label} title={label} aria-disabled={disabled||undefined} onClick={event=>{if(disabled)event.preventDefault()}}><Coins size={17} aria-hidden="true"/><strong>{amount}</strong><span>DUA</span></a>
}
