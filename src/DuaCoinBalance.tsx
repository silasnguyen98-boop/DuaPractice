import {formatDua,formatDuaCompact} from './duaCurrency.mjs'
import {useEffect,useId,useRef,useState,type ReactNode} from 'react'
import {Check,Coins,Trophy} from 'lucide-react'
import DesktopMenuArt from './DesktopMenuArt'
import {levelProgress} from './experienceCurve.mjs'
import {useAuth,type User} from './authState'
import type {GardenState} from './gardenModel'
import './DuaCoinBalance.css'
export default function DuaCoinBalance({disabled=false,showLearningStats=false}:{disabled?:boolean;showLearningStats?:boolean}) {
 const {user}=useAuth()
 return user?<BalanceSession key={user.id} disabled={disabled} showLearningStats={showLearningStats} attendance={user.attendance}/>:null
}
function BalanceSession({disabled,showLearningStats,attendance}:{disabled:boolean;showLearningStats:boolean;attendance:User['attendance']}) {
 const streak=attendance?.current
 const [xp,setXP]=useState<number|null>(null)
 const [coins,setCoins]=useState<number|null>(null),[shown,setShown]=useState<number|null>(null),shownRef=useRef<number|null>(null)
 const version=useRef(-1)
 useEffect(()=>{
  const controller=new AbortController()
  const update=(garden:GardenState)=>{
   if(!Number.isSafeInteger(garden?.coins)||garden.coins<0||!Number.isSafeInteger(garden.version)||garden.version<version.current)return
   version.current=garden.version
   if(typeof garden.xp==='number'&&Number.isSafeInteger(garden.xp)&&garden.xp>=0)setXP(garden.xp)
   setCoins(garden.coins);window.dispatchEvent(new CustomEvent('datalab-wallet-observed',{detail:garden}))
  }
  const load=async()=>{
   if(document.visibilityState==='hidden')return
   try{
    const response=await fetch('/api/learning/garden',{cache:'no-store',signal:controller.signal})
    if(response.ok){const data=await response.json();if(!controller.signal.aborted)update(data.garden)}
   }catch{/* Keep the last known balance and retry when the page regains focus. */}
  }
  const refresh=()=>void load()
  const changed=(event:Event)=>{const garden=(event as CustomEvent<GardenState>).detail;if(garden)update(garden);else refresh()}
  void load()
  window.addEventListener('focus',refresh)
  document.addEventListener('visibilitychange',refresh)
  window.addEventListener('datalab-garden-changed',changed)
  return()=>{controller.abort();window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);window.removeEventListener('datalab-garden-changed',changed)}
 },[])
 useEffect(()=>{if(coins===null)return;const from=shownRef.current??coins,start=performance.now();let frame=0;const tick=(at:number)=>{const t=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,(at-start)/850),n=Math.round(from+(coins-from)*(1-(1-t)**3));shownRef.current=n;setShown(n);if(t<1)frame=requestAnimationFrame(tick)};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame)},[coins])
 const amount=shown===null?'—':formatDuaCompact(shown)
 const label=coins===null?'Số dư ví DUA đang tải':`${formatDua(coins)} DUA trong ví`
 const progress=xp===null?null:levelProgress(xp)
 return <>
  <StatPanel kind="wallet" label={label} disabled={disabled} compact trigger={<><strong>{amount}</strong><span>DUA</span></>}>
   {open=><WalletDetails coins={coins} open={open}/>}
  </StatPanel>
  {showLearningStats&&<div className="navigation-learning-stats" role="group" aria-label="DUA, streak và cấp độ">
   <StatPanel kind="wallet" label={label} disabled={disabled} trigger={<><strong>{amount}</strong><span>DUA</span></>}>
    {open=><WalletDetails coins={coins} open={open}/>}
   </StatPanel>
   <StatPanel kind="streak" label={streak===undefined?'Streak đang tải':`Streak ${streak} ngày`} disabled={disabled} trigger={<><strong>{streak??'—'}</strong><span>ngày</span></>}>
    <div className="navigation-stat-hero">
     <StatTitle kind="streak" caption="Chuỗi điểm danh" value={streak===undefined?'— ngày':`${streak} ngày streak`}/>
     {attendance&&<StreakWeek today={attendance.today} days={attendance.days}/>}
    </div>
    <div className="navigation-stat-body">
     <div className="navigation-rank-row"><Trophy size={20} aria-hidden="true"/><StreakRank/></div>
     <a href="/leaderboard#goals">Xem xếp hạng <span aria-hidden="true">→</span></a>
    </div>
   </StatPanel>
   <StatPanel kind="level" label={progress===null?'Cấp độ đang tải':`Level ${progress.level}`} disabled={disabled} trigger={<><span>Level</span><strong>{progress?.level??'—'}</strong></>}>
    <div className="navigation-stat-hero">
     <StatTitle kind="level" caption="Cấp độ hiện tại" value={`Level ${progress?.level??'—'}`}/>
     {progress&&<div className="navigation-level-progress">
      <progress aria-label="Tiến độ lên cấp" value={progress.current} max={progress.required}/>
      <p>Cần thêm <strong>{progress.remaining.toLocaleString('vi-VN')} XP</strong> để lên level {progress.level+1}</p>
     </div>}
    </div>
    <div className="navigation-stat-body">
     <a href="/theory">Học để kiếm XP <span aria-hidden="true">→</span></a>
     <a className="navigation-stat-secondary" href="/practice">Thực hành kiếm XP <span aria-hidden="true">→</span></a>
    </div>
   </StatPanel>
  </div>}
 </>
}

