import type {CompanionOutfit} from '../shared/data-outfits.mjs'
import {Apple,HandHeart,MoonStar,House,Sun,DoorOpen,Users,ArrowUpRight} from 'lucide-react'
import {useEffect,useRef,useState} from 'react'
import {useAuth} from './authState'
import './LearningCompanion.css'
import PetRoomShortcut from './PetRoomShortcut'
export type Companion={name:string;species:string|null;careDays:number;lastCareDay:string|null;hidden:boolean;resting:boolean;cardId?:string;outfits?:Record<string,CompanionOutfit>}
import CompanionArt from './CompanionArt'
export {default as CompanionArt} from './CompanionArt'
export default function LearningCompanion({inShop=false,roomShortcut=false}:{inShop?:boolean;roomShortcut?:boolean}){
 const petDialog=useRef<HTMLDialogElement>(null),reactionTimer=useRef<ReturnType<typeof setTimeout>|null>(null)
 const [reaction,setReaction]=useState<'idle'|'happy'|'eating'|'petted'|'waking'>('idle')
 const happy=reaction!=='idle'
 function reactHappy(kind:typeof reaction='petted'){setReaction(kind);if(reactionTimer.current)clearTimeout(reactionTimer.current);reactionTimer.current=setTimeout(()=>setReaction('idle'),4500)}
 useEffect(()=>()=>{if(reactionTimer.current)clearTimeout(reactionTimer.current)},[])
 const [petOwner,setPetOwner]=useState<string|undefined>(undefined)
 const {user}=useAuth(),userId=user?.id,[pet,setPet]=useState<Companion|null>(null),[open,setOpen]=useState(inShop),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[name,setName]=useState(''),[clock,setClock]=useState(()=>Date.now())
 useEffect(()=>{
  if(!userId){setPet(null);setPetOwner(undefined);return}
  setPet(null);setPetOwner(userId)
  const controller=new AbortController()
  const update=()=>{fetch('/api/shop',{signal:controller.signal,cache:'no-store'}).then(async r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{if(controller.signal.aborted)return;setPet(data.companion);setName(data.companion?.name??'')}).catch(()=>{})}
  update();window.addEventListener('datalab-shop-changed',update)
  return()=>{controller.abort();window.removeEventListener('datalab-shop-changed',update)}
 },[userId])
 useEffect(()=>{const timer=setInterval(()=>setClock(Date.now()),30000);return()=>clearInterval(timer)},[])
 async function act(body:unknown){
  if(busy)return;setBusy(true);setMessage('')
  try{const r=await fetch('/api/shop/companion',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),data=await r.json();if(!r.ok)throw Error(data.error);setPet(data.companion);if((body as {action?:string}).action==='care')reactHappy('eating');if(['rest','visibility'].includes((body as {action:string}).action)&&!data.companion.resting&&!data.companion.hidden)reactHappy('waking');const action=(body as {action?:string}).action;setMessage(action==='care'?data.companion.species?'Ngon quá! Cảm ơn bạn nha ♡':'Trứng ấm thêm rồi! Hẹn bạn ngày mai.':action==='rest'?data.companion.resting?'Zzz… Gọi bé khi bạn cần nha.':'Sẵn sàng đi dạo cùng bạn!':action==='visibility'?data.companion.hidden?'Bé về nhà nhỏ rồi. Gọi bé ra khi bạn muốn nhé.':'Bé chạy ra rồi! Chơi tiếp nào.':action==='rename'?'Bé có tên mới rồi! ✨':'');window.dispatchEvent(new Event('datalab-shop-changed'))}catch(e){setMessage(e instanceof Error?e.message:'Chưa chăm được bé. Thử lại nhé.')}finally{setBusy(false)}
 }
 useEffect(()=>{
  if(inShop||!pet)return
  if(open&&!petDialog.current?.open)petDialog.current?.showModal()
  else if(!open)petDialog.current?.close()
 },[inShop,pet,open])
 if(roomShortcut)return <PetRoomShortcut pet={petOwner===userId?pet:null}/>
 if(!userId||!pet)return null
 const today=new Date(clock+7*3600000).toISOString().slice(0,10),cared=pet.lastCareDay===today
 const controls=<section className="companion-panel pet-game-panel" aria-label="Tương tác với thú">
 <div className="pet-game-identity"><div className="pet-game-portrait"><CompanionArt species={pet.species} outfit={pet.cardId?pet.outfits?.[pet.cardId]:undefined} animated={false}/></div><div className="pet-game-title"><span className="pet-game-rarity">{pet.species==='unicorn'?'✧ SECRET BUDDY':'✦ STUDY BUDDY'}</span><strong>{pet.name}</strong><span className={`pet-game-state ${pet.resting?'is-sleeping':''}`}><i/>{pet.hidden?'Đang ở nhà':pet.resting?'Đang ngủ':reaction==='eating'?'Đang nhâm nhi':reaction==='petted'?'Thích được xoa đầu':happy?'Đang vui hết nấc':pet.species?'Đang khám phá':'Đang ấp trứng'}</span></div><details className="pet-name-settings"><summary aria-label="Đổi tên thú" title="Đổi tên thú">✎</summary><form onSubmit={e=>{e.preventDefault();void act({action:'rename',name})}}><label>Tên bé<input value={name} maxLength={24} onChange={e=>setName(e.target.value)} required/></label><button disabled={busy}>Lưu tên</button></form></details><button className="companion-close" aria-label="Đóng chăm sóc thú" onClick={()=>setOpen(false)} hidden={inShop}>×</button></div>
 {!pet.species&&<p className="pet-egg-progress">🥚 Đã chăm {pet.careDays}/3 ngày · Bỏ lỡ không mất tiến độ</p>}
 <div className="companion-actions pet-game-actions pet-refined-actions" data-reaction={reaction}><button className="pet-action-feed" disabled={busy||pet.hidden||pet.resting||(!pet.species&&cared)} onClick={()=>void act({action:'care'})}><span aria-hidden="true"><Apple size={22}/></span><strong>{pet.species?'Cho ăn':cared?'Đã chăm':'Ủ ấm'}</strong><small aria-hidden="true">Một miếng ngon</small></button>{pet.species&&<><button className="pet-action-pat" disabled={busy||pet.resting||pet.hidden} onClick={()=>{reactHappy();setMessage('Hehe, thích quá! Vuốt ve nữa đi ♡')}}><span aria-hidden="true"><HandHeart size={22}/></span><strong>Vuốt ve</strong><small aria-hidden="true">Xoa đầu bé nào</small></button><button className="pet-action-sleep" aria-pressed={pet.resting} disabled={busy||pet.hidden} onClick={()=>void act({action:'rest',resting:!pet.resting})}><span aria-hidden="true">{pet.resting?<Sun size={22}/>:<MoonStar size={22}/>}</span><strong>{pet.resting?'Đánh thức':'Ngủ nào'}</strong><small aria-hidden="true">{pet.resting?'Chào ngày mới':'Cuộn tròn nghỉ ngơi'}</small></button></>}<button className="pet-action-hide" aria-pressed={pet.hidden} disabled={busy} onClick={()=>void act({action:'visibility',hidden:!pet.hidden})}><span aria-hidden="true">{pet.hidden?<DoorOpen size={22}/>:<House size={22}/>}</span><strong>{pet.hidden?'Gọi bé ra':'Về nhà'}</strong><small aria-hidden="true">{pet.hidden?'Ra chơi cùng mình':'Nghỉ trong nhà nhỏ'}</small></button></div>
 <a className="pet-room-entry" href="/tiem-tra-dua"><Users size={17}/><span>Ghé Tiệm Trà Dứa<small>Chọn bàn · Gặp bạn · Tám chuyện</small></span><ArrowUpRight size={17}/></a>
 <div className="pet-game-feedback" role="status">{message|| (pet.resting?'☾ Bé đang nạp năng lượng. Không cần chăm mỗi ngày.':'♡ Thêm một chút niềm vui vào giờ học của bạn.')}</div>
 </section>
 if(!inShop)return <>
 <button className="companion-nav-button" aria-label={`Thú đồng hành: ${pet.name}`} title={`${pet.name} · Chạm để chăm bé`} aria-haspopup="dialog" onClick={()=>setOpen(true)}><CompanionArt species={pet.species} outfit={pet.cardId?pet.outfits?.[pet.cardId]:undefined} careDays={pet.careDays} mood={pet.hidden?'away':pet.resting?'sleepy':reaction}/>{pet.hidden&&<span className="companion-nav-home" aria-hidden="true">⌂</span>}</button>
 <dialog ref={petDialog} className="companion-pocket-dialog" aria-label={`Chăm sóc ${pet.name}`} onClose={()=>setOpen(false)} onClick={event=>{if(event.target===event.currentTarget)setOpen(false)}}><div className="companion-pocket-stage"><span>✦ YOUR STUDY BUDDY</span><CompanionArt species={pet.species} outfit={pet.cardId?pet.outfits?.[pet.cardId]:undefined} careDays={pet.careDays} mood={pet.hidden?'away':pet.resting?'sleepy':reaction}/></div>{controls}</dialog>
 </>
 return <aside className="companion-home" aria-label="Thú đồng hành">
 <div className="companion-stage-scenery" aria-hidden="true"><i className="pet-cloud pet-cloud-one"/><i className="pet-cloud pet-cloud-two"/><span className="pet-stage-tree">♣</span><span className="pet-stage-flower">✿</span></div>
 <h2 className="pet-home-title">✦ Trạm bạn đồng hành</h2>
 <div className={`companion-shop-pet ${pet.resting?'is-resting':''}`}><button className="companion-character" aria-label={`Vuốt ve ${pet.name}`} onClick={()=>{if(!pet.resting)reactHappy()}}><CompanionArt species={pet.species} outfit={pet.cardId?pet.outfits?.[pet.cardId]:undefined} careDays={pet.careDays} mood={pet.hidden?'away':pet.resting?'sleepy':reaction}/><span className="pet-world-name">{pet.resting?'💤 ':''}{pet.name}</span></button></div>
 {controls}
 </aside>
}
