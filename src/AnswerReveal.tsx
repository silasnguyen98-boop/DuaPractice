import {formatDua} from './duaCurrency.mjs'
import duaPrices from './duaPrices.json'
import {useEffect,useId,useRef,useState,type ReactNode} from 'react'
import {BookOpen,Check,Coins,Crown,LockKeyhole,X} from 'lucide-react'
import {useAuth} from './authState'
import './AnswerReveal.css'
type Access<T>={allowed:boolean;purchased:boolean;price:number;accessUntil:number|null;content?:T}
type Props<T>={course:string;lesson:string;label?:string;children:(content:T)=>ReactNode;onOpenChange?:(open:boolean)=>void}
export default function AnswerReveal<T=Record<string,unknown>>(props:Props<T>){
 const {user}=useAuth()
 return <AnswerSession key={`${user?.id??'visitor'}:${props.course}:${props.lesson}`} {...props}/>
}
function AnswerSession<T>({course,lesson,label='Xem đáp án',children,onOpenChange}:Props<T>){
 const {user,requestLogin}=useAuth(),[access,setAccess]=useState<Access<T>|null>(null),[open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('')
 const dialog=useRef<HTMLDialogElement>(null),panelId=useId(),titleId=useId(),hintId=useId(),active=useRef(true),sequence=useRef(0)
 const price=access?.price??duaPrices.answerUnlock,priceLabel=formatDua(price)
 const tier=Boolean(user&&['plus','student','admin'].includes(user.role))
 useEffect(()=>{active.current=true;return()=>{active.current=false}},[])
 useEffect(()=>{
  ++sequence.current;setOpen(false);setAccess(null);onOpenChange?.(false)
 },[user?.role,user?.plusExpiresAt,user?.proExpiresAt]) // Server checks the current tier again on each open.
 useEffect(()=>{
  if(!user)return
  const controller=new AbortController(),version=++sequence.current
  void fetch(`/api/learning/answers?course=${encodeURIComponent(course)}&lesson=${encodeURIComponent(lesson)}&status=1`,{cache:'no-store',signal:controller.signal}).then(async response=>{
   if(!response.ok)return
   const status=await response.json()
   if(!controller.signal.aborted&&sequence.current===version)setAccess({allowed:status.allowed,purchased:status.purchased,price:status.price,accessUntil:status.accessUntil})
  }).catch(()=>{})
  return()=>controller.abort()
 },[course,lesson,user?.id,user?.role,user?.plusExpiresAt,user?.proExpiresAt])
 useEffect(()=>{
  const unlocked=(event:Event)=>{
   const detail=(event as CustomEvent<{course:string;lesson:string}>).detail
   if(detail?.course!==course||detail.lesson!==lesson)return
   ++sequence.current
   setAccess(current=>({...current,allowed:true,purchased:true,price:current?.price??duaPrices.answerUnlock,accessUntil:null}))
  }
  window.addEventListener('datalab-answer-unlocked',unlocked)
  return()=>window.removeEventListener('datalab-answer-unlocked',unlocked)
 },[course,lesson])
 useEffect(()=>{
  if(!open||!access?.accessUntil)return
  const timer=setTimeout(()=>{setOpen(false);setAccess(null);onOpenChange?.(false)},Math.max(0,Math.min(2147483647,access.accessUntil-Date.now())))
  return()=>clearTimeout(timer)
 },[open,access?.accessUntil,onOpenChange])
 async function reveal(purchase=false){
  if(!user){requestLogin('view-answer');return}
  if(busy)return
  if(open&&!purchase){setOpen(false);onOpenChange?.(false);return}
  setBusy(true);setError('')
  const version=++sequence.current
  try{
   const r=await fetch(`/api/learning/answers${purchase?'':`?course=${encodeURIComponent(course)}&lesson=${encodeURIComponent(lesson)}`}`,{method:purchase?'POST':'GET',cache:'no-store',...(purchase?{headers:{'Content-Type':'application/json'},body:JSON.stringify({course,lesson,confirmed:true,expectedPrice:price})}:{})}),d=await r.json()
   if(!r.ok)throw Error(d.error||'Chưa mở được lời giải. Bạn thử lại nhé.')
   if(!active.current||sequence.current!==version)return
   setAccess(d)
   if(d.allowed&&d.content){setOpen(true);onOpenChange?.(true);dialog.current?.close();if(purchase){window.dispatchEvent(new Event('datalab-garden-changed'));window.dispatchEvent(new CustomEvent('datalab-answer-unlocked',{detail:{course,lesson}}))}}
   else dialog.current?.showModal()
  }catch(e){if(active.current)setError(e instanceof Error?e.message:'Chưa mở được lời giải.')}
  finally{if(active.current)setBusy(false)}
 }
 return <div className="answer-access"><button type="button" className="answer-access-toggle" disabled={busy} aria-expanded={open} aria-controls={panelId} aria-label={open?'Ẩn lời giải':label} aria-describedby={!open&&(!tier||access?.purchased)?hintId:undefined} onClick={()=>void reveal()}>{open?<BookOpen size={16}/>:tier||access?.purchased?<BookOpen size={16}/>:<LockKeyhole size={15}/>}<span>{busy?'Đang kiểm tra…':open?'Ẩn lời giải':label}</span>{!open&&!tier&&!access?.purchased&&<small id={hintId}>Plus / {priceLabel} DUA</small>}{access?.purchased&&!open&&<small id={hintId}><Check size={12}/>Đã mở bài này</small>}</button>
  {error&&<p className="answer-access-error" role="alert">{error}</p>}
  {open&&access?.allowed&&access.content&&<div id={panelId} className="answer-access-content">{children(access.content)}</div>}
  <dialog ref={dialog} className="answer-access-dialog" aria-labelledby={titleId} onCancel={e=>{if(busy)e.preventDefault()}}><button type="button" className="answer-access-close" aria-label="Đóng mở khóa lời giải" disabled={busy} onClick={()=>dialog.current?.close()}><X size={20}/></button><span className="answer-access-icon"><LockKeyhole size={26}/></span><p className="answer-access-kicker">THÊM MỘT CÁCH ĐỂ HIỂU BÀI</p><h2 id={titleId}>Mở lời giải bài này</h2><p>Bạn có thể dùng Plus để xem lời giải, hoặc mở riêng bài này bằng DUA đã tích lũy.</p><a className="answer-access-plus" href="/upgrade"><Crown size={18}/><span><strong>Mở với Plus</strong><small>Xem lời giải trong các lớp bạn có quyền học</small></span></a><div className="answer-access-or">HOẶC</div><button type="button" className="answer-access-buy" disabled={busy} onClick={()=>void reveal(true)}><Coins size={19}/>{busy?'Đang mở khóa…':`Dùng ${priceLabel} DUA để mở bài này`}</button><p className="answer-access-footnote">Chỉ trừ một lần cho bài này. Mọi phần lời giải trong bài được mở và bạn có thể xem lại mãi.</p>{error&&<p className="answer-access-error" role="alert">{error}</p>}</dialog>
 </div>
}
