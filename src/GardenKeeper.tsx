import {formatDua,roundDuaText} from './duaCurrency.mjs'
import {useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {ArrowUpRight,BookOpen,Check,ClipboardList,MessageCircle,Sprout,X} from 'lucide-react'
import CompanionArt from './CompanionArt'
import type {GardenState} from './gardenModel'
import {keeperIdleLines,keeperReply,type KeeperTopic} from './gardenKeeperDialogue'
import './GardenKeeper.css'
export function GardenKeeperCharacter(){
 return <span className="garden-keeper-character" aria-hidden="true"><CompanionArt species="data-gardener" animated={false}/></span>
}
export function GardenKeeperButton({onClick,pending,garden,paused=false}:{onClick:()=>void;pending:number;garden:GardenState;paused?:boolean}){
 const [line,setLine]=useState(0),[greeting,setGreeting]=useState(false),button=useRef<HTMLButtonElement>(null),greetTimer=useRef<ReturnType<typeof setTimeout>|null>(null)
 const lines=keeperIdleLines(garden)
 useEffect(()=>{const timer=window.setInterval(()=>{if(!document.hidden)setLine(value=>(value+1)%4)},9000);return()=>window.clearInterval(timer)},[])
 useEffect(()=>{
  const node=button.current;if(!node)return
  const observer=new IntersectionObserver(([entry])=>node.classList.toggle('is-offscreen',!entry.isIntersecting),{root:node.closest('.garden-world-viewport')});observer.observe(node)
  const visibility=()=>node.classList.toggle('is-tab-hidden',document.hidden);visibility();document.addEventListener('visibilitychange',visibility)
  return()=>{observer.disconnect();document.removeEventListener('visibilitychange',visibility);if(greetTimer.current)clearTimeout(greetTimer.current)}
 },[])
 function alignBubble(){const node=button.current,viewport=node?.closest('.garden-world-viewport');if(!node||!viewport)return;const r=node.getBoundingClientRect(),v=viewport.getBoundingClientRect(),center=r.left+r.width/2,left=Math.max(v.left+8,Math.min(v.right-198,center-95));node.style.setProperty('--keeper-bubble-shift',`${left-(center-95)}px`)}
 function greet(){if(greetTimer.current||paused)return;setGreeting(true);greetTimer.current=setTimeout(()=>{greetTimer.current=null;setGreeting(false);onClick()},200)}
 return <button ref={button} className={`garden-keeper-trigger is-world-npc ${paused?'is-paused':''} ${greeting?'is-greeting':''}`} onPointerEnter={alignBubble} onFocus={alignBubble} onClick={greet} aria-label="Nói chuyện với Người giữ vườn" aria-haspopup="dialog"><span className="garden-keeper-ground" aria-hidden="true"/><span className="garden-keeper-bubble"><span className="garden-keeper-speech" key={line}>{lines[line]}</span><span aria-hidden="true">{pending>0?'!':'♡'}</span></span><span className="garden-keeper-sprite"><GardenKeeperCharacter/></span><span className="garden-keeper-name">Dứa giữ vườn</span><span className="garden-keeper-action"><MessageCircle size={11}/>Trò chuyện</span><span className="garden-keeper-greet-spark" aria-hidden="true">✦</span></button>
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
 const missions=garden.missions??[],done=missions.filter(item=>item.done).length,daily=missions.filter(m=>m.period==='daily'),dailyCoins=daily.reduce((sum,m)=>sum+(m.coins??0),0),dailyDone=daily.filter(m=>m.done).length
 return createPortal(<dialog ref={dialog} className="garden-keeper-dialog" aria-labelledby="garden-keeper-title" onCancel={event=>{event.preventDefault();onClose()}} onClick={event=>{if(event.target===event.currentTarget)onClose()}}><div className="garden-keeper-dialog-body"><button className="garden-keeper-close" aria-label="Đóng Người giữ vườn" onClick={onClose}><X size={19}/></button><header><GardenKeeperCharacter/><div><span>GẶP GỠ TRONG VƯỜN</span><h2 id="garden-keeper-title">{tab==='missions'?'Nhiệm vụ nông trại':'Nhật ký khu vườn'}</h2><p>Học một chút mỗi ngày, mang quà về cho vườn.</p></div></header>
 <details className="garden-keeper-conversation"><summary>Trò chuyện với Dứa</summary><p role="status" aria-live="polite">{reply}</p><div><button type="button" aria-pressed={topic==='garden'} onClick={()=>talk('garden')}>Vườn mình cần gì?</button><button type="button" aria-pressed={topic==='coins'} onClick={()=>talk('coins')}>Kiếm DUA thế nào?</button><button type="button" onClick={()=>talk('story')}>{topic==='story'?'Kể tiếp đi Dứa!':'Kể chuyện đi Dứa!'}</button></div></details>
 <div className="garden-keeper-tabs" role="tablist" aria-label="Sổ tay Người giữ vườn" onKeyDown={event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const next=event.key==='Home'?'missions':event.key==='End'?'journal':tab==='missions'?'journal':'missions';setTab(next);(next==='missions'?missionsTab:journalTab).current?.focus()}}><button ref={missionsTab} id="garden-keeper-missions-tab" role="tab" aria-selected={tab==='missions'} aria-controls="garden-keeper-missions" tabIndex={tab==='missions'?0:-1} onClick={()=>setTab('missions')}><ClipboardList size={16}/>Nhiệm vụ <small>{done}/{missions.length}</small></button><button ref={journalTab} id="garden-keeper-journal-tab" role="tab" aria-selected={tab==='journal'} aria-controls="garden-keeper-journal" tabIndex={tab==='journal'?0:-1} onClick={()=>setTab('journal')}><BookOpen size={16}/>Nhật ký</button></div>
 <section id="garden-keeper-missions" role="tabpanel" aria-labelledby="garden-keeper-missions-tab" hidden={tab!=='missions'} className="garden-keeper-missions">{missions.length?<><div className="garden-quest-hero"><span>QUÀ MỖI NGÀY</span><strong>{formatDua(dailyCoins)} <small>DUA</small></strong><p>Hoàn thành 3 mốc học tập để mở quà thưởng thêm.</p><div><span>Đã xong {dailyDone}/{daily.length} mốc</span><b>{Math.round(dailyDone/Math.max(1,daily.length)*100)}%</b></div><progress value={dailyDone} max={Math.max(1,daily.length)} aria-label="Tiến độ nhiệm vụ hôm nay"/></div><p className="garden-keeper-note"><Sprout size={15}/>Quà tự vào túi khi hoàn thành · Làm mới theo giờ Việt Nam.</p>{missions.map(mission=><article key={mission.id} className={`${mission.done?'is-done':''} ${mission.id.endsWith(':bundle')?'is-bonus':''}`}><div><span>{mission.period==='daily'?'Hôm nay':'Tuần này'}</span>{mission.done&&<span><Check size={13}/>Đã nhận</span>}</div><h3>{mission.name}</h3><progress value={mission.value} max={mission.goal} aria-label={mission.name}/><p><strong>{mission.prize}</strong><small>{mission.value}/{mission.goal} {mission.unit??''}</small></p>{!mission.done&&mission.href&&!mission.id.endsWith(':bundle')&&<a className="garden-quest-go" href={mission.href}>{mission.href==='/practice'?'Luyện ngay':'Học ngay'}<ArrowUpRight size={13}/></a>}</article>)}</>:<p className="garden-keeper-empty">Mình đang chuẩn bị nhiệm vụ cho bạn. Hãy ghé lại sau nhé!</p>}</section>
 <section id="garden-keeper-journal" role="tabpanel" aria-labelledby="garden-keeper-journal-tab" hidden={tab!=='journal'} className="garden-keeper-journal">{garden.history.length?<><p className="garden-keeper-note">Những món quà gần đây trên hành trình nuôi vườn của bạn.</p><ol>{garden.history.map(item=><li key={item.event}><span><Sprout size={15}/></span><div><p>{roundDuaText(item.label)}</p><time dateTime={new Date(item.at).toISOString()}>{new Date(item.at).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'})}</time></div></li>)}</ol></>:<p className="garden-keeper-empty">Sổ tay còn trống. Hoàn thành bài học đầu tiên để mình ghi lại món quà của bạn nhé!</p>}</section>
 <footer><a href="/my-learning">Tiếp tục học để nuôi vườn<ArrowUpRight size={14}/></a></footer></div></dialog>,document.body)
}
