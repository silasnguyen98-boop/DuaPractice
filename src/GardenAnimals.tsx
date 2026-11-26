import {valleyAnimalRoles} from './gardenAnimalDialogue'
import {Check} from 'lucide-react'
import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties,type RefObject} from 'react'
import {createPortal} from 'react-dom'
import type {GardenState} from './gardenModel'
import catalog from './gardenCatalog.json'
import GardenAnimal from './GardenAnimal'
import GardenAnimalSpeech from './GardenAnimalSpeech'
import {gardenAnimalMotion} from './gardenAnimalMotion'
import {createFarmNavigation,type FarmRect} from './gardenAnimalNavigation'
import {gardenAnimalProfiles} from './gardenAnimalProfiles'
import {createHerdSpacing} from './gardenHerdSpacing'

type Props={readOnly?:boolean;garden:GardenState;yard:RefObject<HTMLDivElement|null>;paused:boolean;clock:number;onInspect:(id:string)=>void;busy:boolean}
export default function GardenAnimals({readOnly=false,garden,yard,paused,clock,onInspect,busy}:Props){
 const root=useRef<HTMLDivElement>(null),syncPlayback=useRef<()=>void>(()=>{}),pausedRef=useRef(paused),hovered=useRef(new Set<string>())
 const [moving,setMoving]=useState(false),[host,setHost]=useState<HTMLElement|null>(null)
 useEffect(()=>{setHost(yard.current?.closest<HTMLElement>('.garden-reference-world')??yard.current)},[yard])
 const animals=garden.pets??catalog.animals.flatMap(animal=>Array.from({length:Math.min(catalog.settings.maxAnimals,Math.max(0,garden.animals?.[animal.id]??0))},(_,index)=>({id:`${animal.id}-${index}`,species:animal.id,bornAt:clock}))).slice(0,catalog.settings.maxAnimals)
 const landAnimals=animals.filter(pet=>catalog.animals.find(a=>a.id===pet.species)?.habitat!=='pond'),signature=landAnimals.map(pet=>pet.id).join(','),decorationSignature=garden.decorations.join(',')
 useLayoutEffect(()=>{pausedRef.current=paused;syncPlayback.current()},[paused])
 useEffect(()=>{
  const layer=root.current;if(!host||!layer||!signature)return
  let animations:{animation:Animation;pet:string}[]=[],visible=true,lastSize='',frame=0,spacingFrame=0
  let spacing=createHerdSpacing(),bubbleRect:FarmRect|null=null
  let rigs:{position:Animation;update:(time:number)=>void;lastTime:number}[]=[]
  const space=()=>{
   if(!document.hidden&&visible){
    if(!pausedRef.current&&!preference.matches)spacing.update()
    host.classList.toggle('has-pet-over-keeper-hint',!!bubbleRect&&spacing.overlaps(bubbleRect))
    for(const rig of rigs){const time=Number(rig.position.currentTime??0);if(time!==rig.lastTime){rig.update(time);rig.lastTime=time}}
   }
   spacingFrame=requestAnimationFrame(space)
  }
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)')
  const sync=()=>{
   const play=!pausedRef.current&&!document.hidden&&visible&&!preference.matches
   for(const {animation,pet}of animations){if(play&&!hovered.current.has(pet+':hover')&&!hovered.current.has(pet+':focus'))animation.play();else animation.pause()}
   setMoving(play)
  }
  syncPlayback.current=sync
  const layout=()=>{
   const b=host.getBoundingClientRect();if(!b.width||!b.height)return
   const speech=host.querySelector('.garden-keeper-bubble')?.getBoundingClientRect()
   bubbleRect=speech?{left:speech.left-b.left,right:speech.right-b.left,top:speech.top-b.top,bottom:speech.bottom-b.top}:null
   const rects:FarmRect[]=Array.from(host.querySelectorAll<HTMLElement>('.garden-current-world,.garden-tile,.garden-locked-tile,.garden-shop-house,.garden-play-hud,.garden-play-dock,.garden-tool-hint,.garden-keeper-trigger,.garden-area-bar,.garden-scene-object:not(.scene-butterfly),.garden-scene-fence')).map(node=>{const r=node.getBoundingClientRect();return {left:r.left-b.left,top:r.top-b.top,right:r.right-b.left,bottom:r.bottom-b.top}})
   // Painted pond, tree trunks/crowns and the southern bushes occupy real space.
   rects.push({left:0,top:b.height*.70,right:b.width*.22,bottom:b.height},{left:b.width*.29,top:b.height*.07,right:b.width*.39,bottom:b.height*.30},{left:b.width*.94,top:b.height*.08,right:b.width,bottom:b.height*.32},{left:b.width*.88,top:b.height*.77,right:b.width,bottom:b.height})
   const size=JSON.stringify([Math.round(b.width),Math.round(b.height),rects.map(r=>Object.values(r).map(Math.round))]);if(size===lastSize)return
   lastSize=size;spacing=createHerdSpacing();rigs=[];for(const {animation}of animations)animation.cancel();animations=[]
   const navigators=new Map<string,ReturnType<typeof createFarmNavigation>>()
   layer.querySelectorAll<HTMLElement>('.garden-roamer').forEach((node,index)=>{
    const species=node.dataset.species??'chicken',pet=node.dataset.petId??String(index),profile=gardenAnimalProfiles[species]??gardenAnimalProfiles.chicken
    let nav=navigators.get(species);if(!nav){nav=createFarmNavigation({width:b.width,height:b.height,animalWidth:profile.width,animalHeight:profile.height,obstacles:rects,groundTop:b.height*.32});navigators.set(species,nav)}
    const route=nav.routes(pet,index),scaleNode=node.querySelector<HTMLElement>('.garden-pet-size')!,growth=Math.abs(new DOMMatrixReadOnly(getComputedStyle(scaleNode).transform).a)||1
    const plan=gardenAnimalMotion({species,seed:pet,width:profile.width*growth,...route}),options={duration:plan.duration,iterations:Infinity,easing:'linear'},tracks:Animation[]=[]
    const animate=(element:Element|null,keyframes:Keyframe[],id:string)=>{if(element){const animation=element.animate(keyframes,options);animation.id=`garden-${id}`;tracks.push(animation)}}
    animate(node,plan.position,'position');animate(node.querySelector('.garden-roamer-facing'),plan.facing,'facing');animate(node.querySelector('.garden-roamer-body'),plan.body,'body')
    const joints=Array.from(node.querySelectorAll('.garden-joint-socket'),socket=>({carriage:socket.querySelector<SVGGElement>('.garden-joint-carriage')!,upper:socket.querySelector<SVGGElement>('.garden-joint-upper')!,lower:socket.querySelector<SVGGElement>('.garden-joint-lower')!,foot:socket.querySelector<SVGGElement>('.garden-joint-foot')!}))
    const snake=node.querySelectorAll<SVGPathElement>('.garden-snake-spine,.garden-snake-spine-outline,.garden-snake-belly'),snakeHead=node.querySelector<SVGGElement>('.garden-snake-head')
    const update=(time:number)=>{
     if(snake.length){const points=plan.snakeAt(time),path=points.map((p,i)=>`${i?'L':'M'}${p.x} ${p.y}`).join(' ');for(const part of snake)part.setAttribute('d',path);snakeHead?.setAttribute('transform',`translate(0 ${points[0].y-91})`)}
     plan.jointAt(time).forEach((pose,index)=>{
     const joint=joints[index]
     if(joint)for(const part of ['carriage','upper','lower','foot'] as const)joint[part].style.transform=pose[part]
    })
    }
    animate(node.querySelector('.garden-rabbit-forepaws'),plan.forepaws,'forepaws');animate(node.querySelector('.garden-animal-head'),plan.head,'head');animate(node.querySelector('.garden-animal-tail'),plan.tail,'tail');animate(node.querySelector('.garden-animal-wing'),plan.wing,'wing')
    const startTime=spacing.add({node,position:tracks[0],frames:plan.position,duration:plan.duration,width:profile.width,height:profile.height,clear:nav.clear,tracks},plan.duration*((index*.61803398875+.13)%1))
    node.style.translate='0px 0px'
    for(const animation of tracks)animation.currentTime=startTime
    update(startTime);rigs.push({position:tracks[0],update,lastTime:startTime})
    node.dataset.ready='true';node.dataset.routePoints=String(nav.points.length);animations.push(...tracks.map(animation=>({animation,pet})))
   });sync()
  }
  const resize=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(layout)},observer=new ResizeObserver(resize);observer.observe(host);if(yard.current)observer.observe(yard.current)
  const intersection=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;sync()});intersection.observe(host)
  document.addEventListener('visibilitychange',sync);preference.addEventListener('change',sync);layout();spacingFrame=requestAnimationFrame(space)
  return()=>{host.classList.remove('has-pet-over-keeper-hint');cancelAnimationFrame(frame);cancelAnimationFrame(spacingFrame);observer.disconnect();intersection.disconnect();document.removeEventListener('visibilitychange',sync);preference.removeEventListener('change',sync);for(const {animation}of animations)animation.cancel();syncPlayback.current=()=>{}}
 },[host,yard,signature,decorationSignature])
 const hold=(id:string,reason:'hover'|'focus',on:boolean)=>{const key=id+':'+reason;if(on)hovered.current.add(key);else hovered.current.delete(key);syncPlayback.current()}
 if(!host)return null
 return createPortal(<div ref={root} className={`garden-roaming-animals${moving?'':' is-paused'}`} role="group" aria-label="Động vật trong vườn">{landAnimals.map((pet,index)=>{const species=catalog.animals.find(a=>a.id===pet.species)!,profile=gardenAnimalProfiles[pet.species]??gardenAnimalProfiles.chicken,growth=Math.min(1,Math.max(0,(clock-pet.bornAt)/(species.durationSeconds*1000)));return <span key={pet.id} className={`garden-roamer roamer-${pet.species}`} data-species={pet.species} data-pet-id={pet.id} style={{'--pet-shadow-width':`${profile.width*.52}px`,'--pet-ready-top':`${-12-profile.height}px`,'--pet-speech-bottom':`${profile.height+27}px`} as CSSProperties}>{<GardenAnimalSpeech animal={pet.species} paused={paused} offset={index*3} speaker={valleyAnimalRoles[pet.species] ? `${valleyAnimalRoles[pet.species].name} · ${valleyAnimalRoles[pet.species].role}` : undefined}/>} {!readOnly&&garden.pets&&growth>=1&&<span className="garden-pet-ready" aria-hidden="true"><Check size={11}/>Bán</span>}<span className="garden-roamer-facing" style={{width:profile.width,height:profile.height,left:-profile.width/2,transformOrigin:'50% 100%'}}><span className="garden-roamer-body"><button type="button" className={`garden-pet-hit${growth>=1?' is-ready':''}`} title={growth>=1?`${species.name} đã trưởng thành · Có thể bán`:species.name} onPointerEnter={()=>hold(pet.id,'hover',true)} onPointerLeave={()=>hold(pet.id,'hover',false)} onFocus={()=>hold(pet.id,'focus',true)} onBlur={()=>hold(pet.id,'focus',false)} disabled={busy||!garden.pets} aria-label={`${species.name} · ${growth>=1?'Trưởng thành':growth>=.5?'Đang lớn':'Còn bé'}`} onClick={()=>{hold(pet.id,'hover',false);hold(pet.id,'focus',false);onInspect(pet.id)}}><span className="garden-pet-size" style={{transform:`scale(${.75+.25*growth})`}}><GardenAnimal animal={pet.species} growth={growth} articulated/></span></button></span></span></span>})}</div>,host)
}
