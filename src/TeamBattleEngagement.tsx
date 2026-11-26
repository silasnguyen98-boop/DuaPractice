import BattlePopupContent from './BattlePopupContent'
import {useCallback,useEffect,useRef,useState,type ReactNode} from 'react'
import {X} from 'lucide-react'
import {useAuth} from './authState'
import {type BattleTeam} from './teamBattleModel'
import {TeamBattleEngagementContext,type Engagement} from './teamBattleEngagementState'
import './TeamBattle.css'
export default function TeamBattleEngagement({children}:{children:ReactNode}){
 const {user}=useAuth()
 return <EngagementSession key={user?`${user.id}:${user.role}`:'visitor'}>{children}</EngagementSession>
}
function EngagementSession({children}:{children:ReactNode}){
 const {user}=useAuth(),[data,setData]=useState<Engagement|null>(null),[ready,setReady]=useState(!user||user.role==='admin')
 const [prompt,setPrompt]=useState<Engagement|null>(null),[suppressed,setSuppressed]=useState(false),[confirm,setConfirm]=useState<BattleTeam|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('')
 const userId=user?.id,role=user?.role
 const initial=useRef(true),dialog=useRef<HTMLDialogElement>(null)
 const load=useCallback(async(signal?:AbortSignal)=>{
  try{
   const response=await fetch('/api/team-battles/engagement',{cache:'no-store',signal:AbortSignal.any([...(signal?[signal]:[]),AbortSignal.timeout(5000)])})
   if(!response.ok)throw Error('Chưa tải được đấu đội.')
   const next:Engagement=await response.json()
   if(signal?.aborted)return
   setData(next)
   const params=new URLSearchParams(window.location.search)
   const viewingResult=window.location.pathname==='/leaderboard'&&params.get('board')==='teams'&&params.has('round')
   if(initial.current&&next.prompt&&next.battle&&!(viewingResult&&next.prompt==='result')){setPrompt(next);setSuppressed(true)}
  }catch{ /* Attendance stays available when the battle service is unavailable. */ }
  finally{if(!signal?.aborted){initial.current=false;setReady(true)}}
 },[])
 useEffect(()=>{
  if(!userId||role==='admin')return
  const controller=new AbortController();void load(controller.signal)
  const update=()=>{if(!document.hidden)void load(controller.signal)}
  window.addEventListener('focus',update);window.addEventListener('datalab-battle-changed',update)
  const timer=setInterval(update,60000)
  return()=>{controller.abort();clearInterval(timer);window.removeEventListener('focus',update);window.removeEventListener('datalab-battle-changed',update)}
 },[userId,role,load])
 useEffect(()=>{
  if(!prompt)return
  const show=()=>{if(dialog.current&&!dialog.current.open&&!document.querySelector('dialog[open]'))dialog.current.showModal()}
  show();document.addEventListener('close',show,true)
  return()=>document.removeEventListener('close',show,true)
 },[prompt])
 async function act(team?:BattleTeam){
  const battle=prompt?.battle
  if(!battle||busy)return
  setBusy(true);setError('')
  try{
   const response=await fetch(`/api/team-battles/${battle.id}/${team?'join':'seen'}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(team?{team:team.key}:{kind:prompt.prompt})})
   const result=await response.json()
   if(!response.ok&&!(response.status===409&&!team&&prompt.prompt==='selection'))throw Error(result.error||'Chưa lưu được. Bạn thử lại nhé.')
   if(team)window.dispatchEvent(new Event('datalab-battle-changed'))
   setPrompt(null);setConfirm(null);dialog.current?.close();void load()
  }catch(e){setError(e instanceof Error?e.message:'Chưa lưu được. Bạn thử lại nhé.')}
  finally{setBusy(false)}
 }
 const battle=prompt?.battle
 return <TeamBattleEngagementContext.Provider value={{ready,suppressAttendance:suppressed,data}}>{children}
  {battle&&<dialog ref={dialog} className="battle-dialog battle-popup battle-engagement-dialog" aria-labelledby="battle-welcome-title" onCancel={e=>{e.preventDefault();if(!busy)void act()}}>
   <button className="battle-picker-close" aria-label="Đóng thông báo đấu đội" disabled={busy} onClick={()=>void act()}><X size={19}/></button>
   <BattlePopupContent battle={battle} titleId="battle-welcome-title" result={prompt.prompt==='result'} confirm={confirm} busy={busy} onPick={setConfirm} onBack={()=>setConfirm(null)} onConfirm={()=>void act(confirm??undefined)} onLater={()=>void act()} onView={()=>void act().then(()=>{if(!dialog.current?.open)location.href=`/leaderboard?board=teams&round=${encodeURIComponent(battle.id)}`})}/>

   {error&&<p className="battle-error" role="alert">{error}</p>}
  </dialog>}
 </TeamBattleEngagementContext.Provider>
}
