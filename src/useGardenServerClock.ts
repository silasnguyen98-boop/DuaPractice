import {useCallback,useEffect,useRef,useState} from 'react'
import type {GardenState} from './gardenModel'
// Extrapolate server time using monotonic elapsed time, never the device's wall clock.
export default function useGardenServerClock(){
 const sample=useRef<{server:number;tick:number}|null>(null)
 const [clock,setClock]=useState(Date.now)
 const syncClock=useCallback((garden:GardenState)=>{
  const server=Number.isFinite(garden.serverTime)?garden.serverTime!:Date.now()
  sample.current={server,tick:performance.now()};setClock(server)
 },[])
 useEffect(()=>{
  const timer=setInterval(()=>{const base=sample.current;if(base)setClock(base.server+Math.max(0,performance.now()-base.tick))},1000)
  return()=>clearInterval(timer)
 },[])
 return {clock,syncClock}
}
