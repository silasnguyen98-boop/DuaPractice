import {useCallback,useEffect,useRef,useState} from 'react'
import type {RefObject} from 'react'

type CameraOptions={board:RefObject<HTMLDivElement|null>;position:RefObject<{x:number;y:number}>;enabled:boolean}
const clamp=(value:number,max:number)=>Math.max(0,Math.min(Math.max(0,max),value))

// Camera movement stays local: no extra network events or React renders per frame.
export default function useCafeCamera({board,position,enabled}:CameraOptions){
 const viewport=useRef<HTMLDivElement>(null),miniView=useRef<HTMLSpanElement>(null)
 const following=useRef(true),snapNext=useRef(true),[cameraFollowing,setCameraFollowing]=useState(true)
 const focusCamera=useCallback((snap=false)=>{following.current=true;snapNext.current=snap;setCameraFollowing(true)},[])
 const pauseCamera=useCallback(()=>{following.current=false;setCameraFollowing(false)},[])
 const lookAt=useCallback((x:number,y:number)=>{
  const view=viewport.current,world=board.current;if(!view||!world)return
  pauseCamera()
  view.scrollTo({left:clamp(world.offsetWidth*x/100-view.clientWidth/2,world.offsetWidth-view.clientWidth),top:clamp(world.offsetHeight*y/100-view.clientHeight*.55,world.offsetHeight-view.clientHeight)})
 },[board,pauseCamera])
 useEffect(()=>{
  const view=viewport.current,world=board.current
  if(!enabled||!view||!world)return
  let frame=0,last=0,worldWidth=0,worldHeight=0,viewWidth=0,viewHeight=0
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
  const measure=()=>{worldWidth=world.offsetWidth;worldHeight=world.offsetHeight;viewWidth=view.clientWidth;viewHeight=view.clientHeight;snapNext.current=true}
  const resize=new ResizeObserver(measure);resize.observe(view);resize.observe(world);measure()
  function tick(time:number){
   const elapsed=last?Math.min(64,time-last):16;last=time
   let left=view!.scrollLeft,top=view!.scrollTop
   if(following.current&&!document.hidden){
    const x=clamp(position.current.x/100*worldWidth-viewWidth/2,worldWidth-viewWidth)
    const y=clamp(position.current.y/100*worldHeight-viewHeight*.57,worldHeight-viewHeight)
    const amount=snapNext.current||reduced.matches?1:1-Math.exp(-elapsed/110)
    const dx=x-left,dy=y-top
    if(Math.abs(dx)>.5)left=Math.abs(dx)<1.5?x:left+dx*amount
    if(Math.abs(dy)>.5)top=Math.abs(dy)<1.5?y:top+dy*amount
    if(Math.abs(dx)>.5||Math.abs(dy)>.5)view!.scrollTo(left,top)
    snapNext.current=false
   }
   const mini=miniView.current
   if(mini&&mini.getClientRects().length&&worldWidth&&worldHeight){
    mini.style.left=`${left/worldWidth*100}%`;mini.style.top=`${top/worldHeight*100}%`
    mini.style.width=`${viewWidth/worldWidth*100}%`;mini.style.height=`${viewHeight/worldHeight*100}%`
   }
   frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
  return()=>{cancelAnimationFrame(frame);resize.disconnect()}
 },[board,position,enabled])
 return {viewport,miniView,cameraFollowing,focusCamera,pauseCamera,lookAt}
}
