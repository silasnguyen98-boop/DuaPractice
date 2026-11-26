import {lazy,Suspense,useState} from 'react'
import GardenPanel from './GardenPanel'
import type useLearningRoute from './useLearningRoute'
import './ShopPopup.css'
const ShopPage=lazy(()=>import('./ShopPage'))
export default function ShopPopup({route,onClose}:{route:ReturnType<typeof useLearningRoute>;onClose:()=>void}){
 const [busy,setBusy]=useState(false)
 return <GardenPanel title="Tiệm Dứa" className="shared-shop-popup" dismissible={!busy} onClose={()=>{if(!busy)onClose()}}><Suspense fallback={<p role="status">Đang mở Tiệm Dứa…</p>}><ShopPage embedded route={route} onBusyChange={setBusy}/></Suspense></GardenPanel>
}