function WalletDetails({coins,open}:{coins:number|null;open:boolean}){
 const [jar,setJar]=useState<{principal:number;interest:number}|null>(null)
 const [unavailable,setUnavailable]=useState(false)
 useEffect(()=>{
  if(!open)return
  let request:AbortController|undefined
  async function load(){
   request?.abort()
   const controller=new AbortController()
   request=controller
   try{
    const response=await fetch('/api/shop/pet-bank?view=summary',{cache:'no-store',signal:controller.signal})
    if(!response.ok)throw new Error()
    const {totals}=await response.json()
    if(!Number.isSafeInteger(totals?.principal)||totals.principal<0||!Number.isSafeInteger(totals.interest)||totals.interest<0||
       !Number.isSafeInteger(totals.principal+totals.interest))throw new Error()
    if(!controller.signal.aborted){setJar(totals);setUnavailable(false)}
   }catch{
    if(!controller.signal.aborted)setUnavailable(true)
   }
  }
  const refresh=()=>{if(!document.hidden)void load()}
  void load()
  window.addEventListener('focus',refresh)
  window.addEventListener('datalab-shop-changed',refresh)
  return()=>{request?.abort();window.removeEventListener('focus',refresh);window.removeEventListener('datalab-shop-changed',refresh)}
 },[open])
 return <>
  <div className="navigation-stat-hero">
   <StatTitle kind="wallet" caption="Trong ví" value={coins===null?'— DUA':`${formatDua(coins)} DUA`}/>
  </div>
  <div className="navigation-stat-body">
   <a className="navigation-stat-secondary navigation-jar-link" href="/shop?tab=pet#pet-bank-title">
    <DesktopMenuArt kind="jar"/>
    <span><strong>Trong Hũ Dứa</strong><span className="navigation-jar-value" aria-live="polite">
     {unavailable?'Chưa tải được số dư':jar?`${formatDua(jar.principal+jar.interest)} DUA`:'Đang tải…'}
    </span>{!unavailable&&jar&&jar.interest>0&&<small>Gồm tiền gốc và lãi chờ nhận</small>}</span>
    <span aria-hidden="true">→</span>
   </a>
   <a href="/shop">Đi mua sắm <span aria-hidden="true">→</span></a>
  </div>
 </>
}

