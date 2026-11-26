import {formatDua} from './duaCurrency.mjs'
import {useLayoutEffect,useState} from 'react'
import {createPortal} from 'react-dom'
import './GardenHarvest.css'
export type GardenSaleReward={id:number;coins:number;x:number;y:number}
export default function GardenSaleEffect({reward}:{reward:GardenSaleReward|null}){
 const [host,setHost]=useState<HTMLElement|null>(null)
 useLayoutEffect(()=>{
  if(reward)setHost(document.querySelector<HTMLElement>('.garden-overlay-panel[open]')??document.body)
 },[reward])
 if(!reward||!host)return null
 return createPortal(<span key={reward.id} className="garden-harvest-effect garden-sale-effect" style={{left:reward.x,top:reward.y}} aria-hidden="true"><span className="garden-harvest-coins">+{formatDua(reward.coins)} DUA</span><i/><i/><i/><i/></span>,host)
}
