import {useEffect,useState} from 'react'
import {ArrowRight,ChevronDown,ChevronRight} from 'lucide-react'
import CompanionArt from './CompanionArt'
import DesktopMenuArt,{type MenuArtKind} from './DesktopMenuArt'
import catalog from './blindBoxCatalog.json'
import {blindBoxCollectionLink,blindBoxCollections,releasedBlindBoxSeries} from './blindBoxCollections'
import './PetCollectorSidebar.css'

const latest = releasedBlindBoxSeries[0]
const collections = [
 ...releasedBlindBoxSeries.map(id => ({id,...blindBoxCollections[id],href:blindBoxCollectionLink(id)})),
 {id:'zodiac',name:'Cung Hoàng Đạo',mascot:'zodiac-leo',href:'/leaderboard#goals'},
].map(collection => ({
 ...collection,
 cards:catalog.filter(card => (card.series??'friends')===collection.id),
}))
const cardsById=new Map(catalog.map(card=>[card.id,card]))
type ShopCollection = {
 collection: {species:string}[]
 companion?: {species?:string|null}|null
}
type Collector = {name:string;species?:string}
const count = (value: number|undefined) => value?.toLocaleString('vi-VN')??'—'

function CollectionProgress({label,value,total,icon}:{label:string;value?:number;total:number;icon:MenuArtKind}){
 return <div className="pet-collector-meter">
  <span className="pet-collector-icon"><DesktopMenuArt kind={icon}/></span>
  <div>
   <span>{label}</span><strong>{count(value)} / {total}</strong>
   {value!==undefined&&<progress aria-label={label} value={value} max={total}/>}
  </div>
 </div>
}

export default function PetCollectorSidebar({viewer,rank,refresh}:{viewer:Collector;rank?:number;refresh:number}){
 const [data,setData]=useState<ShopCollection|null>(null)
 const [error,setError]=useState(false)
 const [retry,setRetry]=useState(0)
 const [expanded,setExpanded]=useState(false)
 useEffect(()=>{
  const controller=new AbortController()
  const load=()=>{
   setError(false)
   fetch('/api/shop',{cache:'no-store',signal:controller.signal})
    .then(async response=>{
     if(!response.ok)throw Error()
     const value:ShopCollection=await response.json()
     if(!Array.isArray(value.collection))throw Error()
     if(!controller.signal.aborted)setData(value)
    })
    .catch(()=>{if(!controller.signal.aborted)setError(true)})
  }
  load()
  window.addEventListener('datalab-shop-changed',load)
  return ()=>{controller.abort();window.removeEventListener('datalab-shop-changed',load)}
 },[refresh,retry])

 const owned=data?.collection.filter(card=>cardsById.has(card.species))
 const ownedSpecies=new Set(owned?.map(card=>card.species))
 const progress=collections.map(collection=>({...collection,found:collection.cards.filter(card=>ownedSpecies.has(card.id)).length}))
 const completed=progress.filter(collection=>collection.cards.length>0&&collection.found===collection.cards.length).length
 const secrets=owned?.filter(card=>cardsById.get(card.species)?.secret).length
 return <aside className="pet-collector" aria-label="Hồ sơ và kho thẻ Thợ săn">
  <section className="pet-collector-profile">
   <h3><DesktopMenuArt kind="profile"/>Hồ sơ thợ săn</h3>
   <div className="pet-collector-identity">
    <span className="pet-collector-avatar"><CompanionArt species={data?.companion?.species??viewer.species??'sprout'} animated={false}/></span>
    <div><strong>{viewer.name}</strong><small>{rank!==undefined?'Thợ săn':'Chưa xếp hạng'}</small></div>
    {rank!==undefined&&<b className="pet-collector-rank" aria-label={`Hạng ${rank}`}>#{count(rank)}</b>}
   </div>
   <div className="pet-collector-counts">
    <div><span className="pet-collector-icon"><DesktopMenuArt kind="collection"/></span><span>Tổng thẻ sở hữu<strong>{count(owned?.length)}</strong></span></div>
    <div><span className="pet-collector-icon"><DesktopMenuArt kind="secret"/></span><span>Thẻ Secret<strong>{count(secrets)}</strong></span></div>
   </div>
   {!data&&!error&&<p role="status">Đang tải kho thẻ…</p>}
   {error&&<p role="status">Chưa tải được kho thẻ. <button type="button" onClick={()=>setRetry(value=>value+1)}>Thử lại</button></p>}
  </section>
  <section className="pet-collector-journey">
   <h3><DesktopMenuArt kind="roadmap"/>Hành trình sưu tầm</h3>
   <div className="pet-collector-milestones">
    <CollectionProgress icon="collection" label="Mẫu thẻ đã khám phá" value={owned?ownedSpecies.size:undefined} total={catalog.length}/>
    <CollectionProgress icon="leaderboard" label="Bộ sưu tập hoàn thành" value={owned?completed:undefined} total={collections.length}/>
   </div>
  </section>
  <section className="pet-collector-inventory">
   <header>
    <h3><DesktopMenuArt kind="collection"/>Kho thẻ của bạn</h3>
    <button type="button" aria-expanded={expanded} onClick={()=>setExpanded(value=>!value)}>{expanded?'Thu gọn':'Xem tất cả'} <ChevronDown size={15} aria-hidden="true"/></button>
   </header>
   <ul>
    {progress.slice(0,expanded?progress.length:3).map(collection=><li key={collection.id} data-series={collection.id}>
     <a href={collection.href}>
      <span className="pet-collector-set-art"><CompanionArt species={collection.mascot} animated={false}/></span>
      <div className="pet-collector-set-label">
       <strong>{collection.name}</strong>
       {owned&&<progress aria-label={`Tiến độ ${collection.name}`} value={collection.found} max={collection.cards.length}/>}
      </div>
      <span className="pet-collector-set-count">{count(owned?collection.found:undefined)} / {collection.cards.length}</span>
      <ChevronRight aria-hidden="true" size={17}/>
     </a>
    </li>)}
   </ul>
   <a className="pet-collector-cta" href={blindBoxCollectionLink(latest)}>Săn thẻ ngay<ArrowRight size={16} aria-hidden="true"/></a>
  </section>
 </aside>
}
