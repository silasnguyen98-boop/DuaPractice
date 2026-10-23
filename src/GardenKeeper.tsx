import {useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {ArrowUpRight,BookOpen,Check,ClipboardList,Sprout,X} from 'lucide-react'
import type {GardenState} from './gardenModel'
import {keeperIdleLines,keeperReply,type KeeperTopic} from './gardenKeeperDialogue'
import './GardenKeeper.css'
export function GardenKeeperCharacter(){
 return <img src="/images/garden/dua-keeper-flat-v3.png" alt="" width="120" height="154" draggable={false} className="garden-keeper-character"/>
}
export function GardenKeeperButton({onClick,pending,garden}:{onClick:()=>void;pending:number;garden:GardenState}){
 const [line,setLine]=useState(0)
 const lines=keeperIdleLines(garden)
 useEffect(()=>{const timer=window.setInterval(()=>{if(!document.hidden)setLine(value=>(value+1)%4)},9000);return()=>window.clearInterval(timer)},[])
 return <button className="garden-keeper-trigger" onClick={onClick} aria-label="Nói chuyện với Người giữ vườn" aria-haspopup="dialog"><span className="garden-keeper-bubble"><span className="garden-keeper-speech" key={line}>{lines[line]}</span><span aria-hidden="true">{pending>0?'!':'♡'}</span></span><GardenKeeperCharacter/><span className="garden-keeper-name">Dứa giữ vườn · Trò chuyện</span></button>
}
export default function GardenKeeperDialog({garden,onClose,initialTab='missions'}:{garden:GardenState;onClose:()=>void;initialTab?:'missions'|'journal'}){
 const [tab,setTab]=useState<'missions'|'journal'>(initialTab)
 const [topic,setTopic]=useState<KeeperTopic>('garden'),[story,setStory]=useState(0)
 const reply=keeperReply(topic,garden,story)
 function talk(next:KeeperTopic){if(next==='story'&&topic==='story')setStory(value=>value+1);setTopic(next)}
 const dialog=useRef<HTMLDialogElement>(null),missionsTab=useRef<HTMLButtonElement>(null),journalTab=useRef<HTMLButtonElement>(null)
 useEffect(()=>{
  const element=dialog.current,previous=document.activeElement as HTMLElement|null,overflow=document.body.style.overflow
  document.body.style.overflow='hidden';element?.showModal()
  return()=>{element?.close();document.body.style.overflow=overflow;if(previous?.isConnected)previous.focus({preventScroll:true})}
 },[])
 const missions=garden.missions??[],done=missions.filter(item=>item.done).length
 return createPortal(<dialog ref={dialog} className="garden-keeper-dialog" aria-labelledby="garden-keeper-title" onCancel={event=>{event.preventDefault();onClose()}} onClick={event=>{if(event.target===event.currentTarget)onClose()}}><div className="garden-keeper-dialog-body"><button className="garden-keeper-close" aria-label="Đóng Người giữ vườn" onClick={onClose}><X size={19}/></button><header><GardenKeeperCharacter/><div><span>GẶP GỠ TRONG VƯỜN</span><h2 id="garden-keeper-title">Người giữ vườn</h2><p>Mình là Dứa, bạn nhỏ chăm vườn cùng bạn. Hôm nay bạn muốn kể mình nghe chuyện gì?</p></div></header>
 <section className="garden-keeper-conversation" aria-label="Trò chuyện với Dứa"><p role="status" aria-live="polite">{reply}</p><div><button type="button" aria-pressed={topic==='garden'} onClick={()=>talk('garden')}>Vườn mình cần gì?</button><button type="button" aria-pressed={topic==='coins'} onClick={()=>talk('coins')}>Kiếm DUA thế nào?</button><button type="button" onClick={()=>talk('story')}>{topic==='story'?'Kể tiếp đi Dứa!':'Kể chuyện đi Dứa!'}</button></div></section>
 <div className="garden-keeper-tabs" role="tablist" aria-label="Sổ tay Người giữ vườn" onKeyDown={event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const next=event.key==='Home'?'missions':event.key==='End'?'journal':tab==='missions'?'journal':'missions';setTab(next);(next==='missions'?missionsTab:journalTab).current?.focus()}}><button ref={missionsTab} id="garden-keeper-missions-tab" role="tab" aria-selected={tab==='missions'} aria-controls="garden-keeper-missions" tabIndex={tab==='missions'?0:-1} onClick={()=>setTab('missions')}><ClipboardList size={16}/>Nhiệm vụ <small>{done}/{missions.length}</small></button><button ref={journalTab} id="garden-keeper-journal-tab" role="tab" aria-selected={tab==='journal'} aria-controls="garden-keeper-journal" tabIndex={tab==='journal'?0:-1} onClick={()=>setTab('journal')}><BookOpen size={16}/>Nhật ký</button></div>
 <section id="garden-keeper-missions" role="tabpanel" aria-labelledby="garden-keeper-missions-tab" hidden={tab!=='missions'} className="garden-keeper-missions">{missions.length?<><p className="garden-keeper-note"><Sprout size={15}/>Quà tự vào túi khi hoàn thành. Ngày và tuần tính theo giờ Việt Nam.</p>{missions.map(mission=><article key={mission.id} className={mission.done?'is-done':''}><div><span>{mission.period==='daily'?'Hôm nay':'Tuần này'}</span>{mission.done&&<span><Check size={13}/>Đã nhận</span>}</div><h3>{mission.name}</h3><progress value={mission.value} max={mission.goal} aria-label={mission.name}/><p><strong>{mission.prize}</strong><small>{mission.value}/{mission.goal}</small></p></article>)}</>:<p className="garden-keeper-empty">Mình đang chuẩn bị nhiệm vụ cho bạn. Hãy ghé lại sau nhé!</p>}</section>
 <section id="garden-keeper-journal" role="tabpanel" aria-labelledby="garden-keeper-journal-tab" hidden={tab!=='journal'} className="garden-keeper-journal">{garden.history.length?<><p className="garden-keeper-note">Những món quà gần đây trên hành trình nuôi vườn của bạn.</p><ol>{garden.history.map(item=><li key={item.event}><span><Sprout size={15}/></span><div><p>{item.label}</p><time dateTime={new Date(item.at).toISOString()}>{new Date(item.at).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'})}</time></div></li>)}</ol></>:<p className="garden-keeper-empty">Sổ tay còn trống. Hoàn thành bài học đầu tiên để mình ghi lại món quà của bạn nhé!</p>}</section>
 <footer><a href="/my-learning">Tiếp tục học để nuôi vườn<ArrowUpRight size={14}/></a></footer></div></dialog>,document.body)
}
