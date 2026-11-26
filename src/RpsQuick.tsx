import {createPortal} from 'react-dom'
import {useCallback,useEffect,useRef,useState} from 'react'
import {X} from 'lucide-react'
import {RpsHand,type Match} from './PetDuel'
import {formatDua} from './duaCurrency.mjs'
import './RpsQuick.css'
export default function RpsQuick({version,onOpen}:{version:number;onOpen:()=>void}){
 const [match,setMatch]=useState<Match|null>(null),[visible,setVisible]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[clock,setClock]=useState(0),[balance,setBalance]=useState<number|null>(null)
 const balanceFrame=useRef(0)
 const tracked=useRef(new Map<string,string>()),current=useRef<Match|null>(null),anchor=useRef({at:0,tick:0}),alive=useRef(true),flight=useRef(false),onOpenRef=useRef(onOpen),loadRef=useRef<()=>void>(()=>{})
 onOpenRef.current=onOpen
 const apply=useCallback((m:Match,explicit=false)=>{
  const before=tracked.current.get(m.id);tracked.current.set(m.id,m.status)
  if(m.kind!=='rps')return
  const changed=before!==m.status
  if(explicit||m.status==='active'||m.status==='pending'&&!m.isInviter||before&&changed){
   if(current.current?.id!==m.id&&current.current?.status==='active')return
   if(current.current?.id!==m.id){setBalance(null);setError('')}
   current.current=m;anchor.current={at:m.serverNow,tick:performance.now()};setClock(m.serverNow);setMatch(m)
   if(explicit||changed){setVisible(true);onOpenRef.current()}
  }
  if(before&&changed&&(m.status==='active'||m.status==='finished')){
   void fetch('/api/learning/garden',{cache:'no-store'}).then(r=>r.json()).then(data=>{if(!alive.current||!data.garden)return;const g=data.garden
    window.dispatchEvent(new CustomEvent('datalab-garden-changed',{detail:{...g,silentSpend:true}}))
    if(m.status==='finished'){const amount=(m.outcome==='won'?m.potDua:m.outcome==='draw'?m.stakeDua:0)*10,start=performance.now();cancelAnimationFrame(balanceFrame.current);const tick=(at:number)=>{if(!alive.current)return;const t=Math.min(1,(at-start)/850);setBalance(Math.round(g.coins-amount*(1-t)**3));if(t<1)balanceFrame.current=requestAnimationFrame(tick)};balanceFrame.current=requestAnimationFrame(tick)}
   }).catch(()=>{})
  }
 },[])
 const load=useCallback(async()=>{
  if(flight.current||document.hidden)return;flight.current=true
  try{const r=await fetch('/api/pet-social/challenges',{cache:'no-store'});if(!r.ok)return;const data=await r.json();if(!alive.current)return
   for(const m of (data.matches as Match[]).filter(m=>m.kind==='rps').reverse())apply(m)
  }catch{/* Existing live hints retry. */}finally{flight.current=false}
 },[apply]);loadRef.current=()=>void load()
 useEffect(()=>{alive.current=true;const open=(e:Event)=>apply((e as CustomEvent<Match>).detail,true);const visible=()=>{if(!document.hidden)loadRef.current()};window.addEventListener('datalab-rps-open',open);document.addEventListener('visibilitychange',visible);return()=>{alive.current=false;cancelAnimationFrame(balanceFrame.current);window.removeEventListener('datalab-rps-open',open);document.removeEventListener('visibilitychange',visible)}},[apply])
 useEffect(()=>{const t=setTimeout(()=>void load(),150);return()=>clearTimeout(t)},[version,load])
 useEffect(()=>{if(!match||!['pending','active'].includes(match.status))return;const timer=setTimeout(()=>void load(),Math.min(5000,Math.max(300,(match.nextChangeAt??match.expiresAt)-(anchor.current.at+performance.now()-anchor.current.tick)+100)));return()=>clearTimeout(timer)},[match,load])
 useEffect(()=>{if(!match||!['pending','active'].includes(match.status))return;const timer=setInterval(()=>setClock(anchor.current.at+performance.now()-anchor.current.tick),250);return()=>clearInterval(timer)},[match?.id,match?.status])
 useEffect(()=>{if(!visible||!match||match.status==='active'||match.status==='pending'&&!match.isInviter)return;const timer=setTimeout(()=>setVisible(false),match.status==='pending'?4500:6500);return()=>clearTimeout(timer)},[visible,match?.id,match?.status])
 async function act(action:string,body={}){if(!match||busy)return;setBusy(true);setError('');try{const r=await fetch(`/api/pet-social/challenges/${match.id}/${action}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(10000)}),data=await r.json();if(!r.ok)throw Error(data.error??'Thử lại nhé.');if(alive.current)apply(data,true)}catch(e){if(alive.current)setError((e as Error).message)}finally{if(alive.current)setBusy(false)}}
 if(!match)return null
 const remaining=Math.max(0,Math.ceil(((match.nextChangeAt??match.expiresAt)-clock)/1000)),finished=match.status==='finished',amount=match.outcome==='won'?match.potDua:match.outcome==='draw'?match.stakeDua:0
 return createPortal(<>{!visible&&['pending','active'].includes(match.status)&&<button className="rps-reopen" onClick={()=>{setVisible(true);onOpenRef.current()}}>✊ {match.status==='pending'?'Đang chờ lời mời':'Chọn tay'}{match.status==='active'?` · ${remaining}s`:''}</button>}{visible&&<section className="rps-quick" role="dialog" aria-label="Oẳn tù tì" aria-live="polite"><button className="rps-close" aria-label="Đóng oẳn tù tì" onClick={()=>setVisible(false)}><X size={16}/></button><span className="rps-label">OẲN TÙ TÌ · {match.opponent.name}</span>
 {match.status==='pending'?<><h3>{match.isInviter?`Đang chờ ${match.opponent.name} nhận lời mời…`:`${match.opponent.name} mời bạn chơi`}</h3><p>Góp 5.000 DUA · Thắng nhận 10.000 · Hòa hoàn tiền</p>{!match.isInviter&&<div className="rps-consent"><button disabled={busy||!remaining} onClick={()=>void act('accept')}>Nhận lời</button><button disabled={busy} onClick={()=>void act('decline')}>Để lần sau</button></div>}</>:match.status==='active'?<><h3>{match.phase==='countdown'?`Sẵn sàng · ${remaining}s`:match.myChoice!==null?'Đã chọn! Chờ bạn ấy…':`Chọn một tay · ${remaining}s`}</h3><div className="rps-hands">{[0,1,2].map(choice=><button key={choice} title={['Búa','Bao','Kéo'][choice]} aria-label={['Búa','Bao','Kéo'][choice]} aria-pressed={match.myChoice===choice} disabled={busy||match.phase!=='question'||match.myChoice!==null||remaining===0} onClick={()=>void act('answer',{round:match.round,choice})}><RpsHand choice={choice}/></button>)}</div><small className="rps-stake">−5.000 DUA · Đã góp vào ván</small></>:finished?<><h3>{match.outcome==='won'?'🎉 Bạn thắng!':match.outcome==='lost'?'Bạn thua rồi':'Hai bạn hòa!'}</h3><div className="rps-result-hands">{match.players.map(p=><span key={p.id}>{p.choice==null?'—':<RpsHand choice={p.choice}/>}<small>{p.isMe?'Bạn':p.name}</small></span>)}</div><strong className={`rps-money ${amount?'is-credit':''}`} key={`${match.id}:result`}>{amount?`+${formatDua(amount*10)}`:'−5.000'} DUA</strong><p>{match.outcome==='won'?'Tiền thắng đã vào ví.':match.outcome==='draw'?'Đã hoàn tiền góp.':'Tiền góp đã trừ khi bắt đầu ván.'}</p>{balance!==null&&<p className="rps-balance">Ví hiện tại · <b>{formatDua(balance)} DUA</b></p>}</>:<><h3>{match.status==='expired'?'Lời mời đã hết hạn':match.status==='declined'?'Bạn ấy hẹn dịp khác':'Đã hủy lời mời'}</h3><p>Chưa trừ DUA.</p></>}
 {error&&<p className="rps-error" role="alert">{error}</p>}</section>}</>,document.body)
}
