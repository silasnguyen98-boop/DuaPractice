import {reportGardenSpend} from './duaSpending'
import {createShopRequestId} from './shopRequestId'
import {useEffect,useRef,useState} from 'react'
import type {CSSProperties} from 'react'
import {ArrowUpRight,ChevronDown,Gift,Sparkles,X} from 'lucide-react'
import {useAuth} from './authState'
import {formatDua} from './duaCurrency.mjs'
import {blindBoxRank} from './blindBoxRank'
import {DreamersBoxArt} from './DreamerArt'
import {FallenBoxArt} from './FallenArt'
import {ChoiceBoxArt} from './ChoiceArt'
import {NoelBoxArt} from './NoelArt'
import bankSeries from './blindBoxSeries.json'
import allCatalog from './blindBoxCatalog.json'
import {DataSquadBoxArt} from './DataSquadArt'
import CompanionArt,{BlindBoxArt} from './CompanionArt'
import PetBank from './PetBank'
import './BlindBoxShop.css'
import {blindBoxCollections, type BlindBoxSeries} from './blindBoxCollections'
export type {BlindBoxSeries} from './blindBoxCollections'
type Card=typeof allCatalog[number]
const sets = {
 friends: {...blindBoxCollections.friends, tag:'D&F', art:BlindBoxArt, left:'rabbit', right:'cat',
  title:'Một túi bất ngờ.', accent:'Một bé thương thương.',
  intro:'Đón pet Dứa & Friend để bé đi cạnh nhân vật của bạn trong Tiệm Trà.',
  lineup:'7 gương mặt thân quen và một điều kỳ diệu. Chạm vào thẻ để ngắm bé kỹ hơn.'},
 data: {...blindBoxCollections.data, tag:'DATA', art:DataSquadBoxArt, left:'data-python', right:'data-sql',
  title:'Dứa nhỏ, tài năng lớn.', accent:'Cùng lập Biệt Đội Data!',
  intro:'7 bé Dứa làm Data và một Dứa Oracle bí mật. Chọn một bé làm nhân vật chính của bạn trong Tiệm Trà.',
  lineup:'7 bé Dứa, 7 vai trò Data và một Secret đang chờ. Chạm vào thẻ để ngắm bé kỹ hơn.'},
 noel: {...blindBoxCollections.noel, tag:'NOEL', art:NoelBoxArt, left:'noel-rudolph', right:'noel-santa',
  title:'Mở hộp đêm Noel.', accent:'Đón một bé Dứa hóa trang!',
  intro:'Ông già Noel, Tuần Lộc và những người bạn đang chuẩn bị quà. Mỗi hộp có một bé, với hũ DUA lên đến 2.000.000 DUA ở Lv.1.',
  lineup:'Gặp 7 bé hóa trang Giáng sinh và một Secret đến từ xứ tuyết.'},
 dreamers: {...blindBoxCollections.dreamers, tag:'DREAMERS', art:DreamersBoxArt, left:'dream-stars', right:'dream-moon',
  title:'Những kẻ mộng mơ', accent:'The Dreamers',
  intro:'Theo chân các bé Dứa từ đêm đầy sao đến lúc bình minh. Chọn một bé làm nhân vật chính của bạn trong Tiệm Trà.',
  lineup:'Gặp 7 bé Dứa mộng mơ và hé lộ bé Secret.'},
 fallen: {...blindBoxCollections.fallen, tag:'THE FALLEN', art:FallenBoxArt, left:'fallen-king', right:'fallen-time',
  title:'Những kẻ phản diện', accent:'The Fallen',
  intro:'Một vị vua mất ngai quay về làng với một xe bột. Một phù thủy cứ quay lại buổi chiều đã lỡ hẹn. Tám nhân vật kể lại chuyện của mình, từ lúc mọi thứ rẽ sang hướng khác đến lần họ quyết định làm một điều mới.',
  lineup:'Mở từng thẻ để đọc câu chuyện và lời nhắn nhân vật muốn gửi đến bạn.'},
 choice: {...blindBoxCollections.choice, tag:'THE CHOICE', art:ChoiceBoxArt, left:'choice-crossroads', right:'choice-door',
  title:'Sự lựa chọn', accent:'The Choice',
  intro:'Có lúc mình hỏi ý kiến khắp nơi mà vẫn chưa biết chọn gì. Có lúc mình đã biết mình muốn gì, chỉ còn chờ ai đó đồng ý. Tám tấm thẻ kể về những lúc mình phân vân, tiếc nuối hoặc dám tự chọn.',
  lineup:'Mở từng thẻ xem câu chuyện nào gợi bạn nhớ đến một quyết định của mình.'},
} satisfies Record<BlindBoxSeries, {name:string;tag:string;volume:string;art:typeof NoelBoxArt;left:string;right:string;title:string;accent:string;intro:string;lineup:string}>
const seriesOf=(card:Card)=>(card.series??'friends') as keyof typeof bankSeries
const bankOf=(card:Card)=>bankSeries[seriesOf(card)][card.secret?'secret':'common']
type Pull={id:string;species:string;createdAt:number}
type Data={products:{id:string;name:string;price:number|null;enabled:boolean}[];coins:number|null;speciesCounts:Record<string,number>}
type PullGroup={pull:Pull;count:number}
type Quantity=1|10|'max'
const palette=(card:Card)=>({'--bb-color':card.color,'--bb-accent':card.accent}) as CSSProperties
function CardStory({card}:{card:Card}){
 return <div className="bb-character-story">
  <p>{card.story??card.subtitle}</p>
  {card.ending&&<blockquote>{card.ending.map(line=><p key={line}>{line}</p>)}</blockquote>}
 </div>
}
function CollectibleCard({card,owned=0,concealed=false}:{card:Card;owned?:number;concealed?:boolean}){
 const rank=blindBoxRank(card.series)
 const series=seriesOf(card)
 const set=series==='zodiac'?{tag:'ZODIAC',name:'Cung Hoàng Đạo'}:series==='personality'?{tag:'QUIZ',name:'Quiz nhanh'}:sets[series]
 return <div data-card-rank={rank} className={`bb-card ${card.secret?'is-secret':''} ${concealed?'is-concealed':''}`} style={palette(card)}>
 <div className="bb-card-top">{rank&&<span className="bb-card-rank" aria-label={`Hạng ${rank}`}>{rank}</span>}<span>{card.secret?'✧ SECRET':`NO. 0${allCatalog.filter(c=>(c.series??'friends')===(card.series??'friends')).indexOf(card)+1}`}</span><span>{owned?`✓ ×${owned}`:set.tag}</span></div>
 <div className="bb-card-art"><span className="bb-card-orbit"/><span className="bb-card-spark bb-spark-a">✦</span><span className="bb-card-spark bb-spark-b">✧</span><CompanionArt species={card.id}/>{concealed&&<span className="bb-secret-question">?</span>}</div>
 <div className="bb-card-copy"><h3>{concealed?'Một bí mật lấp lánh':card.name}</h3><p>{concealed?(series==='fallen'||series==='choice'?'Một câu chuyện còn được giữ kín.':'Có một bé rất đặc biệt đang chờ…'):card.subtitle}</p><span className="bb-card-type">{series==='fallen'||series==='choice'?set.tag:card.secret?'STARDUST EDITION':'LITTLE STUDY BUDDY'}</span></div>
 <div className="bb-card-bottom"><span>{set.name.toUpperCase()}</span><span>{card.chance}%</span></div>
 </div>
}
export default function BlindBoxShop({initialSeries='friends',onSeriesChange}:{initialSeries?:BlindBoxSeries;onSeriesChange?:(series:BlindBoxSeries)=>void}){
 const [series,setSeries]=useState(initialSeries),catalog=allCatalog.filter(c=>(c.series??'friends')===series),set=sets[series],seriesTitle=set.name,BoxArt=set.art
 const {user,requestLogin}=useAuth(),[data,setData]=useState<Data|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[reveal,setReveal]=useState<Pull|null>(null),[phase,setPhase]=useState<'confirm'|'opening'|'revealed'>('confirm'),[secret,setSecret]=useState(false),[detail,setDetail]=useState<Card|null>(null),[dialogOpen,setDialogOpen]=useState(false)
 const [quantity,setQuantity]=useState<Quantity>(1),[results,setResults]=useState<{groups:PullGroup[];total:number}|null>(null)
 const dialog=useRef<HTMLDialogElement>(null),detailDialog=useRef<HTMLDialogElement>(null),requestId=useRef<string|null>(null),lineup=useRef<HTMLDivElement>(null)
 const [confirmedQuantity,setConfirmedQuantity]=useState<number|null>(null)
 const buying=useRef(false)
 useEffect(()=>{
  const controller=new AbortController()
  const update=()=>fetch('/api/shop?view=blind-box',{signal:controller.signal,cache:'no-store'}).then(async r=>{const value=await r.json();if(!r.ok)throw Error(value.error);return value}).then(setData).catch(e=>{if(!controller.signal.aborted)setError(e.message)})
  void update();window.addEventListener('datalab-shop-changed',update)
  return()=>{controller.abort();window.removeEventListener('datalab-shop-changed',update)}
 },[user?.id])
 useEffect(()=>{if(phase!=='opening'||!dialogOpen)return;const timer=setTimeout(()=>setPhase('revealed'),window.matchMedia('(prefers-reduced-motion: reduce)').matches?150:2300);return()=>clearTimeout(timer)},[phase,dialogOpen])
 useEffect(()=>{if(detail)detailDialog.current?.showModal();else detailDialog.current?.close()},[detail])
 const product=data?.products.find(p=>p.id===(bankSeries[series].productId)),counts=data?.speciesCounts??{}
 const affordable=product?.price?Math.floor((data?.coins??0)/product.price):0
 const openingCount=quantity==='max'?(dialogOpen?confirmedQuantity??affordable:affordable):quantity
 const revealedCard=allCatalog.find(c=>c.id===reveal?.species)
 function begin(){if(!user){requestLogin();return}setError('');try{requestId.current=createShopRequestId();setConfirmedQuantity(openingCount);setReveal(null);setResults(null);setPhase('confirm');setDialogOpen(true);dialog.current?.showModal()}catch{setDialogOpen(false);setError(`Chưa mở được ${packageName}. Bạn tải lại trang rồi thử lại nhé.`)}}
 async function buy(){
  if(buying.current||busy||!product)return
  buying.current=true;setBusy(true);setError('')
  try{
   const response=await fetch('/api/shop/buy',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
    productId:product.id,expectedPrice:product.price,requestId:requestId.current,quantity,compact:true,
    ...(quantity==='max'?{expectedQuantity:confirmedQuantity}:{}),
   })})
   const value=await response.json()
   if(!response.ok){
    if(response.status===409){dialog.current?.close();window.dispatchEvent(new Event('datalab-shop-changed'))}
    throw Error(value.error??`Chưa mở được ${packageName}.`)
   }
   const groups=new Map<string,PullGroup>()
   for(const pull of (value.pulls??[value.pull]) as Pull[]){
    const entry=groups.get(pull.species)
    if(entry)entry.count++
    else groups.set(pull.species,{pull,count:1})
   }
   if(!value.alreadyPurchased)reportGardenSpend(value.garden,data?.coins,`${isNoel?'Mở hộp Noel':'Xé túi mù'} · ${seriesTitle}`,false,value.spent??totalPrice)
   setData(value);setResults({groups:value.groups??[...groups.values()],total:value.quantity??openingCount})
   setReveal(value.pull);setPhase('opening')
   window.dispatchEvent(new Event('datalab-shop-changed'))
   if(value.garden)window.dispatchEvent(new CustomEvent('datalab-garden-changed',{detail:value.garden}))
  }catch(e){setError(e instanceof Error?e.message:'Có lỗi xảy ra. Thử lại nhé.')}finally{buying.current=false;setBusy(false)}
 }
 async function select(pull:Pull){
  if(busy)return;setBusy(true);setError('')
  try{const r=await fetch('/api/shop/companion',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'select',cardId:pull.id})}),value=await r.json();if(!r.ok)throw Error(value.error);window.dispatchEvent(new Event('datalab-shop-changed'));dialog.current?.close()}catch(e){setError(e instanceof Error?e.message:'Chưa chọn được bé.')}finally{setBusy(false)}
 }
 const isStorySet=series==='fallen'||series==='choice',isChoice=series==='choice',isNoel=series==='noel',packageName=isNoel?'hộp':'túi',openVerb=isNoel?'Mở':'Xé'
 const packageLabel=isNoel?'hộp Noel':'túi mù'
 const standardCardLabel=isStorySet?'thẻ thường':'bé thường'
 const countLabel=openingCount.toLocaleString('vi-VN')
 const openLabel=quantity==='max'?`${openVerb} tối đa`:quantity===10?`${openVerb} 10 ${packageLabel}`:`${openVerb} ${packageLabel}`
 const totalPrice=(product?.price??0)*openingCount
 const insufficient=!!user&&product?.price!=null&&(openingCount<1||(data?.coins??0)<totalPrice)
 return <section className={`bb-world bb-series-${series}`} aria-labelledby="bb-title"><nav className="bb-set-tabs" aria-label="Chọn bộ Blind Box">{(Object.keys(sets) as BlindBoxSeries[]).map(id=><button key={id} aria-pressed={series===id} disabled={busy||dialogOpen} onClick={()=>{setSeries(id);onSeriesChange?.(id);setSecret(false);setDetail(null);setError('')}}>{sets[id].name}</button>)}</nav>
 <div className="bb-hero">
  <div className="bb-hero-copy">
   <span className="bb-eyebrow">{!isStorySet&&<span/>}{isStorySet?set.accent:product?.name??`Blind Box - ${seriesTitle}`} · VOL. {set.volume}</span>
   <h2 id="bb-title">{isChoice?<>Sự <em>lựa chọn</em></>:isStorySet?<>Những kẻ <em>phản diện</em></>:<>{set.title}<br/><em>{set.accent}</em></>}</h2>
   {isChoice&&<p className="bb-choice-question">Bạn là người lựa chọn, hay là người được chọn?</p>}
   <p>{set.intro}</p>
   <div className="bb-series">
    {isStorySet&&<span className="bb-story-rank">Cấp {blindBoxRank(series)}</span>}
    <span>7 {standardCardLabel}</span><b>+</b><span className="bb-secret-pill"><Sparkles size={13}/>1 Secret</span>
    {!isStorySet&&<><span className="bb-series-divider"/><span>{isNoel?'Mỗi hộp có một bé':'Mở là có bé'}</span></>}
   </div>
   <div className="bb-quantity" role="group" aria-label={`Số ${packageName} mỗi lần mở`}>
    {([1,10,'max'] as const).map(n=><button key={n} aria-pressed={quantity===n} disabled={busy||dialogOpen} onClick={()=>setQuantity(n)}>{openVerb} {n==='max'?'tối đa':`${n} ${packageName}`}</button>)}
   </div>
   <div className="bb-hero-actions">
    <button className="bb-primary" disabled={busy||!product?.enabled||insufficient} onClick={begin}>
     <Gift size={17}/>{!product?`Đang tải ${packageLabel}…`:!product.enabled?`${isNoel?'Hộp Noel':'Túi mù'} tạm nghỉ bán`:insufficient?'Chưa đủ DUA':`${openLabel} · ${formatDua(totalPrice)} DUA`}<ArrowUpRight size={17}/>
    </button>
    <button className="bb-text-button" onClick={()=>lineup.current?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'})}>
     {isStorySet?'Xem bộ thẻ':`Trong ${packageName} có gì?`} <ChevronDown size={16}/>
    </button>
   </div>
   {insufficient&&<p className="bb-earn-dua">Bạn cần thêm {formatDua(Math.max(0,Math.max(totalPrice,product?.price??0)-(data?.coins??0)))} DUA {isStorySet?'để mở túi.':'để đón bạn mới.'} <a href="/theory">Học và kiếm DUA →</a></p>}
   {isStorySet?<details className="bb-story-vault">
    <summary>Xem mức tăng Hũ Dứa</summary>
    <p>Mở trùng để lên cấp. Thẻ thường tăng {formatDua(bankSeries[series].common.upgradeCapacity)} DUA mỗi cấp, lãi {isChoice?'3,5%':'3%'}/giờ. Thẻ Secret tăng {formatDua(bankSeries[series].secret.upgradeCapacity)} DUA mỗi cấp, lãi {isChoice?'7%':'6%'}/giờ.</p>
   </details>:<small className="bb-purchase-note">Mỗi {packageName} có 1 thẻ ngẫu nhiên · Mở trùng lên cấp · Bé thường +{formatDua(bankSeries[series].common.upgradeCapacity)}, Secret +{formatDua(bankSeries[series].secret.upgradeCapacity)} DUA/cấp{series==='dreamers'&&<> · Lãi 3%/giờ, Secret 6%/giờ</>}</small>}
  </div>
  <div className="bb-hero-art" aria-hidden="true">
   <span className="bb-hero-ring"/>
   <span className="bb-float bb-float-left"><CompanionArt species={set.left}/></span>
   <div className="bb-box"><BoxArt/></div>
   <span className="bb-float bb-float-right"><CompanionArt species={set.right}/></span>
   {!isStorySet&&<span className="bb-art-caption">{isNoel?'MỘT HỘP QUÀ TỪ XƯỞNG NOEL':'a little surprise, a lot of love ♡'}</span>}
   <span className="bb-hero-star">✧</span><span className="bb-hero-flower">{isStorySet?'✦':'✿'}</span>
  </div>
 </div>
 <div className="bb-lineup" ref={lineup}><header className="bb-section-heading"><div>{!isStorySet&&<span className="bb-eyebrow">MEET YOUR NEW STUDY BUDDIES</span>}<h2>{isStorySet?'Những gương mặt trong bộ':`Bên trong ${packageLabel} có gì?`}</h2><p>{set.lineup}</p></div>{!isStorySet&&<span className="bb-series-stamp">08 <small>THẺ SƯU TẦM</small></span>}</header><div className="bb-lineup-grid">{catalog.map(card=><button key={card.id} className="bb-card-button" aria-label={`Xem thẻ ${card.secret&&!secret?'Secret':card.name}`} onClick={()=>setDetail(card)}><CollectibleCard card={card} owned={counts[card.id]} concealed={!!card.secret&&!secret}/></button>)}</div><div className="bb-odds"><p><Sparkles size={16}/><span>Mỗi {standardCardLabel} <strong>14%</strong> · Secret <strong>2%</strong>. Tỉ lệ độc lập cho mỗi {packageName}, không đảm bảo đủ bộ sau một số lần mở.</span></p><button className="bb-text-button" aria-pressed={secret} onClick={()=>setSecret(!secret)}>{secret?'Giấu lại Secret':'Hé lộ thẻ Secret'} <span aria-hidden="true">✧</span></button></div></div>
 {error&&!dialogOpen&&<p className="bb-error" role="alert">{error}</p>}
 <PetBank/>
 <dialog ref={dialog} className={`bb-dialog ${phase==='revealed'&&results&&results.total>1?'bb-batch-dialog':''} ${phase==='revealed'?'is-revealed':''} ${phase==='opening'?'is-opening':''} ${phase==='revealed'&&revealedCard?.secret?'is-secret-reveal':''}`} aria-labelledby="bb-dialog-title" onCancel={e=>{e.stopPropagation();if(busy)e.preventDefault()}} onClose={()=>setDialogOpen(false)}><button className="bb-dialog-close" aria-label={`Đóng ${packageLabel}`} disabled={busy} onClick={()=>dialog.current?.close()}><X size={20}/></button>
 {phase==='confirm'?<><span className="bb-eyebrow">MỘT CHÚT BẤT NGỜ CHO HÔM NAY</span><div className="bb-dialog-box"><BoxArt/></div><h2 id="bb-dialog-title">{openVerb} {countLabel} {packageName}?</h2><p>Mỗi {packageName} có 1 trong 8 thẻ. {isStorySet?'Bạn sẽ thấy thẻ nhận được ngay sau khi mở.':'Bạn sẽ biết bé nào ngay sau khi mở.'}</p><div className="bb-confirm-price">{formatDua(totalPrice)} <small>DUA / {countLabel} {packageName}</small></div><p className="bb-dialog-note">Số dư sau khi đổi: {formatDua((data?.coins??0)-totalPrice)} DUA<br/>7 {standardCardLabel}: 14% mỗi {isStorySet?'thẻ':'bé'} · Secret: 2% · Có thể trùng thẻ</p><button className="bb-primary" disabled={busy||insufficient||!product?.enabled} onClick={()=>void buy()}>{busy?`Đang chuẩn bị ${packageName}…`:`${openLabel} ngay`}</button></>:phase==='opening'?<div className="bb-summon-opening" role="status"><span className="bb-eyebrow">{seriesTitle.toUpperCase()} · {isNoel?'ĐANG MỞ HỘP':'ĐANG XÉ TÚI MÙ'}</span><h2 id="bb-dialog-title">{countLabel} {isStorySet?'thẻ':'bé'} sắp xuất hiện!</h2><div className="bb-summon-stage"><span className="bb-summon-aura"/><span className="bb-summon-ring"/><div className="bb-summon-bag"><BoxArt/></div><span className="bb-summon-light"/><span className="bb-summon-star bb-star-one">✦</span><span className="bb-summon-star bb-star-two">✧</span><span className="bb-summon-star bb-star-three">✦</span></div><p>{isNoel?'Hộp quà':'Túi'} rung rung… Bé nào đang trốn bên trong nhỉ?</p></div>:results&&results.total>1?<>
  <h2 id="bb-dialog-title">Đã nhận {results.total.toLocaleString('vi-VN')} {isStorySet?'thẻ':'bé'}</h2>
  <p>{results.groups.length} loại trong lượt {isNoel?'mở hộp':'xé túi'} này.</p>
  <ul className="bb-group-results">
   {results.groups.map(({pull,count})=>{
    const card=allCatalog.find(item=>item.id===pull.species)
    if(!card)return null
    return <li key={pull.species} style={palette(card)}>
     <div className="bb-group-art"><CompanionArt species={card.id} animated={false}/><span>×{count.toLocaleString('vi-VN')}</span></div>
     <strong>{card.name}</strong>
     <button className="bb-text-button" aria-label={`Rủ ${card.name} đi học cùng`} disabled={busy} onClick={()=>void select(pull)}>Đi học cùng</button>
    </li>
   })}
  </ul>
  <button className="bb-primary" onClick={()=>dialog.current?.close()}>Cất vào bộ sưu tập</button>
 </>:revealedCard&&reveal&&<><span className="bb-eyebrow">{revealedCard.secret?'✧ MỘT ĐIỀU KỲ DIỆU! SECRET ✧':'HELLO, NEW LITTLE FRIEND!'}</span><h2 id="bb-dialog-title">{revealedCard.name} chào bạn!</h2><div className="bb-pet-reveal" style={palette(revealedCard)}><span className="bb-pet-reveal-rays"/><span className="bb-pet-reveal-platform"/><CompanionArt species={revealedCard.id} mood="happy"/><div className="bb-reveal-confetti" aria-hidden="true">{Array.from({length:14},(_,i)=><i key={i} style={{'--particle':i} as CSSProperties}/>)}</div><span className="bb-pet-reveal-badge">{revealedCard.secret?'✧ SECRET · TINH TÚ XUẤT HIỆN!':'✦ BẠN NHỎ ĐÃ XUẤT HIỆN'}</span></div><p className="bb-pet-reveal-subtitle">{revealedCard.subtitle}</p><details className="bb-result-card"><summary>Xem thẻ sưu tầm của bé</summary><div className="bb-reveal-card"><CollectibleCard card={revealedCard}/></div>{revealedCard.story&&<CardStory card={revealedCard}/>}</details><p>{counts[revealedCard.id]>1?`Bé lên Lv.${counts[revealedCard.id]}! Hạn mức giữ DUA tăng thêm ${formatDua(bankOf(revealedCard).upgradeCapacity)}, đạt ${formatDua(bankOf(revealedCard).capacity+(counts[revealedCard.id]-1)*bankOf(revealedCard).upgradeCapacity)} DUA.`:`Hũ của bé giữ tối đa ${formatDua(bankOf(revealedCard).capacity)} DUA ở Lv.1.`}</p><button className="bb-primary" disabled={busy} onClick={()=>void select(reveal)}>Rủ bé đi học cùng <ArrowUpRight size={16}/></button><button className="bb-text-button" onClick={()=>dialog.current?.close()}>Cất vào bộ sưu tập</button></>}
 {error&&<p className="bb-error" role="alert">{error}</p>}</dialog>
 <dialog ref={detailDialog} className="bb-dialog bb-detail-dialog" aria-label="Chi tiết thẻ sưu tầm" onCancel={event=>event.stopPropagation()} onClose={()=>setDetail(null)}><button className="bb-dialog-close" aria-label="Đóng xem thẻ" onClick={()=>setDetail(null)}><X size={20}/></button>{detail&&<><span className="bb-eyebrow">{seriesTitle.toUpperCase()} · VOL. {set.volume}</span><div className="bb-reveal-card"><CollectibleCard card={detail} concealed={!!detail.secret&&!secret} owned={counts[detail.id]}/></div>{detail.secret&&!secret?<button className="bb-text-button" onClick={()=>setSecret(true)}>Hé lộ thẻ Secret ✧</button>:<CardStory card={detail}/>}<p className="bb-dialog-note">Tỉ lệ xuất hiện: {detail.chance}% mỗi {packageName}.<br/>{detail.secret?'Thẻ Secret đặc biệt của bộ sưu tập.':`Một trong 7 ${standardCardLabel} của bộ sưu tập.`}{(!detail.secret||secret)&&<><br/>Hũ Lv.1 giữ {formatDua(bankOf(detail).capacity)} DUA · +{formatDua(bankOf(detail).upgradeCapacity)} DUA/cấp.</>}</p></>}</dialog>
 </section>
}
