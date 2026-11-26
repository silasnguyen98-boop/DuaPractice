import {useEffect,useRef,useState,type RefObject} from 'react'
import {createFarmNavigation,type FarmPoint,type FarmRect} from './gardenAnimalNavigation'
export default function useGardenExplorer(root:RefObject<HTMLDivElement|null>,enabled:boolean,paused:boolean){
 const [host,setHost]=useState<HTMLElement|null>(null),[back,setBack]=useState(false),[following,setFollowing]=useState(false),[walking,setWalking]=useState(false)
 const pause=useRef(paused),walk=useRef(false),follow=useRef(false),recenter=useRef<()=>void>(()=>{}),direction=useRef<(x:number,y:number)=>void>(()=>{})
 pause.current=paused
 walk.current=walking
 useEffect(()=>{
  const viewport=root.current?.closest<HTMLElement>('.garden-world-viewport');if(!viewport)return
  viewport.dataset.gardenMode=walking?'walking':'farming'
  return()=>{delete viewport.dataset.gardenMode}
 },[walking,enabled,root])
 useEffect(()=>{
  const node=root.current,world=node?.closest<HTMLElement>('.garden-reference-world'),viewport=world?.closest<HTMLElement>('.garden-world-viewport');if(!enabled||!node||!world||!viewport)return
  setHost(viewport.parentElement);let frame=0,last=performance.now(),moving=false,face=false,nav:ReturnType<typeof createFarmNavigation>|null=null,waypoints:FarmPoint[]=[],keys=new Set<string>(),touch:{x:number;y:number}|null=null,position={x:world.clientWidth*.5,y:Math.min(660,world.clientHeight*.4)},initialized=false,navDirty=true,renderedX=NaN,renderedY=NaN
  const blocker='button,a,input,select,textarea,dialog,[role="dialog"],.garden-pond-water,.garden-toolbox,.garden-area-bar,.garden-explore-controls'
  function syncNav(){const bounds=world!.getBoundingClientRect(),obstacles:FarmRect[]=Array.from(world!.querySelectorAll<HTMLElement>('.garden-tile,.garden-locked-tile,.garden-shop-house,.garden-keeper-trigger,.garden-pond-water,.garden-scene-fence,.garden-scene-object:not(.scene-butterfly)')).filter(el=>el.getClientRects().length&&getComputedStyle(el).display!=='none').map(el=>{const r=el.getBoundingClientRect();return {left:r.left-bounds.left,top:r.top-bounds.top,right:r.right-bounds.left,bottom:r.bottom-bounds.top}})
   navDirty=false
   nav=createFarmNavigation({width:world!.clientWidth,height:world!.clientHeight,animalWidth:40,animalHeight:84,obstacles,groundTop:world!.clientHeight*.32})
   if(!initialized||!nav.clear(position,position)){const points=nav.points;if(points.length)position=points.reduce((a,b)=>Math.hypot(a.x-position.x,a.y-position.y)<Math.hypot(b.x-position.x,b.y-position.y)?a:b);initialized=true}
  }
  function enableFollow(){follow.current=true;setFollowing(true)}
  function pan(){follow.current=false;setFollowing(false)}
  function go(x:number,y:number){if(pause.current||document.querySelector('dialog[open]:modal'))return;if(!nav||navDirty)syncNav();const to={x:Math.max(35,Math.min(world!.clientWidth-35,x)),y:Math.max(world!.clientHeight*.32+92,Math.min(world!.clientHeight-20,y))};waypoints=nav!.route(position,to);if(waypoints.length){enableFollow();world!.style.setProperty('--garden-destination-x',`${waypoints.at(-1)!.x}px`);world!.style.setProperty('--garden-destination-y',`${waypoints.at(-1)!.y}px`);world!.classList.remove('has-walk-target');void world!.offsetWidth;world!.classList.add('has-walk-target')}}
  function stop(){waypoints=[];keys.clear();moving=false;node!.classList.remove('is-walking');world!.classList.remove('has-walk-target');pan()}
  function click(e:PointerEvent){if((e.target as Element).closest(blocker)){stop();return}if(!walk.current)return;const r=world!.getBoundingClientRect();go(e.clientX-r.left,e.clientY-r.top)}
  const down=(e:PointerEvent)=>{if(e.pointerType==='touch')touch={x:e.clientX,y:e.clientY};else if(e.button===0)click(e)}
  const up=(e:PointerEvent)=>{if(e.pointerType==='touch'&&touch&&Math.hypot(e.clientX-touch.x,e.clientY-touch.y)<8)click(e);touch=null}
  const move=(e:PointerEvent)=>{if(e.pointerType==='touch'&&touch&&Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>=8)pan()}
  const keydown=(e:KeyboardEvent)=>{if(!walk.current||pause.current||(e.target as Element).closest('input,textarea,select,button,dialog')||document.querySelector('dialog[open]:modal'))return;const key=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(key)){e.preventDefault();keys.add(key);waypoints=[];enableFollow()}}
  const keyup=(e:KeyboardEvent)=>keys.delete(e.key.toLowerCase()),blur=()=>{keys.clear();last=performance.now()}
  const fit=()=>{const shell=viewport!.parentElement;if(shell){const height=`${Math.max(360,innerHeight-viewport!.getBoundingClientRect().top)}px`;if(shell.style.height!==height)shell.style.height=height}navDirty=true};fit();window.addEventListener('resize',fit);const resize=new ResizeObserver(fit);resize.observe(world);resize.observe(viewport);const header=document.querySelector('.app-navigation');if(header)resize.observe(header)
  recenter.current=()=>{enableFollow();viewport!.scrollTo({left:position.x-viewport!.clientWidth/2,top:position.y-viewport!.clientHeight*.58,behavior:'smooth'})}
  direction.current=(x,y)=>go(position.x+x*180,position.y+y*180)
  function tick(at:number){const dt=Math.min(.05,(at-last)/1000);last=at
   if(pause.current||!walk.current){waypoints=[];keys.clear();if(follow.current)pan()}
   if(!document.hidden&&!pause.current&&walk.current){if(walk.current&&(!nav||navDirty))syncNav()
    let dx=(keys.has('arrowright')||keys.has('d')?1:0)-(keys.has('arrowleft')||keys.has('a')?1:0),dy=(keys.has('arrowdown')||keys.has('s')?1:0)-(keys.has('arrowup')||keys.has('w')?1:0)
    if(!dx&&!dy&&waypoints.length){dx=waypoints[0].x-position.x;dy=waypoints[0].y-position.y;if(Math.hypot(dx,dy)<3){waypoints.shift();dx=dy=0}}
    const distance=Math.hypot(dx,dy),step=keys.size?180*dt:Math.min(distance,180*dt),next=distance?{x:position.x+dx/distance*step,y:position.y+dy/distance*step}:position
    let walked=false;if(distance&&nav!.clear(position,next)){position=next;walked=true}else if(distance){waypoints=[]}
    if(walked!==moving){moving=walked;node!.classList.toggle('is-walking',moving)}
    if(walked&&Math.abs(dy)>Math.abs(dx)*.5){const value=dy<0;if(face!==value){face=value;setBack(face)}}
    if(follow.current&&walk.current){const left=Math.max(0,Math.min(viewport!.scrollWidth-viewport!.clientWidth,position.x-viewport!.clientWidth*.5)),top=Math.max(0,Math.min(viewport!.scrollHeight-viewport!.clientHeight,position.y-viewport!.clientHeight*.58)),ease=Math.min(1,dt*8);viewport!.scrollLeft+=(left-viewport!.scrollLeft)*ease;viewport!.scrollTop+=(top-viewport!.scrollTop)*ease}
   }else if(moving){moving=false;node!.classList.remove('is-walking')}
   if(position.x!==renderedX||position.y!==renderedY){node!.style.transform=`translate3d(${position.x}px,${position.y}px,0)`;node!.dataset.x=String(Math.round(position.x));node!.dataset.y=String(Math.round(position.y));renderedX=position.x;renderedY=position.y}frame=requestAnimationFrame(tick)
  }
  const geometry=new MutationObserver(()=>{navDirty=true});geometry.observe(world,{childList:true,subtree:true});syncNav();const field=world.querySelector<HTMLElement>('.garden-field-grid');if(field){const r=field.getBoundingClientRect(),v=viewport.getBoundingClientRect();viewport.scrollLeft+=r.left-v.left-(viewport.clientWidth-r.width)/2;viewport.scrollTop+=r.top-v.top-150}frame=requestAnimationFrame(tick)
  viewport.addEventListener('pointerdown',down);viewport.addEventListener('pointerup',up);viewport.addEventListener('pointermove',move);viewport.addEventListener('wheel',pan,{passive:true});viewport.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',blur);document.addEventListener('visibilitychange',blur)
  return()=>{cancelAnimationFrame(frame);resize.disconnect();geometry.disconnect();window.removeEventListener('resize',fit);viewport.removeEventListener('pointerdown',down);viewport.removeEventListener('pointerup',up);viewport.removeEventListener('pointermove',move);viewport.removeEventListener('wheel',pan);viewport.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',blur);world.classList.remove('has-walk-target');recenter.current=()=>{};direction.current=()=>{}}
 },[enabled,root])
 return {host,back,following,walking,toggleWalking:()=>{follow.current=false;setFollowing(false);setWalking(value=>!value)},showField:()=>{setWalking(false);follow.current=false;setFollowing(false);const viewport=root.current?.closest('.garden-world-viewport'),field=viewport?.querySelector('.garden-field-grid');if(viewport&&field){const r=field.getBoundingClientRect(),v=viewport.getBoundingClientRect();viewport.scrollTo({left:viewport.scrollLeft+r.left-v.left-(viewport.clientWidth-r.width)/2,top:viewport.scrollTop+r.top-v.top-150,behavior:'smooth'})}},recenter:()=>recenter.current(),step:(x:number,y:number)=>direction.current(x,y)}
}
