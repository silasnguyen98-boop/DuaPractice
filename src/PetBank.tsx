import {ensureStarterPet} from './starterPetGift'
import {reportGardenSpend} from './duaSpending'
import {useCallback,useEffect,useRef,useState} from 'react'
import {ArrowDownLeft,ArrowUpRight,Check,ChevronDown,Clock3,Coins,PiggyBank,Search,Sparkles,Wallet,X} from 'lucide-react'
import {useAuth} from './authState'
import {duaAmount,duaMinor} from './duaCurrency.mjs'
import {createShopRequestId} from './shopRequestId'
import CompanionArt from './CompanionArt'
import {blindBoxRank} from './blindBoxRank'
import catalog from './blindBoxCatalog.json'
import type {CSSProperties} from 'react'
import './PetBank.css'
type Action='deposit'|'withdraw'|'claim'
type BankAction=Action|'claimAll'|'depositAll'
type BulkAction=Extract<BankAction,'claimAll'|'depositAll'>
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
function restorePending(id:string):Pending|null{try{const p=JSON.parse(sessionStorage.getItem(storageKey(id))??'null');return p&&['deposit','withdraw','claim','claimAll','depositAll'].includes(p.action)&&typeof p.cardId==='string'&&/^[a-z0-9_-]{16,80}$/i.test(p.requestId)&&Number.isSafeInteger(p.amount)&&p.amount>=0?p:null}catch{return null}}
async function api(path:string,body?:unknown){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000)
 try{const response=await fetch(path,{method:body?'POST':'GET',cache:'no-store',signal:controller.signal,...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})}),data=await response.json().catch(()=>{throw Error('Chưa đọc được phản hồi. Bạn thử lại cùng giao dịch nhé.')});if(!response.ok)throw Object.assign(Error(data.error??'Chưa thực hiện được. Bạn thử lại nhé.'),{status:response.status});return data}
 catch(error){if(controller.signal.aborted||error instanceof TypeError)throw Error('Kết nối hơi chậm. Thử lại sẽ tiếp tục cùng giao dịch, không tính thêm lần nữa.');throw error}finally{clearTimeout(timer)}
}
function countdown(at:number,now:number){const s=Math.max(0,Math.ceil((at-now)/1000));return `${String(Math.floor(s/3600)).padStart(2,'0')}:${String(Math.floor(s/60)%60).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`}
const percent=new Intl.NumberFormat('vi-VN',{style:'percent',maximumFractionDigits:1})
const actionName={deposit:'Gửi DUA',withdraw:'Rút gốc',claim:'Nhận lãi',claimAll:'Nhận hết DUA (phí 5%)',depositAll:'Gửi tất cả'}
const pageSize=12
const petFilters=[
 {id:'all',label:'Tất cả'},
 {id:'funded',label:'Đang giữ DUA'},
 {id:'empty',label:'Không có gốc'},
 {id:'interest',label:'Có lãi'},
 {id:'secret',label:'Secret'},
] as const
type PetFilter=typeof petFilters[number]['id']
const foldPetName=(value:string)=>value.toLocaleLowerCase('vi-VN').normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/đ/g,'d')
export default function PetBank(){
 const {user,loading:authLoading,requestLogin}=useAuth(),[data,setData]=useState<Bank|null>(null),[loadError,setLoadError]=useState(''),[error,setError]=useState(''),[bulkError,setBulkError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false),[selected,setSelected]=useState<Pet|null>(null),[action,setAction]=useState<Action>('deposit'),[amount,setAmount]=useState(''),[clock,setClock]=useState(Date.now),[hasPending,setHasPending]=useState(false)
 const userId=user?.id
 const [page,setPage]=useState(0),[detail,setDetail]=useState(false),[depositAllOpen,setDepositAllOpen]=useState(false),[depositQuote,setDepositQuote]=useState(0)
 const [petQuery,setPetQuery]=useState(''),[petFilter,setPetFilter]=useState<PetFilter>('all')
 const bank=useRef<HTMLElement>(null),[bankSeen,setBankSeen]=useState(false),bankSeenRef=useRef(false),giftChecked=useRef<string|null>(null)
 useEffect(()=>{
  const element=bank.current
  if(!element)return
  if(typeof IntersectionObserver==='undefined'){bankSeenRef.current=true;setBankSeen(true);return}
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting)){bankSeenRef.current=true;setBankSeen(true);observer.disconnect()}
  })
  observer.observe(element)
  return()=>observer.disconnect()
 },[])
 const dialog=useRef<HTMLDialogElement>(null),pending=useRef<Pending|null>(null),busyRef=useRef(false),owner=useRef(userId),serverClock=useRef({at:0,received:0}),loadVersion=useRef(0)
 useEffect(()=>{
  if(window.location.hash==='#pet-bank-title')document.getElementById('pet-bank-title')?.scrollIntoView()
 },[])
 const apply=useCallback((value:Bank)=>{setData(value);serverClock.current={at:value.serverNow,received:performance.now()};setClock(value.serverNow);setLoadError('')},[])
 const load=useCallback(async()=>{
  if(!userId||busyRef.current)return
  const who=userId,version=++loadVersion.current
  try{
   let value:Bank=await api('/api/shop/pet-bank')
   if(owner.current!==who||version!==loadVersion.current)return
   const needsGift=bankSeenRef.current&&!value.pets.length&&giftChecked.current!==who
   if(needsGift){
    giftChecked.current=who
    try{await ensureStarterPet('bank')}catch(e){if(giftChecked.current===who)giftChecked.current=null;throw e}
    if(owner.current!==who||version!==loadVersion.current)return
    value=await api('/api/shop/pet-bank')
   }
   if(owner.current===who&&version===loadVersion.current){
    apply(value)
    if(needsGift&&value.pets.length)setNotice('Bạn được tặng một bé Dứa để mở hũ DUA.')
   }
  }catch(e){if(owner.current===who&&version===loadVersion.current)setLoadError(e instanceof Error?e.message:'Chưa tải được đàn pet.')}
 },[userId,apply])
 useEffect(()=>{
  owner.current=userId;busyRef.current=false;setBusy(false);setData(null);setPage(0);setSelected(null);setDepositAllOpen(false);setNotice('');setLoadError('');setBulkError('');dialog.current?.close();pending.current=userId?restorePending(userId):null;setHasPending(!!pending.current?.attempted)
  setPetQuery('');setPetFilter('all')
  void load();const refresh=()=>{if(!document.hidden)void load()}
  window.addEventListener('datalab-shop-changed',refresh);window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh)
  return()=>{owner.current=undefined;window.removeEventListener('datalab-shop-changed',refresh);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh)}
 },[userId,load])
 useEffect(()=>{if(bankSeen&&user?.id&&data&&!data.pets.length&&giftChecked.current!==user.id)void load()},[bankSeen,data,user?.id,load])
 useEffect(()=>{
  if(!detail||!selected)return
  const tick=()=>setClock(serverClock.current.at+performance.now()-serverClock.current.received)
  tick();const timer=setInterval(tick,1000);return()=>clearInterval(timer)
 },[detail,selected])
 useEffect(()=>{
  const next=data?.accounts.reduce<number|null>((min,a)=>a.nextInterestAt?Math.min(min??Infinity,a.nextInterestAt):min,null)
  if(!next)return
  const delay=Math.min(2147483647,Math.max(300,next-(serverClock.current.at+performance.now()-serverClock.current.received)+100))
  const timer=setTimeout(()=>void load(),delay);return()=>clearTimeout(timer)
 },[data,load])
 function open(pet:Pet,next:Action|'detail'){
  if(busy||!user||!data)return
  const held=pending.current?.attempted?pending.current:null
  if(held?.action==='claimAll'||held?.action==='depositAll')return
  const target=held?data.pets.find(p=>p.cardIds.includes(held.cardId)):pet
  if(!target){setLoadError('Không tìm thấy bé của giao dịch đang chờ. Bạn thử tải lại nhé.');return}
  setSelected(target);setDetail(!held&&next==='detail');setDepositAllOpen(false);setAction(held?.action??(next==='detail'?'deposit':next));setAmount(held&&held.action!=='claim'?String(duaAmount(held.amount)):'');setError('')
  if(!held)pending.current=null
  if(!dialog.current?.open)dialog.current?.showModal()
 }
 async function transact(bulk?:BulkAction){
  if(busyRef.current||(!bulk&&!selected)||!user||!data)return
  const next=bulk??action,hasAmount=next==='deposit'||next==='withdraw'||next==='depositAll'
  let value=pending.current?.amount??0
  try{if(!pending.current?.attempted)value=next==='depositAll'?depositQuote:hasAmount?parseAmount(amount):0;if(hasAmount&&value<=0)throw Error('Nhập số DUA lớn hơn 0.')}catch(e){setError(e instanceof Error?e.message:'Số DUA không hợp lệ.');return}
  if(!pending.current?.attempted){pending.current={cardId:bulk?'':selected!.id,action:next,amount:value,requestId:createShopRequestId(),attempted:true}}
  const operation=pending.current,who=user.id
  storePending(who,operation);setHasPending(true);setError('');setBulkError('');setNotice('');setBusy(true);busyRef.current=true;loadVersion.current++
  try{
   const result:Bank=await api('/api/shop/pet-bank',{action:operation.action,cardId:operation.cardId,requestId:operation.requestId,...(hasAmount?{amount:operation.amount}:{})})
   storePending(who,null);if(owner.current!==who)return
   if((operation.action==='deposit'||operation.action==='depositAll')&&!result.operation?.alreadyProcessed)reportGardenSpend(result.garden,data.coins,operation.action==='depositAll'?'Gửi DUA cho các bé':`Gửi cho ${selected?.name} giữ`,true,result.operation?.amount)
   pending.current=null;setHasPending(false);apply(result);dialog.current?.close()
   const paid=result.operation?.amount??value
   setNotice(operation.action==='depositAll'?`Đã gửi ${money(paid)} DUA cho các bé.`:operation.action==='claimAll'?`Đã nhận ${money(paid)} DUA về ví sau phí nhận hết.`:operation.action==='deposit'?`${selected?.name} đã nhận giữ ${money(paid)} DUA.`:operation.action==='withdraw'?`Đã đưa ${money(paid)} DUA tiền gốc về ví.`:`Đã nhận ${money(paid)} DUA tiền lãi về ví.`)
   window.dispatchEvent(new Event('datalab-shop-changed'));if(result.garden)window.dispatchEvent(new CustomEvent('datalab-garden-changed',{detail:result.garden}))
  }catch(e){if(owner.current!==who)return;const failure=e as Error&{status?:number};(bulk==='claimAll'?setBulkError:setError)(failure.message);if(failure.status&&failure.status<500){pending.current=null;storePending(who,null);setHasPending(false);if(bulk==='depositAll'){busyRef.current=false;void load()}}}
  finally{if(owner.current===who){busyRef.current=false;setBusy(false)}}
 }
 const currentAccount=data?.accounts.find(a=>a.cardId===selected?.id),remainingCapacity=Math.max(0,(selected?.capacity??0)-(currentAccount?.principal??0)),maximum=action==='deposit'?Math.min(data?.coins??0,remainingCapacity):currentAccount?.principal??0
 let inputValue=0,inputError=''
 if(action!=='claim'&&amount.trim()){try{inputValue=parseAmount(amount);if(!hasPending){if(inputValue<=0)inputError='Nhập số DUA lớn hơn 0.';else if(inputValue>maximum)inputError=action==='deposit'?'Số gửi vượt quá số dư hoặc hạn mức còn lại của bé.':'Số rút vượt quá tiền gốc bé đang giữ.'}}catch(e){inputError=e instanceof Error?e.message:'Số DUA không hợp lệ.'}}
 const valid=action==='claim'?!!currentAccount?.interest:inputValue>0&&inputValue<=maximum
 const depositAvailable=data?.accounts.reduce((total,account)=>Math.min(data.coins,total+account.remainingCapacity),0)??0
 const accountByPet=new Map(data?.accounts.map(account=>[account.cardId,account]))
 const nameQuery=foldPetName(petQuery.trim()),filtersActive=!!nameQuery||petFilter!=='all'
 const filteredPets=(data?.pets??[]).filter(pet=>{
  if(nameQuery&&!foldPetName(pet.name).includes(nameQuery))return false
  const account=accountByPet.get(pet.id)
  switch(petFilter){
   case 'funded': return (account?.principal??0)>0
   case 'empty': return (account?.principal??0)===0
   case 'interest': return (account?.interest??0)>0
   case 'secret': return pet.secret
   default: return true
  }
 })
 const totalPages=Math.ceil(filteredPets.length/pageSize),visiblePage=Math.min(page,Math.max(0,totalPages-1))
 function clearFilters(){setPetQuery('');setPetFilter('all');setPage(0)}
 function openDepositAll(quote=depositAvailable){
  setDepositQuote(quote);setDepositAllOpen(true);setSelected(null);setDetail(false);setError('')
  if(!dialog.current?.open)dialog.current?.showModal()
 }
 const resume=()=>{
  const held=pending.current
  if(!held)return
  if(held.action==='claimAll'){void transact('claimAll');return}
  if(held.action==='depositAll'){openDepositAll(held.amount);return}
  const pet=data?.pets.find(p=>p.cardIds.includes(held.cardId))
  if(pet)open(pet,held.action)
 }
 return <section ref={bank} className="pet-bank" aria-labelledby="pet-bank-title">
  <header className="pet-bank-heading"><div><span className="pet-bank-eyebrow">LITTLE FRIENDS · LITTLE SAVINGS</span><h2 id="pet-bank-title" style={{scrollMarginTop:96}}>Đàn pet & hũ DUA</h2><p>Mở trùng để bé lên cấp. Bé Secret giữ nhiều DUA hơn, lãi gấp đôi.</p></div><span className="pet-bank-rate"><Sparkles size={14}/>2,5–6% / giờ</span></header>
  {!user&&!authLoading?<div className="pet-bank-empty"><CompanionArt species="cat"/><p>Đăng nhập để gặp đàn pet và gửi DUA cho bé giữ.</p><button onClick={()=>requestLogin()}>Đăng nhập</button></div>:!data?<div className="pet-bank-loading" role="status">{loadError||'Đang đón các bé về…'}{loadError&&<button onClick={()=>void load()}>Thử lại</button>}</div>:<>
   <div className="pet-bank-summary"><div><Wallet size={19}/><span>Ví DUA<strong>{money(data.coins)} <small>DUA</small></strong></span></div><div><PiggyBank size={20}/><span>Các bé đang giữ<strong>{money(data.totals.principal)} <small>DUA</small></strong></span></div><div><Sparkles size={19}/><span>Lãi có thể nhận<strong>{money(data.totals.interest)} <small>DUA</small></strong></span></div></div>
   {!!data.pets.length&&<div className="pet-bank-collect">
    <button type="button" disabled={busy||hasPending||!depositAvailable} onClick={()=>openDepositAll()}><PiggyBank size={16}/>Gửi tất cả</button>
    <button type="button" disabled={busy||hasPending||!data.totals.interest} onClick={()=>void transact('claimAll')}><Coins size={16}/>Nhận hết DUA <small>Phí 5%</small></button>
   </div>}
   {bulkError&&<p className="pet-bank-error" role="alert">{bulkError}</p>}
   <p className="pet-bank-rule"><Clock3 size={14}/><span>Lãi tính trên tiền gốc sau mỗi giờ gửi đủ, theo mức ghi trên từng hũ. Lãi để riêng, không tự nhập gốc. Bạn có thể rút gốc bất cứ lúc nào.</span></p>
   {notice&&<p className="pet-bank-notice" role="status"><Check size={15}/>{notice}</p>}{loadError&&<p className="pet-bank-error" role="alert">{loadError}<button onClick={()=>void load()}>Thử lại</button></p>}
   {hasPending&&<div className="pet-bank-pending" role="status"><span>Có giao dịch chưa nhận được phản hồi. Tiếp tục cùng lượt để kiểm tra kết quả.</span><button onClick={resume} disabled={busy}>Tiếp tục giao dịch</button></div>}
   <div className="pet-bank-roster-heading">
    <div className="pet-bank-roster-title">
     <h3>{data.pets.length} bé trong nhà bạn</h3>
     <span className="pet-bank-filter-count" role="status">{filtersActive&&filteredPets.length!==data.pets.length?`Hiện ${filteredPets.length} bé`:''}</span>
    </div>
    {!!data.pets.length&&<a href="/tiem-tra-dua">Ghé Tiệm Trà Dứa <ArrowUpRight size={14}/></a>}
   </div>
   {!!data.pets.length&&<>
    <div className="pet-bank-filters">
     <div className="pet-bank-filter-buttons" role="group" aria-label="Lọc danh sách bé">
      {petFilters.map(filter=><button type="button" key={filter.id} aria-pressed={petFilter===filter.id} onClick={()=>{setPetFilter(filter.id);setPage(0)}}>{filter.label}</button>)}
     </div>
     <label className="pet-bank-search">
      <Search size={15} aria-hidden="true"/>
      <input type="search" aria-label="Tìm theo tên bé" placeholder="Tìm tên bé" value={petQuery} onChange={e=>{setPetQuery(e.target.value);setPage(0)}}/>
     </label>
    </div>
   </>}
   {!data.pets.length?<div className="pet-bank-empty"><PiggyBank size={30}/><p>Chưa có bé nào trong nhà. Khám phá túi mù để đón thêm bạn mới.</p></div>:<>
    {!filteredPets.length?<p className="pet-bank-filter-empty">Không tìm thấy bé phù hợp. Thử đổi tên hoặc <button type="button" onClick={clearFilters}>xóa bộ lọc</button>.</p>:<div className="pet-bank-compact-grid">{filteredPets.slice(visiblePage*pageSize,(visiblePage+1)*pageSize).map(pet=>{
     const account=accountByPet.get(pet.id),card=catalog.find(c=>c.id===pet.species),active=data.activeCardId===pet.id
     const rank=card?blindBoxRank(card.series):undefined
     return <button key={pet.id} type="button" data-pet-id={pet.id} className={`pet-bank-card ${active?'is-active':''}`}
       aria-label={`Xem hũ DUA của ${pet.name}`} disabled={busy||hasPending} onClick={()=>open(pet,'detail')}
       style={{'--pet-bank-color':card?.color??'#e8f0d3'} as CSSProperties}>
       <span className="pet-bank-card-art"><CompanionArt species={pet.species} animated={false}/></span>
       <span className="pet-bank-card-copy"><strong>{pet.name}</strong><small>{pet.species==='sprout'?'Khởi đầu':`Lv.${pet.level}`}{rank&&` · Hạng ${rank}`}{active&&' · Đang đi cùng'}</small>
         <span>{money(account?.principal??0)} DUA</span>
       </span><ArrowUpRight size={14} aria-hidden="true"/>
     </button>
    })}</div>}
    {totalPages>1&&<nav className="pet-bank-pages" aria-label="Trang danh sách bé">
      <button type="button" disabled={visiblePage===0} onClick={()=>setPage(visiblePage-1)}>Trước</button>
      <span aria-live="polite">Trang {visiblePage+1}/{totalPages}</span>
      <button type="button" disabled={visiblePage===totalPages-1} onClick={()=>setPage(visiblePage+1)}>Sau</button>
    </nav>}
   </>}
   <a className="pet-bank-discover" href="/shop?tab=pet">Đón thêm bạn mới · Khám phá Dứa & Friends →</a><p className="pet-bank-fine-print">Mỗi lần gửi có mốc giờ riêng; gửi thêm không làm mất thời gian của khoản cũ. Phần chưa đủ giờ không sinh lãi khi rút. Phần DUA lãi nhỏ được giữ lại để cộng dồn.</p>
   {!!data.operations.length&&<details className="pet-bank-history"><summary>Lịch sử gửi, rút và nhận lãi <ChevronDown size={14}/></summary><div>{data.operations.map(item=><div key={item.id}><span className={`pet-bank-history-icon ${item.action}`}><Coins size={14}/></span><span><strong>{actionName[item.action]}{item.cardId&&` · ${data.pets.find(p=>p.cardIds.includes(item.cardId))?.name??'Pet'}`}</strong><small>{new Date(item.createdAt!).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'})}</small></span><b>{item.action==='deposit'||item.action==='depositAll'?'−':'+'}{money(item.amount)} DUA</b></div>)}</div></details>}
  </>}
  <dialog ref={dialog} className="pet-bank-dialog" aria-labelledby="pet-bank-dialog-title" onClose={()=>setDetail(false)} onCancel={e=>{if(busy)e.preventDefault()}}><button className="pet-bank-close" aria-label="Đóng hũ DUA" disabled={busy} onClick={()=>dialog.current?.close()}><X size={18}/></button>{depositAllOpen?<>
   <h2 id="pet-bank-dialog-title">Gửi tất cả DUA</h2>
   <p className="pet-bank-available">Số DUA sẽ gửi<strong>{money(depositQuote)} DUA</strong></p>
   <p className="pet-bank-dialog-rule">DUA được chia cho các bé còn chỗ, ưu tiên bé có lãi cao hơn. Phần vượt tổng hạn mức vẫn ở trong ví.</p>
   {error&&<p className="pet-bank-error" role="alert">{error}</p>}
   <button type="button" className="pet-bank-confirm" disabled={busy||(!hasPending&&(depositQuote<1||depositQuote!==depositAvailable))} onClick={()=>void transact('depositAll')}>
    {busy?'Đang gửi…':hasPending?'Thử lại cùng giao dịch':'Xác nhận gửi tất cả'}<ArrowDownLeft size={16}/>
   </button>
   {!hasPending&&depositQuote!==depositAvailable&&<button type="button" onClick={()=>openDepositAll()}>Cập nhật số DUA có thể gửi</button>}
  </>:selected&&<>
   <div className="pet-bank-dialog-art"><CompanionArt species={selected.species}/></div>
   <span className="pet-bank-eyebrow">HŨ DUA CỦA {selected.name.toLocaleUpperCase('vi-VN')}</span>
   <h2 id="pet-bank-dialog-title">{detail?selected.name:action==='deposit'?'Nhờ bé giữ DUA':action==='withdraw'?'Đưa tiền gốc về ví':'Nhận lãi bé đã giữ giúp'}</h2>
   {detail?<div className="pet-bank-detail">
    <p className="pet-bank-capacity">Lv.{selected.level} · Lãi {percent.format(selected.ratePerHour)}/giờ<br/>Giữ tối đa <strong>{money(selected.capacity)} DUA</strong>
     {selected.species!=='sprout'&&selected.upgradeCapacity>0&&<small>Mở trùng → Lv.{selected.level+1} · +{money(selected.upgradeCapacity)} DUA</small>}
    </p>
    <div className="pet-bank-amounts"><div><span>Đang giữ</span><strong>{money(currentAccount?.principal??0)} <small>DUA</small></strong></div><div><span>Lãi chờ nhận</span><strong>{money(currentAccount?.interest??0)} <small>DUA</small></strong></div></div>
    <div className="pet-bank-next">{currentAccount?.nextInterestAt?<><Clock3 size={12}/>Mốc lãi tiếp: <time>{countdown(currentAccount.nextInterestAt,clock)}</time></>:<span>Gửi DUA để bắt đầu tích lãi</span>}</div>
    <div className="pet-bank-actions"><button className="pet-bank-deposit" disabled={!remainingCapacity||!data?.coins} onClick={()=>open(selected,'deposit')}><PiggyBank size={14}/>Gửi DUA</button><button disabled={!currentAccount?.principal} onClick={()=>open(selected,'withdraw')}><ArrowUpRight size={13}/>Rút gốc</button><button disabled={!currentAccount?.interest} onClick={()=>open(selected,'claim')}><Sparkles size={13}/>Nhận lãi</button></div>
   </div>:<form onSubmit={e=>{e.preventDefault();void transact()}}>
    {action==='claim'?<div className="pet-bank-claim-amount"><Sparkles size={19}/><strong>{money(currentAccount?.interest??0)} <small>DUA</small></strong></div>:<><p className="pet-bank-available">{action==='deposit'?'Có thể gửi thêm':'Tiền gốc bé đang giữ'}<strong>{money(maximum)} DUA</strong></p><label htmlFor="pet-bank-amount">Số DUA muốn {action==='deposit'?'gửi':'rút'}</label><div className="pet-bank-input"><input id="pet-bank-amount" inputMode="decimal" autoComplete="off" placeholder="Nhập số DUA" value={amount} disabled={busy||hasPending} onChange={e=>{setAmount(e.target.value);setError('')}}/><span>DUA</span></div><div className="pet-bank-quick">{[.25,.5,1].map(r=><button type="button" key={r} disabled={busy||hasPending||maximum<1} onClick={()=>setAmount(String(duaAmount(Math.floor(maximum*r))))}>{r===1?'Tất cả':`${r*100}%`}</button>)}</div></>}
    {inputError&&<p className="pet-bank-error" role="alert">{inputError}</p>}
    <p className="pet-bank-dialog-rule">{action==='deposit'?<>Lãi <strong>{percent.format(selected.ratePerHour)}/giờ trên tiền gốc</strong>.{inputValue>0&&<> Khoản này sinh <strong>{estimateFormat.format(duaAmount(inputValue)*selected.ratePerHour)} DUA</strong> cho mỗi giờ gửi đủ.</> } Lãi để riêng, không tự nhập gốc.</>:action==='withdraw'?'Rút từ khoản gửi cũ trước, tiền gốc được trả về ví ngay. Lãi đã đủ giờ vẫn giữ riêng để bạn nhận. Phần thời gian chưa đủ một giờ không sinh lãi cho số gốc rút ra.':'Lãi được chuyển về ví DUA của bạn. Tiền gốc đang gửi vẫn tiếp tục sinh lãi.'}</p>
    {error&&<p className="pet-bank-error" role="alert">{error}</p>}
    <button className="pet-bank-confirm" disabled={busy||(!hasPending&&!valid)}>{busy?'Đang thực hiện…':hasPending?'Thử lại cùng giao dịch':action==='deposit'?'Xác nhận gửi DUA':action==='withdraw'?'Xác nhận rút gốc':'Xác nhận nhận lãi'}<ArrowDownLeft size={16}/></button>
   </form>}
  </>}</dialog>
 </section>
}
