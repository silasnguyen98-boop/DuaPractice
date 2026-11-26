import {availableInGarden} from './gardenModel'
import {Check} from 'lucide-react'
import {useEffect,useState,type CSSProperties} from 'react'
import type {GardenState} from './gardenModel'
import catalog from './gardenCatalog.json'
import GardenAnimal from './GardenAnimal'
import GardenAnimalSpeech from './GardenAnimalSpeech'
import './GardenPond.css'
export default function GardenPond({garden,clock,paused,busy,onInspect,onOpenShop}:{garden:GardenState;clock:number;paused:boolean;busy:boolean;onInspect:(id:string)=>void;onOpenShop?:()=>void}){
 const stocksFish=catalog.animals.some(a=>a.habitat==='pond'&&availableInGarden(a,garden))
 const fish=(garden.pets??catalog.animals.flatMap(animal=>Array.from({length:garden.animals?.[animal.id]??0},(_,i)=>({id:`${animal.id}-${i}`,species:animal.id,bornAt:clock})))).filter(pet=>catalog.animals.find(a=>a.id===pet.species)?.habitat==='pond')
 const [speaker,setSpeaker]=useState(0)
 useEffect(()=>{if(paused||fish.length<2)return;const timer=window.setInterval(()=>{if(!document.hidden)setSpeaker(value=>value+1)},16000);return()=>window.clearInterval(timer)},[paused,fish.length])
 const talkingFish=fish.length?fish[speaker%fish.length]:undefined,talkingName=catalog.animals.find(a=>a.id===talkingFish?.species)?.name
 return <section className={`garden-pond${paused?' is-paused':''}`} aria-label="Hồ cá"><div className="garden-screen-reader"><strong>Hồ cá nhỏ</strong><span>{fish.length?`${fish.length} bạn đang bơi`:'Đón cá vàng và cá Koi từ cửa hàng'}</span></div><div className="garden-pond-water" role="group" aria-label="Cá trong hồ">{talkingFish&&<GardenAnimalSpeech key={talkingFish.id} animal={talkingFish.species} speaker={talkingName} paused={paused}/>} {fish.map((pet,index)=>{
  const species=catalog.animals.find(a=>a.id===pet.species)!,growth=Math.min(1,Math.max(0,(clock-pet.bornAt)/(species.durationSeconds*1000)))
  return <div className={`garden-swimmer${growth>=1?' is-ready':''}`} key={pet.id} data-pet-id={pet.id} data-species={pet.species} style={{'--fish-y':`${(index%3)*8}%`,'--fish-rest-x':`${7+(index%3)*15}%`,'--swim-duration':`${14+(index%5)*3}s`,'--swim-delay':`${-index*4-2}s`} as CSSProperties}>{garden.pets&&growth>=1&&<span className="garden-pet-ready" aria-hidden="true"><Check size={11}/>Bán</span>}<div className="garden-fish-facing"><button type="button" title={growth>=1?`${species.name} đã trưởng thành · Có thể bán`:species.name} disabled={busy||!garden.pets} aria-label={`${species.name} · ${growth>=1?'Trưởng thành':growth>=.5?'Đang lớn':'Còn bé'}`} onClick={()=>onInspect(pet.id)}><span style={{display:'block',transform:`scale(${.65+.35*growth})`}}><GardenAnimal animal={pet.species} growth={growth}/></span></button></div></div>
 })}{!fish.length&&<>{onOpenShop&&stocksFish&&<button type="button" className="garden-pond-stock" disabled={busy} onClick={onOpenShop}>Thả cá vào hồ</button>}<p className="garden-screen-reader">{stocksFish?'Một chiếc hồ yên bình chờ các bạn cá':'Hồ cảnh quan trong khu vườn'}</p></>}</div></section>
}
