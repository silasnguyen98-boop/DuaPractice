import {useEffect,useId,useRef,useState} from 'react'
import {Check,Users,X} from 'lucide-react'
import BattlePopupContent from './BattlePopupContent'
import {useAuth} from './authState'
import {battleMascot,type Battle,type BattleData,type BattleTeam} from './teamBattleModel'
import './TeamBattle.css'

export default function TeamJoinButton({roundId,onJoined}:{roundId:string;onJoined:()=>void}){
 const {user,requestLogin}=useAuth()
 const dialog=useRef<HTMLDialogElement>(null),title=useId(),request=useRef<AbortController|null>(null)
 const [battle,setBattle]=useState<Battle|null>(null)
 const [confirm,setConfirm]=useState<BattleTeam|null>(null)
 const [loading,setLoading]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('')
 const team=battle?.teams.find(team=>team.key===battle.me?.team)
 useEffect(()=>()=>request.current?.abort(),[])

 async function load(){
  request.current?.abort()
  const controller=new AbortController()
  request.current=controller
  setLoading(true);setError('')
  try{
   const response=await fetch(`/api/team-battles?round=${encodeURIComponent(roundId)}`,{cache:'no-store',signal:controller.signal})
   const data:BattleData&{error?:string}=await response.json()
   if(!response.ok||!data.battle)throw Error(data.error??'Chưa tải được trận đấu.')
   if(!controller.signal.aborted)setBattle(data.battle)
  }catch(e){
   if(!controller.signal.aborted)setError(e instanceof Error?e.message:'Chưa tải được trận đấu.')
  }finally{if(!controller.signal.aborted)setLoading(false)}
 }
 function open(){
  if(!user){requestLogin();return}
  setBattle(null);setConfirm(null)
  dialog.current?.showModal()
  void load()
 }
 function close(){
  if(busy)return
  request.current?.abort()
  dialog.current?.close()
 }
 async function join(){
  if(!confirm||busy||!battle)return
  setBusy(true);setError('')
  try{
   const response=await fetch(`/api/team-battles/${encodeURIComponent(roundId)}/join`,{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({team:confirm.key})
   })
   const data:BattleData&{error?:string}=await response.json()
   if(!response.ok||!data.battle)throw Error(data.error??'Chưa chọn được đội.')
   setBattle(data.battle);setConfirm(null)
   onJoined()
   window.dispatchEvent(new Event('datalab-battle-changed'))
  }catch(e){
   await load()
   setConfirm(null)
   setError(e instanceof Error?e.message:'Chưa chọn được đội.')
  }finally{setBusy(false)}
 }
 return <>
  <button type="button" className="team-score-link" aria-haspopup="dialog" onClick={open}>Chọn đội <Users size={16} aria-hidden="true"/></button>
  <dialog ref={dialog} className="battle-dialog battle-popup" aria-labelledby={title} onCancel={event=>{event.preventDefault();close()}}>
   <button type="button" className="battle-picker-close" aria-label="Đóng chọn đội" disabled={busy} onClick={close}><X size={19} aria-hidden="true"/></button>
   {team?<div className={`battle-popup-confirm team-${team.key}`}>
    <h2 id={title}>Bạn đã là thành viên đội {team.name}</h2>
    <div className="battle-confirm-art"><span/><img src={battleMascot(team.key)} alt="" width="150" height="150"/></div>
    <div className="battle-popup-actions"><button type="button" className="battle-popup-primary" onClick={close}><Check size={16}/>Đã hiểu</button></div>
   </div>:battle&&!loading&&battle.status!=='finished'&&user?.role!=='admin'?<BattlePopupContent
    battle={battle} titleId={title} confirm={confirm} busy={busy}
    onPick={next=>{setConfirm(next);setError('')}} onBack={()=>setConfirm(null)} onConfirm={()=>void join()} onLater={close}
   />:<div className="battle-popup-heading">
    <h2 id={title}>Chọn đội</h2>
    {loading?<p role="status">Đang tải danh sách đội…</p>:battle?<p>{battle.status==='finished'?'Trận đã kết thúc.':'Tài khoản quản trị không tham gia thi đấu.'}</p>:<button type="button" className="battle-popup-secondary" onClick={()=>void load()}>Thử lại</button>}
   </div>}
   {error&&<p className="battle-error" role="alert">{error}</p>}
  </dialog>
 </>
}
