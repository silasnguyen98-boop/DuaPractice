import {useEffect,useLayoutEffect,useRef,useState,type RefObject} from 'react'
import type {GardenState} from './gardenModel'
import catalog from './gardenCatalog.json'
import GardenAnimal from './GardenAnimal'

type Props={garden:GardenState;yard:RefObject<HTMLDivElement|null>;paused:boolean}
const speed:Record<string,number>={chicken:29000,rabbit:24000,duck:34000,cow:42000}
export default function GardenAnimals({garden,yard,paused}:Props){
 const root=useRef<HTMLDivElement>(null),syncPlayback=useRef<()=>void>(()=>{})
 const [moving,setMoving]=useState(false)
 const animals=catalog.animals.flatMap(animal=>Array.from({length:Math.min(catalog.settings.maxAnimals,Math.max(0,garden.animals?.[animal.id]??0))},(_,index)=>({id:`${animal.id}-${index}`,species:animal.id,name:`${animal.name} ${index+1}`}))).slice(0,catalog.settings.maxAnimals)
 const signature=animals.map(animal=>animal.id).join(',')
 const pausedRef=useRef(paused)
 useLayoutEffect(()=>{
  pausedRef.current=paused;syncPlayback.current()
 },[paused])
 useEffect(()=>{
  const ground=yard.current,layer=root.current
  if(!ground||!layer||!signature)return
  let animations:Animation[]=[],visible=true,lastSize='',frame=0
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)')
  const sync=()=>{
   const play=!pausedRef.current&&!document.hidden&&visible&&!preference.matches
   animations.forEach(animation=>play?animation.play():animation.pause())
   setMoving(play)
  }
  syncPlayback.current=sync
  const layout=()=>{
   const bounds=ground.getBoundingClientRect()
   const tiles=Array.from(ground.querySelectorAll<HTMLElement>('.garden-tile')).map(tile=>tile.getBoundingClientRect())
   if(!bounds.width||!tiles.length)return
   const rowTops=[...new Set(tiles.map(tile=>Math.round(tile.top-bounds.top)))].sort((a,b)=>a-b)
   // Feet follow the grass lanes above, between and below the flower beds.
   const compact=window.matchMedia('(max-width:700px)').matches
   const lanes=[...rowTops.map(top=>top-9),Math.max(...tiles.map(tile=>tile.bottom-bounds.top))+(compact?72:88)]
   const size=`${bounds.width}:${bounds.height}:${lanes.join(',')}`
   if(size===lastSize)return
   lastSize=size;animations.forEach(animation=>animation.cancel());animations=[]
   layer.querySelectorAll<HTMLElement>('.garden-roamer').forEach((node,index)=>{
    const species=node.dataset.species??'chicken',lane=lanes[index%lanes.length]
    const edge=compact?36:48,margin=ground.closest('.garden-chibi-world')?Math.max(edge,bounds.width*(index%lanes.length===lanes.length-1?.22:.12)):edge,left=margin+(index%3)*5,right=bounds.width-margin-(index%4)*5
    const y=lane+(index%3-1)*3,duration=(speed[species]??30000)+(index%4)*2300
    const at=(x:number)=>`translate3d(${x}px,${y}px,0)`
    const motion=node.animate([{transform:at(left),offset:0},{transform:at(left),offset:.07},{transform:at((left+right)/2),offset:.29},{transform:at((left+right)/2),offset:.35},{transform:at(right),offset:.52},{transform:at(right),offset:.6},{transform:at(left),offset:1}],{duration,iterations:Infinity,easing:'linear'})
    const facing=node.querySelector<HTMLElement>('.garden-roamer-facing')!
    const turn=facing.animate([{transform:'scaleX(1)',offset:0,easing:'steps(1,end)'},{transform:'scaleX(-1)',offset:.56,easing:'steps(1,end)'},{transform:'scaleX(1)',offset:1}],{duration,iterations:Infinity})
    const time=duration*((index*.61803398875+.13)%1)
    motion.currentTime=time;turn.currentTime=time;node.dataset.ready='true';animations.push(motion,turn)
   })
   sync()
  }
  const resize=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(layout)}
  const observer=new ResizeObserver(resize);observer.observe(ground)
  const intersection=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;sync()});intersection.observe(ground)
  document.addEventListener('visibilitychange',sync);preference.addEventListener('change',sync)
  layout()
  return()=>{cancelAnimationFrame(frame);observer.disconnect();intersection.disconnect();document.removeEventListener('visibilitychange',sync);preference.removeEventListener('change',sync);animations.forEach(animation=>animation.cancel());syncPlayback.current=()=>{}}
 },[yard,signature])
 return <div ref={root} className={`garden-roaming-animals${moving?'':' is-paused'}`} role="group" aria-label="Động vật trong vườn">{animals.map(animal=><span key={animal.id} className={`garden-roamer roamer-${animal.species}`} data-species={animal.species} role="img" aria-label={animal.name}><span className="garden-roamer-facing"><span className="garden-roamer-body"><GardenAnimal animal={animal.species}/></span></span></span>)}</div>
}
