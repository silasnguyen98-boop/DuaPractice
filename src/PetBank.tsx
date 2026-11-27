import {ensureStarterPet} from './starterPetGift'
import {reportGardenSpend} from './duaSpending'
import {useCallback,useEffect,useRef,useState} from 'react'
import {ArrowDownLeft,ArrowUpRight,Check,ChevronDown,Clock3,Coins,PiggyBank,Sparkles,Wallet,X} from 'lucide-react'
import {useAuth} from './authState'
import {duaAmount,duaMinor} from './duaCurrency.mjs'
import {createShopRequestId} from './shopRequestId'
import CompanionArt from './CompanionArt'
import {blindBoxRank} from './blindBoxRank'
import catalog from './blindBoxCatalog.json'
import type {CSSProperties} from 'react'
import './PetBank.css'
type Action='deposit'|'withdraw'|'claim'
type BankAction=Action|'claimAll'
type Pet={secret:boolean;ratePerHour:number;upgradeCapacity:number;level:number;capacity:number;cardIds:string[];id:string;species:string;name:string;serial:number|null;legacy:boolean;createdAt:number}
type Account={capacity:number;remainingCapacity:number;cardId:string;principal:number;interest:number;nextInterestAt:number|null}
type Operation={id:string;cardId:string;action:BankAction;amount:number;createdAt?:number;alreadyProcessed?:boolean}
type Bank={pets:Pet[];accounts:Account[];coins:number;activeCardId:string|null;serverNow:number;totals:{principal:number;interest:number};operations:Operation[];garden?:unknown;operation?:Operation}
type Pending={cardId:string;action:BankAction;amount:number;requestId:string;attempted:boolean}
const amountFormat=new Intl.NumberFormat('vi-VN',{maximumFractionDigits:1}),estimateFormat=new Intl.NumberFormat('vi-VN',{maximumFractionDigits:5})
const money=(n:number)=>amountFormat.format(duaAmount(n))
function parseAmount(value:string){const text=value.trim().replace(/\s/g,'');return duaMinor(/^\d{1,3}(?:\.\d{3})+(?:,\d)?$/.test(text)?text.replaceAll('.',''):text)}
const storageKey=(id:string)=>`dua-pet-bank-pending:${id}`
function storePending(userId:string,p:Pending|null){try{if(p)sessionStorage.setItem(storageKey(userId),JSON.stringify(p));else sessionStorage.removeItem(storageKey(userId))}catch{/* Retry safety remains in memory if storage is unavailable. */}}
function restorePending(id:string):Pending|null{try{const p=JSON.parse(sessionStorage.getItem(storageKey(id))??'null');return p&&['deposit','withdraw','claim','claimAll'].includes(p.action)&&typeof p.cardId==='string'&&/^[a-z0-9_-]{16,80}$/i.test(p.requestId)&&Number.isSafeInteger(p.amount)&&p.amount>=0?p:null}catch{return null}}
async function api(path:string,body?:unknown){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000)
 try{const response=await fetch(path,{method:body?'POST':'GET',cache:'no-store',signal:controller.signal,...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})}),data=await response.json().catch(()=>{throw Error('Chưa đọc được phản hồi. Bạn thử lại cùng giao dịch nhé.')});if(!response.ok)throw Object.assign(Error(data.error??'Chưa thực hiện được. Bạn thử lại nhé.'),{status:response.status});return data}
 catch(error){if(controller.signal.aborted||error instanceof TypeError)throw Error('Kết nối hơi chậm. Thử lại sẽ tiếp tục cùng giao dịch, không tính thêm lần nữa.');throw error}finally{clearTimeout(timer)}
}
function countdown(at:number,now:number){const s=Math.max(0,Math.ceil((at-now)/1000));return `${String(Math.floor(s/3600)).padStart(2,'0')}:${String(Math.floor(s/60)%60).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`}
const percent=new Intl.NumberFormat('vi-VN',{style:'percent',maximumFractionDigits:1})
const actionName={deposit:'Gửi DUA',withdraw:'Rút gốc',claim:'Nhận lãi',claimAll:'Nhận hết DUA (phí 5%)'}
export default function PetBank(){
 const {user,loading:authLoading,requestLogin}=useAuth(),[data,setData]=useState<Bank|null>(null),[loadError,setLoadError]=useState(''),[error,setError]=useState(''),[bulkError,setBulkError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false),[selected,setSelected]=useState<Pet|null>(null),[action,setAction]=useState<Action>('deposit'),[amount,setAmount]=useState(''),[clock,setClock]=useState(Date.now()),[hasPending,setHasPending]=useState(false)
 const bank=useRef<HTMLElement>(null),[bankSeen,setBankSeen]=useState(false)
 useEffect(()=>{
  const element=bank.current
  if(!element)return
  if(typeof IntersectionObserver==='undefined'){setBankSeen(true);return}
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting)){setBankSeen(true);observer.disconnect()}
  })
  observer.observe(element)
  return()=>observer.disconnect()
 },[])
 const dialog=useRef<HTMLDialogElement>(null),pending=useRef<Pending|null>(null),busyRef=useRef(false),owner=useRef(user?.id),serverClock=useRef({at:Date.now(),received:performance.now()}),loadVersion=useRef(0);owner.current=user?.id
 useEffect(()=>{
  if(window.location.hash==='#pet-bank-title')document.getElementById('pet-bank-title')?.scrollIntoView()
 },[])
 const apply=useCallback((value:Bank)=>{setData(value);serverClock.current={at:value.serverNow,received:performance.now()};setClock(value.serverNow);setLoadError('')},[])
 const load=useCallback(async()=>{
  if(!user?.id||busyRef.current)return
  const who=user.id,version=++loadVersion.current
  try{
   let value:Bank=await api('/api/shop/pet-bank')
   if(owner.current!==who||version!==loadVersion.current)return
   const needsGift=bankSeen&&!value.pets.length
   if(needsGift){
    await ensureStarterPet('bank')
    if(owner.current!==who||version!==loadVersion.current)return
    value=await api('/api/shop/pet-bank')
   }
   if(owner.current===who&&version===loadVersion.current){
    apply(value)
    if(needsGift&&value.pets.length)setNotice('Bạn được tặng một bé Dứa để mở hũ DUA.')
   }
  }catch(e){if(owner.current===who&&version===loadVersion.current)setLoadError(e instanceof Error?e.message:'Chưa tải được đàn pet.')}
 },[user?.id,apply,bankSeen])
 useEffect(()=>{
  busyRef.current=false;setBusy(false);setData(null);setSelected(null);setNotice('');setLoadError('');setBulkError('');dialog.current?.close();pending.current=user?restorePending(user.id):null;setHasPending(!!pending.current?.attempted)
  void load();const refresh=()=>{if(!document.hidden)void load()}
  window.addEventListener('datalab-shop-changed',refresh);window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh)
  return()=>{loadVersion.current++;window.removeEventListener('datalab-shop-changed',refresh);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh)}
 },[user?.id,load])
 useEffect(()=>{const timer=setInterval(()=>setClock(serverClock.current.at+performance.now()-serverClock.current.received),1000);return()=>clearInterval(timer)},[])
 useEffect(()=>{
  const next=data?.accounts.reduce<number|null>((min,a)=>a.nextInterestAt?Math.min(min??Infinity,a.nextInterestAt):min,null)
  if(!next)return
  const delay=Math.min(2147483647,Math.max(300,next-(serverClock.current.at+performance.now()-serverClock.current.received)+100))
  const timer=setTimeout(()=>void load(),delay);return()=>clearTimeout(timer)
 },[data,load])
 function open(pet:Pet,next:Action){
  if(busy||!user||!data)return
  const held=pending.current?.attempted?pending.current:null
  if(held?.action==='claimAll')return
  const target=held?data.pets.find(p=>p.cardIds.includes(held.cardId)):pet
  if(!target){setLoadError('Không tìm thấy bé của giao dịch đang chờ. Bạn thử tải lại nhé.');return}
  setSelected(target);setAction(held?.action??next);setAmount(held&&held.action!=='claim'?String(duaAmount(held.amount)):'');setError('')
  if(!held)pending.current=null
  dialog.current?.showModal()
 }
 async function transact(bulk=false){
  if(busyRef.current||(!bulk&&!selected)||!user||!data)return
  const next=bulk?'claimAll':action,hasAmount=next==='deposit'||next==='withdraw'
  let value=0
  try{value=hasAmount?parseAmount(amount):0;if(hasAmount&&value<=0)throw Error('Nhập số DUA lớn hơn 0.')}catch(e){setError(e instanceof Error?e.message:'Số DUA không hợp lệ.');return}
  if(!pending.current?.attempted){pending.current={cardId:bulk?'':selected!.id,action:next,amount:value,requestId:createShopRequestId(),attempted:true}}
  const operation=pending.current,who=user.id
  storePending(who,operation);setHasPending(true);setError('');setBulkError('');setNotice('');setBusy(true);busyRef.current=true;loadVersion.current++
  try{
   const result:Bank=await api('/api/shop/pet-bank',{action:operation.action,cardId:operation.cardId,requestId:operation.requestId,...(hasAmount?{amount:operation.amount}:{})})
   storePending(who,null);if(owner.current!==who)return
   if(operation.action==='deposit'&&selected&&!result.operation?.alreadyProcessed)reportGardenSpend(result.garden,data.coins,`Gửi cho ${selected.name} giữ`,true,result.operation?.amount)
   pending.current=null;setHasPending(false);apply(result);dialog.current?.close()
   const paid=result.operation?.amount??value
   setNotice(operation.action==='claimAll'?`Đã nhận ${money(paid)} DUA về ví sau phí nhận hết.`:operation.action==='deposit'?`${selected?.name} đã nhận giữ ${money(paid)} DUA.`:operation.action==='withdraw'?`Đã đưa ${money(paid)} DUA tiền gốc về ví.`:`Đã nhận ${money(paid)} DUA tiền lãi về ví.`)
   window.dispatchEvent(new Event('datalab-shop-changed'));if(result.garden)window.dispatchEvent(new CustomEvent('datalab-garden-changed',{detail:result.garden}))
  }catch(e){if(owner.current!==who)return;const failure=e as Error&{status?:number};(bulk?setBulkError:setError)(failure.message);if(failure.status&&failure.status<500){pending.current=null;storePending(who,null);setHasPending(false)}}
  finally{if(owner.current===who){busyRef.current=false;setBusy(false)}}
 }
 const currentAccount=data?.accounts.find(a=>a.cardId===selected?.id),remainingCapacity=Math.max(0,(selected?.capacity??0)-(currentAccount?.principal??0)),maximum=action==='deposit'?Math.min(data?.coins??0,remainingCapacity):currentAccount?.principal??0
 let inputValue=0,inputError=''
 if(action!=='claim'&&amount.trim()){try{inputValue=parseAmount(amount);if(!hasPending){if(inputValue<=0)inputError='Nhập số DUA lớn hơn 0.';else if(inputValue>maximum)inputError=action==='deposit'?'Số gửi vượt quá số dư hoặc hạn mức còn lại của bé.':'Số rút vượt quá tiền gốc bé đang giữ.'}}catch(e){inputError=e instanceof Error?e.message:'Số DUA không hợp lệ.'}}
 const bulkPending=hasPending&&pending.current?.action==='claimAll'
 const valid=action==='claim'?!!currentAccount?.interest:inputValue>0&&inputValue<=maximum
 const resume=()=>{
  const held=pending.current
  if(!held)return
  if(held.action==='claimAll'){void transact(true);return}
  const pet=data?.pets.find(p=>p.cardIds.includes(held.cardId))
  if(pet)open(pet,held.action)
 }
 return <section ref={bank} className="pet-bank" aria-labelledby="pet-bank-title">
  <header className="pet-bank-heading"><div><span className="pet-bank-eyebrow">LITTLE FRIENDS · LITTLE SAVINGS</span><h2 id="pet-bank-title" style={{scrollMarginTop:96}}>Đàn pet & hũ DUA</h2><p>Mở trùng để bé lên cấp. Bé Secret giữ nhiều DUA hơn, lãi gấp đôi.</p></div><span className="pet-bank-rate"><Sparkles size={14}/>2,5–6% / giờ</span></header>
  {!user&&!authLoading?<div className="pet-bank-empty"><CompanionArt species="cat"/><p>Đăng nhập để gặp đàn pet và gửi DUA cho bé giữ.</p><button onClick={()=>requestLogin()}>Đăng nhập</button></div>:!data?<div className="pet-bank-loading" role="status">{loadError||'Đang đón các bé về…'}{loadError&&<button onClick={()=>void load()}>Thử lại</button>}</div>:<>
   <div className="pet-bank-summary"><div><Wallet size={19}/><span>Ví DUA<strong>{money(data.coins)} <small>DUA</small></strong></span></div><div><PiggyBank size={20}/><span>Các bé đang giữ<strong>{money(data.totals.principal)} <small>DUA</small></strong></span></div><div><Sparkles size={19}/><span>Lãi có thể nhận<strong>{money(data.totals.interest)} <small>DUA</small></strong></span></div></div>
   {!!data.pets.length&&<div className="pet-bank-collect">
    <button type="button" disabled={busy||hasPending||!data.totals.interest} onClick={()=>void transact(true)}><Coins size={16}/>Nhận hết DUA <small>Phí 5%</small></button>
   </div>}
   {bulkError&&<p className="pet-bank-error" role="alert">{bulkError}</p>}
   <p className="pet-bank-rule"><Clock3 size={14}/><span>Lãi tính trên tiền gốc sau mỗi giờ gửi đủ, theo mức ghi trên từng hũ. Lãi để riêng, không tự nhập gốc. Bạn có thể rút gốc bất cứ lúc nào.</span></p>
   {notice&&<p className="pet-bank-notice" role="status"><Check size={15}/>{notice}</p>}{loadError&&<p className="pet-bank-error" role="alert">{loadError}<button onClick={()=>void load()}>Thử lại</button></p>}
   {hasPending&&<div className="pet-bank-pending" role="status"><span>Có giao dịch chưa nhận được phản hồi. Tiếp tục cùng lượt để kiểm tra kết quả.</span><button onClick={resume} disabled={busy}>Tiếp tục giao dịch</button></div>}
   <div className="pet-bank-roster-heading"><h3>{data.pets.length} bé trong nhà bạn</h3>{!!data.pets.length&&<a href="/tiem-tra-dua">Ghé Tiệm Trà Dứa <ArrowUpRight size={14}/></a>}</div>
   {!data.pets.length?<div className="pet-bank-empty"><PiggyBank size={30}/><p>Chưa có bé nào trong nhà. Khám phá túi mù để đón thêm bạn mới.</p></div>:<div className="pet-bank-grid">{data.pets.map(pet=>{
    const account=data.accounts.find(a=>a.cardId===pet.id)??{principal:0,interest:0,nextInterestAt:null},card=catalog.find(c=>c.id===pet.species),active=data.activeCardId===pet.id
    const rank=card?blindBoxRank(card.series):undefined
    return <article key={pet.id} data-card-rank={rank} className={`pet-bank-pet ${active?'is-active':''}`} data-pet-id={pet.id} style={{'--pet-bank-color':card?.color??'#e8f0d3','--pet-bank-accent':card?.accent??'#6a8054'} as CSSProperties}>
     <div className="pet-bank-portrait"><span className="pet-bank-serial">{pet.species==='sprout'?'HỌC SINH KHỞI ĐẦU':pet.legacy?'BÉ TỪ TRƯỚC':`LV.${pet.level}`}</span>{active&&<span className="pet-bank-active"><Check size={10}/>Đang đi cùng</span>}<CompanionArt species={pet.species}/>{rank&&<span className="bb-card-rank" aria-label={`Hạng ${rank}`}>{rank}</span>}</div>
     <div className="pet-bank-pet-body"><h4>{pet.name}</h4><span className={`pet-bank-pet-rate ${pet.secret?'is-secret':''}`}>{pet.secret?'✦ SECRET · ':''}Lãi {percent.format(pet.ratePerHour)}/giờ</span><p className="pet-bank-capacity">Giữ tối đa <strong>{money(pet.capacity)} DUA</strong>{pet.species!=='sprout'&&pet.upgradeCapacity>0&&<small>Mở trùng → Lv.{pet.level+1} · +{money(pet.upgradeCapacity)} DUA</small>}</p><div className="pet-bank-amounts"><div><span>Đang giữ</span><strong>{money(account.principal)} <small>DUA</small></strong></div><div><span>Lãi chờ nhận</span><strong className={account.interest?'has-interest':''}>{money(account.interest)} <small>DUA</small></strong></div></div>
      <div className="pet-bank-next">{account.nextInterestAt?<><Clock3 size={11}/>Mốc lãi tiếp: <time>{countdown(account.nextInterestAt,clock)}</time></>:<span>Gửi DUA để bắt đầu tích lãi</span>}</div>
      <div className="pet-bank-actions"><button className="pet-bank-deposit" disabled={busy||bulkPending||account.principal>=pet.capacity} onClick={()=>open(pet,'deposit')}><PiggyBank size={14}/>Gửi DUA</button><button disabled={busy||bulkPending||(!account.principal&&!hasPending)} onClick={()=>open(pet,'withdraw')}><ArrowUpRight size={13}/>Rút gốc</button><button disabled={busy||bulkPending||(!account.interest&&!hasPending)} onClick={()=>open(pet,'claim')}><Sparkles size={13}/>Nhận lãi</button></div>
     </div>
    </article>
   })}</div>}
   <a className="pet-bank-discover" href="/shop?tab=pet">Đón thêm bạn mới · Khám phá Dứa & Friends →</a><p className="pet-bank-fine-print">Mỗi lần gửi có mốc giờ riêng; gửi thêm không làm mất thời gian của khoản cũ. Phần chưa đủ giờ không sinh lãi khi rút. Phần DUA lãi nhỏ được giữ lại để cộng dồn.</p>
   {!!data.operations.length&&<details className="pet-bank-history"><summary>Lịch sử gửi, rút và nhận lãi <ChevronDown size={14}/></summary><div>{data.operations.map(item=><div key={item.id}><span className={`pet-bank-history-icon ${item.action}`}><Coins size={14}/></span><span><strong>{actionName[item.action]}{item.action!=='claimAll'&&` · ${data.pets.find(p=>p.cardIds.includes(item.cardId))?.name??'Pet'}`}</strong><small>{new Date(item.createdAt!).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'})}</small></span><b>{item.action==='deposit'?'−':'+'}{money(item.amount)} DUA</b></div>)}</div></details>}
  </>}
  <dialog ref={dialog} className="pet-bank-dialog" aria-labelledby="pet-bank-dialog-title" onCancel={e=>{if(busy)e.preventDefault()}}><button className="pet-bank-close" aria-label="Đóng gửi rút DUA" disabled={busy} onClick={()=>dialog.current?.close()}><X size={18}/></button>{selected&&<>
   <div className="pet-bank-dialog-art"><CompanionArt species={selected.species}/></div><span className="pet-bank-eyebrow">HŨ DUA CỦA {selected.name.toLocaleUpperCase('vi-VN')}</span><h2 id="pet-bank-dialog-title">{action==='deposit'?'Nhờ bé giữ DUA':action==='withdraw'?'Đưa tiền gốc về ví':'Nhận lãi bé đã giữ giúp'}</h2>
   <form onSubmit={e=>{e.preventDefault();void transact()}}>
    {action==='claim'?<div className="pet-bank-claim-amount"><Sparkles size={19}/><strong>{money(currentAccount?.interest??0)} <small>DUA</small></strong></div>:<><p className="pet-bank-available">{action==='deposit'?'Có thể gửi thêm':'Tiền gốc bé đang giữ'}<strong>{money(maximum)} DUA</strong></p><label htmlFor="pet-bank-amount">Số DUA muốn {action==='deposit'?'gửi':'rút'}</label><div className="pet-bank-input"><input id="pet-bank-amount" inputMode="decimal" autoComplete="off" placeholder="Nhập số DUA" value={amount} disabled={busy||hasPending} onChange={e=>{setAmount(e.target.value);setError('')}}/><span>DUA</span></div><div className="pet-bank-quick">{[.25,.5,1].map(r=><button type="button" key={r} disabled={busy||hasPending||maximum<1} onClick={()=>setAmount(String(duaAmount(Math.floor(maximum*r))))}>{r===1?'Tất cả':`${r*100}%`}</button>)}</div></>}
    {inputError&&<p className="pet-bank-error" role="alert">{inputError}</p>}
    <p className="pet-bank-dialog-rule">{action==='deposit'?<>Lãi <strong>{percent.format(selected.ratePerHour)}/giờ trên tiền gốc</strong>.{inputValue>0&&<> Khoản này sinh <strong>{estimateFormat.format(duaAmount(inputValue)*selected.ratePerHour)} DUA</strong> cho mỗi giờ gửi đủ.</> } Lãi để riêng, không tự nhập gốc.</>:action==='withdraw'?'Rút từ khoản gửi cũ trước, tiền gốc được trả về ví ngay. Lãi đã đủ giờ vẫn giữ riêng để bạn nhận. Phần thời gian chưa đủ một giờ không sinh lãi cho số gốc rút ra.':'Lãi được chuyển về ví DUA của bạn. Tiền gốc đang gửi vẫn tiếp tục sinh lãi.'}</p>
    {error&&<p className="pet-bank-error" role="alert">{error}</p>}
    <button className="pet-bank-confirm" disabled={busy||(!hasPending&&!valid)}>{busy?'Đang thực hiện…':hasPending?'Thử lại cùng giao dịch':action==='deposit'?'Xác nhận gửi DUA':action==='withdraw'?'Xác nhận rút gốc':'Xác nhận nhận lãi'}<ArrowDownLeft size={16}/></button>
   </form>
  </>}</dialog>
 </section>
}
