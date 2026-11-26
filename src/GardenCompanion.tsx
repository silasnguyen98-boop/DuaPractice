import {createPortal} from 'react-dom'
import {LocateFixed,ArrowUp,ArrowDown,ArrowLeft,ArrowRight,Footprints,Sprout} from 'lucide-react'
import useGardenExplorer from './useGardenExplorer'
import {useEffect,useRef,useState} from 'react'
import CompanionArt from './CompanionArt'
import type {Companion} from './LearningCompanion'
import {ensureStarterPet} from './starterPetGift'
import {useAuth} from './authState'
import './GardenCompanion.css'
export default function GardenCompanion({paused=false}:{paused?:boolean}){
 const userId=useAuth().user?.id
 const root=useRef<HTMLDivElement>(null)
 const [pet,setPet]=useState<Companion|null|undefined>(undefined),[happy,setHappy]=useState(false),[error,setError]=useState(''),[retry,setRetry]=useState(0),reaction=useRef<ReturnType<typeof setTimeout>|null>(null)
 useEffect(()=>{
  if(!userId)return
  setPet(undefined);setError('')
  const stop=new AbortController();let loading=false
  async function load(){if(loading)return;loading=true
   try{
    const response=await fetch('/api/shop',{cache:'no-store',signal:stop.signal});if(!response.ok)throw Error('Chưa đón được bé vào vườn.');let data=await response.json()
    if(!data.companion?.species&&!stop.signal.aborted){
     data=await ensureStarterPet('garden',stop.signal)
     if(!stop.signal.aborted)window.dispatchEvent(new Event('datalab-shop-changed'))
    }
    if(!stop.signal.aborted){setPet(data.companion);setError('')}
   }catch(e){if(!stop.signal.aborted)setError(e instanceof Error?e.message:'Chưa kết nối được với bé.')}finally{loading=false}
  }
  void load();window.addEventListener('datalab-shop-changed',load)
  return()=>{stop.abort();window.removeEventListener('datalab-shop-changed',load)}
 },[retry,userId])
 useEffect(()=>()=>{if(reaction.current)clearTimeout(reaction.current)},[])
 const explore=useGardenExplorer(root,!!pet?.species&&!pet.hidden,paused||!!pet?.resting)
 if(error)return <button className="garden-buddy-retry" onClick={()=>setRetry(n=>n+1)}>Đón bé vào vườn · Thử lại</button>
 if(pet===undefined)return null
 if(!pet?.species)return null
 if(pet.hidden)return null
 return <><div ref={root} className={`garden-buddy is-controlled ${pet.resting?'is-resting':''} ${paused?'is-paused':''}`} aria-label="Pet đồng hành trong vườn"><div className="garden-buddy-traveler"><button className="garden-buddy-pet" aria-label={`Vuốt ve ${pet.name}`} onClick={()=>{if(pet.resting)return;setHappy(true);if(reaction.current)clearTimeout(reaction.current);reaction.current=setTimeout(()=>setHappy(false),2000)}}><span className="garden-buddy-name">{pet.name}{pet.resting?' · đang ngủ':''}</span><CompanionArt species={pet.species} outfit={pet.cardId?pet.outfits?.[pet.cardId]:undefined} view={explore.back&&!happy?'back':'front'} mood={pet.resting?'sleepy':happy?'happy':'idle'}/></button></div></div>{explore.host&&createPortal(<nav className="garden-explore-controls" aria-label="Di chuyển pet trong nông trại"><div className="garden-view-modes" role="group" aria-label="Chế độ khu vườn"><button className={!explore.walking?'is-active':''} onClick={explore.showField} aria-pressed={!explore.walking}><Sprout size={20}/><span><strong>Chăm vườn</strong><small>{!explore.walking?'Đang bật · Bé đứng yên':'Về khu trồng cây'}</small></span></button><button className={explore.walking?'is-active':''} onClick={explore.toggleWalking} aria-pressed={explore.walking}><Footprints size={20}/><span><strong>Dạo vườn</strong><small>{explore.walking?'Đang bật · Bấm đất để đi':'Di chuyển cùng bé'}</small></span></button></div>{explore.walking&&<><button className={explore.following?'is-following':''} onClick={explore.recenter} aria-label="Về chỗ pet"><LocateFixed size={17}/><span>Về chỗ bé</span></button><div className="garden-walk-pad">{[{x:0,y:-1,label:'Đi lên',Icon:ArrowUp},{x:-1,y:0,label:'Đi trái',Icon:ArrowLeft},{x:0,y:1,label:'Đi xuống',Icon:ArrowDown},{x:1,y:0,label:'Đi phải',Icon:ArrowRight}].map(({x,y,label,Icon})=><button key={label} aria-label={label} disabled={paused||pet.resting} onClick={()=>explore.step(x,y)}><Icon size={17}/></button>)}</div><small>Bấm đất để đi · Vuốt để ngắm vườn</small></>}</nav>,explore.host)}</>
}