function StatTitle({kind,caption,value}:{kind:'wallet'|'streak'|'level';caption:string;value:string}){
 return <div className="navigation-stat-title">
  <div><p>{caption}</p><h2>{value}</h2></div>
  <div className="navigation-stat-emblem"><DesktopMenuArt kind={kind}/></div>
 </div>
}

const weekdayLabels=['CN','T2','T3','T4','T5','T6','T7']
function StreakWeek({today,days}:{today:string;days:string[]}){
 const timestamp=Date.parse(today+'T00:00:00Z')
 if(!Number.isFinite(timestamp))return null
 return <ul className="navigation-streak-week" aria-label="Điểm danh 7 ngày gần đây">
  {Array.from({length:7},(_,index)=>{
   const date=new Date(timestamp-(6-index)*86400000)
   const checked=days.includes(date.toISOString().slice(0,10))
   return <li key={index} aria-current={index===6?'date':undefined}
    aria-label={`${date.getUTCDate()}/${date.getUTCMonth()+1}, ${checked?'đã điểm danh':'chưa điểm danh'}`}>
    <span>{weekdayLabels[date.getUTCDay()]}</span><span className={checked?'is-checked':undefined}>{checked&&<Check size={15} strokeWidth={3} aria-hidden="true"/>}</span>
   </li>
  })}
 </ul>
}

function StatPanel({kind,label,disabled,trigger,children,compact=false}:{kind:'wallet'|'streak'|'level';label:string;disabled:boolean;trigger:ReactNode;children:ReactNode|((open:boolean)=>ReactNode);compact?:boolean}){
 const id=useId()
 const button=useRef<HTMLButtonElement>(null)
 const panel=useRef<HTMLDivElement>(null)
 const [open,setOpen]=useState(false)
 const [visited,setVisited]=useState(false)
 const expanded=open&&!disabled
 function show(){
  if(disabled)return
  setVisited(true)
  setOpen(true)
 }
 return <div className={`navigation-stat-wrap is-${kind}${compact?' navigation-wallet-compact':''}`}
  onPointerEnter={event=>{if(!compact&&event.pointerType!=='touch')show()}}
  onPointerLeave={()=>{if(!compact&&!panel.current?.contains(document.activeElement))setOpen(false)}}
  onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setOpen(false)}}
  onKeyDown={event=>{
   if(event.key!=='Escape'||!expanded)return
   event.stopPropagation()
   button.current?.focus()
   setOpen(false)
  }}>
  <button ref={button} type="button" className={compact?'navigation-dua-coins':`navigation-learning-stat is-${kind}`} aria-label={label}
   aria-expanded={expanded} aria-controls={id} disabled={disabled}
   onFocus={event=>{if(!compact&&event.currentTarget.matches(':focus-visible'))show()}}
   onClick={()=>{if(expanded&&(compact||button.current?.matches(':focus-visible')))setOpen(false);else show()}}>
   {compact?<Coins size={17} aria-hidden="true"/>:<DesktopMenuArt kind={kind}/>}{trigger}
  </button>
  <div ref={panel} id={id} className="navigation-stat-panel" hidden={!expanded}>
   {visited&&<div className="navigation-stat-card">{typeof children==='function'?children(expanded):children}</div>}
  </div>
 </div>
}

function StreakRank(){
 const [rank,setRank]=useState<number|null|'loading'|'error'>('loading')
 useEffect(()=>{
  const controller=new AbortController()
  async function load(){
   try{
    const response=await fetch('/api/learning/streak-leaderboard',{cache:'no-store',signal:controller.signal})
    if(!response.ok)throw new Error()
    const {currentUser}=await response.json()
    if(!controller.signal.aborted)setRank(currentUser?.rank??null)
   }catch{
    if(!controller.signal.aborted)setRank('error')
   }
  }
  void load()
  return()=>controller.abort()
 },[])
 return <p role="status">{typeof rank==='number'?<>Bạn đứng <strong>hạng {rank.toLocaleString('vi-VN')}</strong></>:rank==='loading'?'Đang tải thứ hạng…':rank==='error'?'Chưa tải được thứ hạng.':'Bạn chưa có hạng.'}</p>
}
