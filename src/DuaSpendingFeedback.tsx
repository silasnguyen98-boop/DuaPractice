import {useEffect,useRef,useState} from 'react'
import {Coins,ArrowDownRight,PiggyBank} from 'lucide-react'
import {useAuth} from './authState'
import {duaAmount} from './duaCurrency.mjs'
import {reportGardenSpend,type SpendReceipt} from './duaSpending'
import './DuaSpendingFeedback.css'
const money=new Intl.NumberFormat('vi-VN',{maximumFractionDigits:1}),formatDua=(value:number)=>money.format(duaAmount(value))
export default function DuaSpendingFeedback(){const {user}=useAuth();return user?<SpendingSession key={user.id}/>:null}
function SpendingSession(){
 const panel=useRef<HTMLDivElement>(null),seen=useRef(new Set<string>()),wallet=useRef<{coins:number;version:number}|null>(null),[receipt,setReceipt]=useState<SpendReceipt|null>(null),[display,setDisplay]=useState(0)
 useEffect(()=>{
  const spent=(event:Event)=>{const r=(event as CustomEvent<SpendReceipt>).detail;if(!r||!Number.isSafeInteger(r.amount)||r.amount<=0||!Number.isSafeInteger(r.balance)||r.balance<0||seen.current.has(r.id))return
   seen.current.add(r.id);if(seen.current.size>200)seen.current.delete(seen.current.values().next().value!)
   setDisplay(r.balance+r.amount);setReceipt(r)
  }
  const changed=(event:Event)=>{const g=(event as CustomEvent).detail;if(!Number.isSafeInteger(g?.coins)||!Number.isSafeInteger(g?.version)||g.coins<0||wallet.current&&g.version<=wallet.current.version)return
   const before=wallet.current;wallet.current={coins:g.coins,version:g.version}
   if(event.type==='datalab-garden-changed'&&before&&!g.silentSpend)reportGardenSpend(g,before.coins)
  }
  window.addEventListener('datalab-dua-spent',spent);window.addEventListener('datalab-garden-changed',changed);window.addEventListener('datalab-wallet-observed',changed)
  return()=>{window.removeEventListener('datalab-dua-spent',spent);window.removeEventListener('datalab-garden-changed',changed);window.removeEventListener('datalab-wallet-observed',changed)}
 },[])
 useEffect(()=>{
  if(!receipt)return
  const p=panel.current;try{p?.hidePopover();p?.showPopover()}catch{/* Fixed overlay supports browsers without Popover. */}
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,start=performance.now(),from=receipt.balance+receipt.amount;let frame=0
  const tick=(at:number)=>{const t=Math.min(1,(at-start)/850);setDisplay(Math.round(from-receipt.amount*(1-(1-t)**3)));if(t<1)frame=requestAnimationFrame(tick)}
  if(reduce)setDisplay(receipt.balance);else frame=requestAnimationFrame(tick)
  const timer=setTimeout(()=>{try{p?.hidePopover()}catch{}setReceipt(null)},4200)
  return()=>{cancelAnimationFrame(frame);clearTimeout(timer)}
 },[receipt])
 return <div ref={panel} popover="manual" className={`dua-spend-feedback ${receipt?'is-visible':''}`} role="status" aria-live="polite" aria-atomic="true">{receipt&&<><div className="dua-spend-icon" aria-hidden="true">{receipt.transfer?<PiggyBank size={23}/>:<Coins size={23}/>}<ArrowDownRight size={12}/></div><div className="dua-spend-body"><span>{receipt.transfer?'ĐÃ CHUYỂN VÀO HŨ':'THANH TOÁN THÀNH CÔNG'}</span><strong>−{formatDua(receipt.amount)} <small>DUA</small></strong><p>{receipt.label}</p><div className="dua-spend-balance">Ví còn <b aria-hidden="true">{formatDua(display)} DUA</b><span className="dua-spend-sr">{formatDua(receipt.balance)} DUA</span></div></div><div className="dua-spend-particles" aria-hidden="true">{[0,1,2].map(i=><i key={i}>Đ</i>)}</div></>}</div>
}
