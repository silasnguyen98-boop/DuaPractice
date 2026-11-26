import {createPortal} from 'react-dom'
import type {Snapshot} from './PetRoom'
import {useCallback,useEffect,useRef,useState,useMemo} from 'react'
import {Gift,Coffee,X,Check} from 'lucide-react'
import {CAFE_DRINKS} from '../shared/pet-cafe.mjs'
import CafeDrinkMenu,{CafeDrinkArt} from './CafeDrinkMenu'
import {createShopRequestId} from './shopRequestId'
import {formatDua} from './duaCurrency.mjs'
import {reportGardenSpend} from './duaSpending'
import type {PetSocialTarget} from './PetSocial'
import './CafeTreats.css'
const errorText=(e:unknown)=>{const error=e as Error;return ['TimeoutError','AbortError'].includes(error.name)||error instanceof TypeError?'Kết nối chậm. Thử lại lời mời này nhé; món đã nhận không bị trừ DUA thêm.':error.message||'Chưa thực hiện được lời mời.'}
type Treat={id:string;incoming:boolean;peerName:string;drinkId:string;price:number;expiresAt:number;status:string}
type Guest={id:string;name:string;tableId?:string|null;seat?:number|null;drinkId?:string|null}
type Props={target:PetSocialTarget|null;version:number;enabled:boolean;players:Guest[];selfId:string;coins:number|null;onCloseTarget:()=>void;onWallet:(coins:number)=>void;onReceived:(snapshot:Snapshot)=>void}
export default function CafeTreats({target,version,enabled,players,selfId,coins,onCloseTarget,onWallet,onReceived}:Props){
 const dialog=useRef<HTMLDialogElement>(null),[open,setOpen]=useState(false),[sending,setSending]=useState(false),[showHistory,setShowHistory]=useState(false),[drink,setDrink]=useState('water'),[treats,setTreats]=useState<Treat[]>([]),[receiving,setReceiving]=useState<Treat|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[clock,setClock]=useState(Date.now()),requestId=useRef(createShopRequestId()),previous=useRef(new Map<string,string>()),owner=useRef(true),serverClock=useRef({at:Date.now(),tick:performance.now()})
 useEffect(()=>{owner.current=true;return()=>{owner.current=false}},[])
 const load=useCallback(async()=>{
  if(!enabled)return
  try{const r=await fetch('/api/pet-room/treats',{cache:'no-store',signal:AbortSignal.timeout(10000)});if(!r.ok)return;const data=await r.json();if(!owner.current)return
   if(Number.isFinite(data.serverNow)){serverClock.current={at:data.serverNow,tick:performance.now()};setClock(data.serverNow)}
   const accepted=(data.treats as Treat[]).filter(t=>!t.incoming&&t.status==='accepted'&&previous.current.get(t.id)==='pending'),spent=accepted.reduce((n,t)=>n+t.price,0)
   if(spent){const t=accepted[0];reportGardenSpend(data.garden,data.garden.coins+spent,accepted.length===1?`Mời ${t.peerName} · ${CAFE_DRINKS.find(d=>d.id===t.drinkId)?.name??'Món ngon'}`:`Mời ${accepted.length} món cho bạn bè`,false,spent)}

   previous.current=new Map(data.treats.map((t:Treat)=>[t.id,t.status]));setTreats(data.treats);if(data.garden){onWallet(data.garden.coins);window.dispatchEvent(new CustomEvent('datalab-garden-changed',{detail:data.garden}))}
  }catch{/* Next room hint or opening the tray retries without background polling. */}
 },[enabled,onWallet])
 useEffect(()=>{const timer=setTimeout(()=>void load(),100);return()=>clearTimeout(timer)},[load,version])
 useEffect(()=>{if(target){setSending(true);setOpen(true);setDrink('water');setError('');setNotice('');requestId.current=createShopRequestId()}},[target])
 useEffect(()=>{if(open)dialog.current?.showModal();else dialog.current?.close()},[open])
 useEffect(()=>{if(!treats.some(t=>t.status==='pending'))return;const timer=setInterval(()=>{const at=serverClock.current.at+performance.now()-serverClock.current.tick;setClock(at);if(!treats.some(t=>t.status==='pending'&&t.expiresAt>at))clearInterval(timer)},1000);return()=>clearInterval(timer)},[treats])
 useEffect(()=>{if(!notice)return;const timer=setTimeout(()=>setNotice(''),6000);return()=>clearTimeout(timer)},[notice])
 async function post(body:unknown){const r=await fetch('/api/pet-room/treats',{signal:AbortSignal.timeout(10000),method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),data=await r.json();if(!r.ok)throw Error(data.error??'Chưa gửi được lời mời.');return data}
 const visibleTreats=treats.filter(t=>showHistory||(t.status==='pending'&&t.expiresAt>clock))
 const item=CAFE_DRINKS.find(d=>d.id===drink),incoming=treats.filter(t=>t.incoming&&t.status==='pending'&&t.expiresAt>clock),me=players.find(p=>p.id===selfId),preferred=useMemo(()=>me?.tableId&&typeof me.seat==='number'?{tableId:me.tableId,seat:me.seat}:null,[me?.tableId,me?.seat]),receiveInfo=useMemo(()=>receiving?{id:receiving.id,fromName:receiving.peerName,drinkId:receiving.drinkId,price:receiving.price}:undefined,[receiving])
 async function send(){if(!target||!item||busy)return;setBusy(true);setError('');try{await post({targetId:target.id,drinkId:item.id,expectedPrice:item.price,requestId:requestId.current});if(!owner.current)return;setNotice(`Đã mời ${target.name}. Bạn chỉ trả DUA khi bạn ấy nhận món.`);setSending(false);onCloseTarget();void load()}catch(e){setError(errorText(e))}finally{setBusy(false)}}
 async function closeOffer(t:Treat){setBusy(true);setError('');try{await post({id:t.id,action:t.incoming?'decline':'cancel'});void load()}catch(e){setError(errorText(e))}finally{setBusy(false)}}
 async function receive(drinkId:string,tableId:string,seat:number){if(!receiving||busy)return;setBusy(true);setError('');try{const r=await fetch('/api/pet-room/seat',{signal:AbortSignal.timeout(10000),method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({treatId:receiving.id,drinkId,tableId,seat,expectedPrice:receiving.price})}),data=await r.json();if(!r.ok)throw Error(data.error??'Chưa nhận được món.');if(!owner.current)return;if(data.alreadyPurchased&&data.activeOrderId!==data.order?.id)throw Error('Món đã nhận trước đó và đã được dọn hoặc hết hạn. Không trừ thêm DUA.');onReceived(data);setReceiving(null);setNotice('Món đã được người bạn thanh toán. Chúc bạn ngon miệng!');void load()}catch(e){setError(errorText(e))}finally{setBusy(false)}}
 function close(){if(busy)return;setOpen(false);onCloseTarget();setError('')}
 return <><button className="cafe-treat-toggle" aria-label="Lời mời món trong quán" title="Mời nước & món ngon" disabled={!enabled} onClick={()=>{setSending(false);setOpen(true);setError('');setNotice('');onCloseTarget();void load()}}><Gift size={17}/>{incoming.length>0&&<b>{incoming.length}</b>}</button>
 {createPortal(<>{notice&&!open&&!receiving&&<p className="cafe-treat-toast" role="status">{notice}</p>}<dialog ref={dialog} className="cafe-treat-dialog" aria-labelledby="cafe-treat-title" onCancel={e=>{e.preventDefault();close()}}><button className="cafe-treat-close" aria-label="Đóng lời mời món" onClick={close} disabled={busy}><X size={18}/></button><span className="cafe-treat-kicker">TIỆM TRÀ DỨA · MỜI BẠN MỘT CHÚT VUI</span><h2 id="cafe-treat-title">{sending&&target?`Mời ${target.name} một món`:'Lời mời món của bạn'}</h2>
 {notice&&<p className="cafe-treat-notice" role="status"><Check size={15}/>{notice}</p>}{error&&<p className="cafe-treat-error" role="alert">{error}</p>}
 {sending&&target?<><p>Người nhận chọn ghế và đồng ý mới trừ DUA của bạn. Lời mời chờ 2 phút.</p><div className="cafe-treat-menu">{CAFE_DRINKS.map(d=><button key={d.id} aria-pressed={drink===d.id} disabled={busy} onClick={()=>{setDrink(d.id);requestId.current=createShopRequestId()}}><CafeDrinkArt drinkId={d.id}/><strong>{d.name}</strong><small>{formatDua(d.price)} DUA</small></button>)}</div><button className="cafe-treat-primary" disabled={busy||!item||coins===null||coins<(item?.price??0)} onClick={()=>void send()}><Coffee size={16}/>{busy?'Đang gửi…':coins!==null&&coins<(item?.price??0)?'Chưa đủ DUA':`Gửi lời mời · ${formatDua(item?.price??0)} DUA`}</button></>:<><p>Lời mời chờ 2 phút. Chỉ thanh toán khi bạn ấy nhận món.</p><div className="cafe-treat-list">{!visibleTreats.length?<p>Chưa có lời mời đang chờ.</p>:visibleTreats.map(t=>{const pending=t.status==='pending'&&t.expiresAt>clock;return <article key={t.id} className={pending?'is-pending':'is-finished'}><CafeDrinkArt drinkId={t.drinkId}/><div><strong>{t.incoming?`${t.peerName} mời bạn`:`Bạn mời ${t.peerName}`}</strong><span>{CAFE_DRINKS.find(d=>d.id===t.drinkId)?.name} · {formatDua(t.price)} DUA</span><small>{pending?`Còn ${Math.max(0,Math.ceil((t.expiresAt-clock)/1000))} giây`:t.status==='accepted'?'Đã nhận món':t.status==='declined'?'Đã từ chối':t.status==='cancelled'?'Đã hủy':'Hết 2 phút chờ · Chưa trừ DUA'}</small>{pending&&<div className="cafe-treat-actions">{t.incoming&&<button disabled={busy} onClick={()=>{setError('');setOpen(false);setReceiving(t)}}>Chọn ghế & nhận món</button>}<button disabled={busy} onClick={()=>void closeOffer(t)}>{t.incoming?'Để lần sau':'Hủy lời mời'}</button></div>}</div></article>})}</div>{treats.some(t=>t.status!=='pending'||t.expiresAt<=clock)&&<button className="cafe-treat-history" aria-expanded={showHistory} onClick={()=>setShowHistory(v=>!v)}>{showHistory?'Ẩn lịch sử':'Xem lời mời trước đây'}</button>}</>}
 </dialog>
 <CafeDrinkMenu open={!!receiving} treat={receiveInfo} onClose={()=>{if(!busy){setReceiving(null);setOpen(true);void load()}}} onOrder={(d,t,s)=>void receive(d,t,s)} players={players} selfId={selfId} currentDrink={me?.drinkId} busy={busy} error={error} preferredSeat={preferred} coins={coins} pendingOrder={null}/>
 </>,document.body)}
 </>
}
