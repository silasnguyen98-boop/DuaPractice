import {reportGardenSpend} from './duaSpending'
import {useEffect,useRef,useState} from 'react'
import {ArrowUpRight,Coins,Sparkles,X} from 'lucide-react'
import {useAuth} from './authState'
import {createShopRequestId} from './shopRequestId'
import {formatDua} from './duaCurrency.mjs'
import './UniverseMessages.css'
export type UniverseDraw={id:string;cardId:string;title:string;body:string;prompt:string;theme:string;price:number;createdAt:number}
type MessageStatus={total:number;collected:number;remaining:number;completed:boolean;drawnToday:boolean;drawsToday:number;dailyLimit:number;remainingToday:number;canDraw:boolean;nextDrawAt:number|null;serverNow:number}
type ShopData={alreadyPurchased?:boolean;universeMessageStatus?:MessageStatus;coins:number|null;products:{id:string;name:string;price:number|null;enabled:boolean}[];universeMessages:UniverseDraw[];garden?:unknown;messageDraw?:UniverseDraw}
type Pending={requestId:string;price:number;attempted:boolean}
const pendingKey=(id:string)=>`dua-universe-pending:${id}`
function savePending(id:string,value:Pending|null){try{if(value)sessionStorage.setItem(pendingKey(id),JSON.stringify(value));else sessionStorage.removeItem(pendingKey(id))}catch{/* The in-memory request ID still protects retries when storage is unavailable. */}}
function readPending(id:string):Pending|null{try{const p=JSON.parse(sessionStorage.getItem(pendingKey(id))??'null');return p&&/^[a-z0-9_-]{16,80}$/i.test(p.requestId)&&Number.isSafeInteger(p.price)&&p.price>0?p:null}catch{return null}}
async function requestShop(body?:unknown){
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),10000)
 try{const r=await fetch(body?'/api/shop/buy':'/api/shop',{method:body?'POST':'GET',cache:'no-store',signal:abort.signal,...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})}),data=await r.json();if(!r.ok)throw Object.assign(Error(data.error??'Chưa rút được lá. Bạn thử lại nhé.'),{status:r.status});return data as ShopData}
 catch(error){if(abort.signal.aborted||error instanceof TypeError)throw Error('Kết nối hơi chậm. Thử lại sẽ tiếp tục cùng lượt rút của bạn.');throw error}finally{clearTimeout(timer)}
}
export function UniverseCardArt(){return <svg className="cosmic-card-art" viewBox="0 0 180 260" role="img" aria-label="Lá bài Thông điệp vũ trụ màu tím đêm, trăng và sao vàng">
 <rect x="2" y="2" width="176" height="256" rx="15" fill="#343064" stroke="#d6b977" strokeWidth="2"/><rect x="11" y="11" width="158" height="238" rx="10" fill="none" stroke="#a58d65" strokeWidth=".8"/>
 <path d="M21 40V24h16m106 0h16v16M21 220v16h16m106 0h16v-16" fill="none" stroke="#e0bf79" strokeWidth="1.5"/>
 <g className="cosmic-art-stars" fill="#d8b876">{[[30,55],[145,73],[35,173],[143,187],[65,59],[121,203],[29,124],[151,132]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i%3?1.3:2}/>)}</g>
 <circle cx="90" cy="128" r="48" fill="#494071" stroke="#bba575" strokeWidth=".8"/><circle cx="90" cy="128" r="40" fill="none" stroke="#9c8a74" strokeDasharray="2 5"/>
 <path d="M98 91a38 38 0 1 0 0 74c-29-7-30-63 0-74Z" fill="#f1d08d"/>
 <path d="m112 105 4 13 13 4-13 4-4 13-4-13-13-4 13-4Z" fill="#fff0bb"/><path d="m124 146 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#d5a9da"/>
 <path d="m45 83 21-8 8 14m48 81-9 14-20-1" fill="none" stroke="#c7afd6" strokeWidth=".8"/><g fill="#e9d2eb"><circle cx="45" cy="83" r="2"/><circle cx="66" cy="75" r="2"/><circle cx="74" cy="89" r="2"/><circle cx="122" cy="170" r="2"/><circle cx="113" cy="184" r="2"/><circle cx="93" cy="183" r="2"/></g>
 <text x="90" y="41" textAnchor="middle" fontFamily="sans-serif" fontSize="7" letterSpacing="2" fill="#e6ca98">MỘT LỜI NHẮN NHỎ</text><text x="90" y="216" textAnchor="middle" fontFamily="sans-serif" fontSize="8" letterSpacing="1.2" fill="#f3dca9">THÔNG ĐIỆP VŨ TRỤ</text><text x="90" y="231" textAnchor="middle" fontSize="6" letterSpacing="2" fill="#baacd0">DỨA · LITTLE UNIVERSE</text>
 </svg>}
