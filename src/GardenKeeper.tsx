import {useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {ArrowUpRight,BookOpen,Check,ClipboardList,Sprout,X} from 'lucide-react'
import type {GardenState} from './gardenModel'
import './GardenKeeper.css'
export function GardenKeeperCharacter(){
 return <svg viewBox="0 0 100 130" fill="none" aria-hidden="true" className="garden-keeper-character">
  <ellipse cx="50" cy="122" rx="28" ry="5" fill="#556b38" opacity=".17"/>
  <path d="M33 104v13q6 6 14 0v-14m8 0v14q6 6 14 0v-14" fill="#75573d"/><path d="M29 118h18m8 0h18" stroke="#624d37" strokeWidth="5" strokeLinecap="round"/>
  <path d="M28 65q22-12 44 0l1 30q-23 11-46 0Z" fill="#efdfa9"/><path d="M35 66v19h30V66M32 80h36l2 27H30Z" fill="#73975b"/><path d="M42 84v20m16-20v20" stroke="#8eb372" strokeWidth="2"/><rect x="42" y="88" width="16" height="10" rx="3" fill="#5d814b"/><circle cx="37" cy="81" r="2" fill="#e9cd7a"/><circle cx="63" cy="81" r="2" fill="#e9cd7a"/>
  <path d="M28 68q-10 9-10 22m54-22q10 9 10 22" stroke="#efd5ae" strokeWidth="10" strokeLinecap="round"/><path d="M81 87v23" stroke="#a98a55" strokeWidth="3" strokeLinecap="round"/><path d="M76 105h10l-1 12q-4 6-8 0Z" fill="#a6b5a2"/>
  <path d="M28 39q-7-11 4-20 20-13 38 2 9 8 2 22" fill="#7c654b"/><ellipse cx="50" cy="44" rx="24" ry="24" fill="#f1d2a8"/><ellipse cx="27" cy="46" rx="4" ry="6" fill="#e9c294"/><ellipse cx="73" cy="46" rx="4" ry="6" fill="#e9c294"/>
  <path d="M37 42h1m24 0h1" stroke="#725b42" strokeWidth="3" strokeLinecap="round"/><path d="M44 54q6 6 12 0" stroke="#ad795c" strokeWidth="2" strokeLinecap="round"/><ellipse cx="35" cy="51" rx="4" ry="2.5" fill="#e4ac8c" opacity=".7"/><ellipse cx="65" cy="51" rx="4" ry="2.5" fill="#e4ac8c" opacity=".7"/>
  <path d="M26 29q0-24 24-24t24 24Z" fill="#d9b870"/><path d="M26 24h48v8H26Z" fill="#8da76a"/><ellipse cx="50" cy="31" rx="39" ry="7" fill="#e9cd8d"/><path d="M18 30q30 5 64 0" stroke="#f2dca7" strokeWidth="2" strokeLinecap="round"/><path d="M62 20q3-10 10-9-1 9-10 9Z" fill="#6d9251"/>
 </svg>
}
export function GardenKeeperButton({onClick,pending}:{onClick:()=>void;pending:number}){
 return <button className="garden-keeper-trigger" onClick={onClick} aria-label="Nói chuyện với Người giữ vườn" aria-haspopup="dialog"><span className="garden-keeper-bubble">Nhiệm vụ & nhật ký<span aria-hidden="true">{pending>0?'!':'✓'}</span></span><GardenKeeperCharacter/><span className="garden-keeper-name">Người giữ vườn</span></button>
}
export default function GardenKeeperDialog({garden,onClose,initialTab='missions'}:{garden:GardenState;onClose:()=>void;initialTab?:'missions'|'journal'}){
 const [tab,setTab]=useState<'missions'|'journal'>(initialTab)
 const dialog=useRef<HTMLDialogElement>(null),missionsTab=useRef<HTMLButtonElement>(null),journalTab=useRef<HTMLButtonElement>(null)
 useEffect(()=>{
  const element=dialog.current,previous=document.activeElement as HTMLElement|null,overflow=document.body.style.overflow
  document.body.style.overflow='hidden';element?.showModal()
  return()=>{element?.close();document.body.style.overflow=overflow;if(previous?.isConnected)previous.focus({preventScroll:true})}
 },[])
 const missions=garden.missions??[],done=missions.filter(item=>item.done).length
 return createPortal(<dialog ref={dialog} className="garden-keeper-dialog" aria-labelledby="garden-keeper-title" onCancel={event=>{event.preventDefault();onClose()}} onClick={event=>{if(event.target===event.currentTarget)onClose()}}><div className="garden-keeper-dialog-body"><button className="garden-keeper-close" aria-label="Đóng Người giữ vườn" onClick={onClose}><X size={19}/></button><header><GardenKeeperCharacter/><div><span>GẶP GỠ TRONG VƯỜN</span><h2 id="garden-keeper-title">Người giữ vườn</h2><p>Mỗi chút chăm chỉ đều làm vườn thêm xinh. Cùng xem hành trình của bạn nhé!</p></div></header>
 <div className="garden-keeper-tabs" role="tablist" aria-label="Sổ tay Người giữ vườn" onKeyDown={event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const next=event.key==='Home'?'missions':event.key==='End'?'journal':tab==='missions'?'journal':'missions';setTab(next);(next==='missions'?missionsTab:journalTab).current?.focus()}}><button ref={missionsTab} id="garden-keeper-missions-tab" role="tab" aria-selected={tab==='missions'} aria-controls="garden-keeper-missions" tabIndex={tab==='missions'?0:-1} onClick={()=>setTab('missions')}><ClipboardList size={16}/>Nhiệm vụ <small>{done}/{missions.length}</small></button><button ref={journalTab} id="garden-keeper-journal-tab" role="tab" aria-selected={tab==='journal'} aria-controls="garden-keeper-journal" tabIndex={tab==='journal'?0:-1} onClick={()=>setTab('journal')}><BookOpen size={16}/>Nhật ký</button></div>
 <section id="garden-keeper-missions" role="tabpanel" aria-labelledby="garden-keeper-missions-tab" hidden={tab!=='missions'} className="garden-keeper-missions">{missions.length?<><p className="garden-keeper-note"><Sprout size={15}/>Quà tự vào túi khi hoàn thành. Ngày và tuần tính theo giờ Việt Nam.</p>{missions.map(mission=><article key={mission.id} className={mission.done?'is-done':''}><div><span>{mission.period==='daily'?'Hôm nay':'Tuần này'}</span>{mission.done&&<span><Check size={13}/>Đã nhận</span>}</div><h3>{mission.name}</h3><progress value={mission.value} max={mission.goal} aria-label={mission.name}/><p><strong>{mission.prize}</strong><small>{mission.value}/{mission.goal}</small></p></article>)}</>:<p className="garden-keeper-empty">Mình đang chuẩn bị nhiệm vụ cho bạn. Hãy ghé lại sau nhé!</p>}</section>
 <section id="garden-keeper-journal" role="tabpanel" aria-labelledby="garden-keeper-journal-tab" hidden={tab!=='journal'} className="garden-keeper-journal">{garden.history.length?<><p className="garden-keeper-note">Những món quà gần đây trên hành trình nuôi vườn của bạn.</p><ol>{garden.history.map(item=><li key={item.event}><span><Sprout size={15}/></span><div><p>{item.label}</p><time dateTime={new Date(item.at).toISOString()}>{new Date(item.at).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'})}</time></div></li>)}</ol></>:<p className="garden-keeper-empty">Sổ tay còn trống. Hoàn thành bài học đầu tiên để mình ghi lại món quà của bạn nhé!</p>}</section>
 <footer><a href="/my-learning">Tiếp tục học để nuôi vườn<ArrowUpRight size={14}/></a></footer></div></dialog>,document.body)
}