export default function UniverseMessages(){
 const {user,requestLogin}=useAuth(),[data,setData]=useState<ShopData|null>(null),[loadError,setLoadError]=useState(''),[retry,setRetry]=useState(0),[busy,setBusy]=useState(false),[error,setError]=useState(''),[draw,setDraw]=useState<UniverseDraw|null>(null),[revealed,setRevealed]=useState(false),[phase,setPhase]=useState<'confirm'|'result'>('confirm'),[expanded,setExpanded]=useState(false)
 const dialog=useRef<HTMLDialogElement>(null),pending=useRef<Pending|null>(null),currentUser=useRef(user?.id);currentUser.current=user?.id
 useEffect(()=>{
  let alive=true;setData(null);setLoadError('');setDraw(null);dialog.current?.close();pending.current=user?readPending(user.id):null
  const update=()=>{void requestShop().then(value=>{if(alive){setData(value);setLoadError('')}}).catch(e=>{if(alive)setLoadError(e.message)})}
  update();window.addEventListener('datalab-shop-changed',update);window.addEventListener('focus',update)
  return()=>{alive=false;window.removeEventListener('datalab-shop-changed',update);window.removeEventListener('focus',update)}
 },[user?.id,retry])
 const product=data?.products.find(p=>p.id==='universe-message'),price=pending.current?.price??product?.price??0,history=data?.universeMessages??[],insufficient=!!user&&(data?.coins??0)<price
 const availability=data?.universeMessageStatus,unavailable=!!availability&&!availability.canDraw
 useEffect(()=>{
  if(!availability?.nextDrawAt)return
  const timer=setTimeout(()=>{void requestShop().then(setData).catch(()=>{})},Math.max(250,availability.nextDrawAt-availability.serverNow+250))
  return()=>clearTimeout(timer)
 },[availability?.nextDrawAt,availability?.serverNow])
 function begin(){
  if(!user){requestLogin();return}if(!product?.price||unavailable&&!pending.current?.attempted)return
  if(!pending.current){pending.current={requestId:createShopRequestId(),price:product.price,attempted:false};savePending(user.id,pending.current)}
  setDraw(null);setRevealed(false);setPhase('confirm');setError('');dialog.current?.showModal()
 }
 async function buy(){
  if(busy||!user||!product)return
  const owner=user.id
  if(!pending.current){pending.current={requestId:createShopRequestId(),price:product.price??0,attempted:false}}
  pending.current.attempted=true;savePending(owner,pending.current);setBusy(true);setError('')
  try{
   const value=await requestShop({productId:'universe-message',expectedPrice:pending.current.price,requestId:pending.current.requestId})
   savePending(owner,null);if(currentUser.current!==owner)return
   if(!value.alreadyPurchased)reportGardenSpend(value.garden,data?.coins,'Thông điệp vũ trụ',false,value.messageDraw?.price);pending.current=null;setData(value);setDraw(value.messageDraw!);setRevealed(false);setPhase('result')
   window.dispatchEvent(new Event('datalab-shop-changed'));if(value.garden)window.dispatchEvent(new CustomEvent('datalab-garden-changed',{detail:value.garden}))
  }catch(e){if(currentUser.current!==owner)return;const failure=e as Error&{status?:number};setError(failure.message);if(failure.status&&failure.status<500){pending.current=null;savePending(owner,null);void requestShop().then(setData).catch(()=>{})}}
  finally{setBusy(false)}
 }
 function openSaved(item:UniverseDraw){setDraw(item);setRevealed(true);setPhase('result');setError('');dialog.current?.showModal()}
 return <section className="cosmic-world" aria-labelledby="cosmic-title">
  <div className="cosmic-hero"><div className="cosmic-copy"><span className="cosmic-eyebrow">DỨA · THE LITTLE UNIVERSE</span><h1 id="cosmic-title">Một lá bài nhỏ.<br/><em>Một lời nhắn cho bạn.</em></h1><p>Rút một lá, chậm lại một nhịp. Biết đâu có một câu bạn đang muốn nghe hôm nay.</p><div className="cosmic-facts"><span>366 thông điệp</span><i>✦</i><span>Lưu lại để đọc bất cứ lúc nào</span></div><button className="cosmic-primary" onClick={begin} disabled={busy||(!pending.current?.attempted&&(!product?.enabled||insufficient||unavailable))}><Sparkles size={17}/>{pending.current?.attempted?'Tiếp tục lượt rút':!product?'Đang mở bộ bài…':!product.enabled?'Bộ bài tạm nghỉ':availability?.completed?'Đã nhận đủ 366 thông điệp':availability&&!availability.canDraw?'Hẹn bạn ngày mai':insufficient?'Chưa đủ DUA':`Rút một lá · ${formatDua(price)} DUA`}<ArrowUpRight size={16}/></button><small className="cosmic-note">Không trùng lá đã nhận · Tối đa 3 lá/ngày · Lượt mới lúc 00:00 giờ Việt Nam{user&&availability?` · Còn ${availability.remainingToday} lượt hôm nay`:''}</small></div><div className="cosmic-deck" aria-hidden="true"><span className="cosmic-orbit"/><div className="cosmic-deck-card cosmic-deck-left"><UniverseCardArt/></div><div className="cosmic-deck-card cosmic-deck-right"><UniverseCardArt/></div><div className="cosmic-deck-card cosmic-deck-front"><UniverseCardArt/></div><span className="cosmic-deck-spark">✧</span></div></div>
  {loadError&&<p className="cosmic-error" role="alert">{loadError}<button onClick={()=>setRetry(v=>v+1)}>Thử lại</button></p>}
  <section className="cosmic-history" aria-label="Lá bài đã rút"><header><div><span className="cosmic-eyebrow">YOUR LITTLE CONSTELLATION</span><h2>Những lá đã ghé thăm</h2><p>{user?'Mở lại một lời nhắn đã nhận, không mất thêm DUA.':'Đăng nhập để rút bài và giữ lại những lời nhắn của bạn.'}</p></div><span className="cosmic-count">{availability?.collected??history.length}/366 lá</span></header>{!history.length?<div className="cosmic-empty"><Sparkles size={24}/><p>Lá bài đầu tiên của bạn sẽ nằm ở đây.</p></div>:<><div className="cosmic-history-grid">{history.slice(0,expanded?history.length:8).map(item=><button className="cosmic-history-card" data-theme={item.theme} key={item.id} onClick={()=>openSaved(item)}><span className="cosmic-history-star">{item.theme==='moon'?'☾':item.theme==='sun'?'☼':'✧'}</span><strong>{item.title}</strong><small>{new Date(item.createdAt).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})}</small><span className="cosmic-history-open">Đọc lại <ArrowUpRight size={12}/></span></button>)}</div>{history.length>8&&<button className="cosmic-text-button" onClick={()=>setExpanded(!expanded)}>{expanded?'Thu gọn':'Xem thêm lá đã rút'}</button>}<small className="cosmic-note">Lưu toàn bộ lá đã nhận để bạn đọc lại bất cứ lúc nào.</small></>}</section>
  <dialog ref={dialog} className="cosmic-dialog" aria-labelledby="cosmic-dialog-title" onCancel={e=>{e.stopPropagation();if(busy)e.preventDefault()}}><button className="cosmic-close" aria-label="Đóng lá bài" disabled={busy} onClick={()=>dialog.current?.close()}><X size={19}/></button>
   <span className="cosmic-eyebrow">MỘT KHOẢNG NHỎ CHO RIÊNG BẠN</span><h2 id="cosmic-dialog-title">{phase==='confirm'?'Đón một lời nhắn nhé?':revealed?'Một lời nhắn vừa ghé thăm':'Lá bài của bạn đã đến'}</h2>
   {phase==='confirm'?<><div className="cosmic-confirm-card"><UniverseCardArt/></div><p>Một lá mới trong bộ 366 thông điệp, không trùng lá bạn đã nhận.<br/>Mỗi ngày rút tối đa 3 lá theo giờ Việt Nam, mỗi lần một lá. Lá được lưu để đọc lại.</p><div className="cosmic-confirm-price"><Coins size={18}/><strong>{formatDua(price)} DUA</strong><span>/ lượt</span></div><p className="cosmic-balance">{pending.current?.attempted?'Nếu lượt này đã hoàn tất, thử lại sẽ nhận đúng lá cũ và không trừ thêm DUA.':`Số dư sau khi rút: ${formatDua((data?.coins??0)-price)} DUA`}</p><button className="cosmic-primary" onClick={()=>void buy()} disabled={busy||(!pending.current?.attempted&&(!product?.enabled||insufficient||unavailable))}>{busy?'Đang chọn một lá cho bạn…':pending.current?.attempted?'Thử lại cùng lượt rút':'Xác nhận rút lá'}</button></>:draw&&<><div className={`cosmic-flip ${revealed?'is-revealed':''}`} data-theme={draw.theme}><div className="cosmic-flip-inner"><button className="cosmic-card-back" aria-label="Lật lá bài" tabIndex={revealed?-1:0} aria-hidden={revealed} onClick={()=>setRevealed(true)}><UniverseCardArt/><span>Chạm để lật lá bài ✦</span></button><article className="cosmic-card-front" aria-label={draw.title} aria-hidden={!revealed}><span className="cosmic-front-star">{draw.theme==='moon'?'☾':draw.theme==='sun'?'☼':'✧'}</span><span className="cosmic-eyebrow">THÔNG ĐIỆP VŨ TRỤ</span><h3>{draw.title}</h3><p>{draw.body}</p><div className="cosmic-prompt"><span>MỘT ĐIỀU NHỎ BẠN CÓ THỂ THỬ</span><p>{draw.prompt}</p></div><small>DỨA · LITTLE UNIVERSE</small></article></div></div>{revealed&&<div className="cosmic-result-actions"><span>✦ Đã lưu trong những lá của bạn</span><button className="cosmic-primary" onClick={()=>dialog.current?.close()}>Giữ lời nhắn này</button>{availability?.canDraw&&<button className="cosmic-text-button" onClick={begin}>Rút lá tiếp theo · {formatDua(product?.price??0)} DUA · Còn {availability.remainingToday} lượt</button>}<small className="cosmic-note">{availability?.completed?'Bạn đã nhận đủ 366 thông điệp. Cảm ơn bạn đã đi cùng bộ bài!':availability?.canDraw?`Bạn còn ${availability.remainingToday} lượt hôm nay. Mỗi lá là một thông điệp mới.`:'Hẹn bạn rút lá mới sau 00:00 ngày mai theo giờ Việt Nam.'}</small></div>}</>}
   {error&&<p className="cosmic-error" role="alert">{error}</p>}
  </dialog>
 </section>
}
