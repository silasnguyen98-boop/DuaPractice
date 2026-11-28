import {useEffect,useState} from 'react'
import {BookOpen,Flame,Layers,Shirt,Trophy,Zap,type LucideIcon} from 'lucide-react'
import {isDuaCharacter} from '../shared/data-outfits.mjs'
import {formatDua} from './duaCurrency.mjs'
import CompanionArt from './CompanionArt'
import type {Companion} from './LearningCompanion'
import ProfileBadgeArt from './ProfileBadgeArt'

type ShopSnapshot={
 coins?:number|null
 collection?:{id:string;species:string;starter?:boolean}[]
 companion?:Companion|null
}
type BankSnapshot={totals?:{principal:number;interest:number}}
type Badge={name:string;icon:LucideIcon;color:string;value:number;goal:number}
const format=new Intl.NumberFormat('vi-VN')

export default function ProfileOverview({userId,level,xp,completed,streak,badges,onBadges,onCourses,onWardrobe}:{
 userId:string
 level:{level:number;current:number;required:number}
 xp:number
 completed:number
 streak?:number
 badges:Badge[]
 onBadges:()=>void
 onCourses:()=>void
 onWardrobe:()=>void
}){
 const [shop,setShop]=useState<ShopSnapshot>()
 const [bank,setBank]=useState<BankSnapshot>()
 useEffect(()=>{
  let controller:AbortController
  const reload=()=>{
   controller?.abort()
   controller=new AbortController()
   const {signal}=controller
   void fetch('/api/shop',{signal,cache:'no-store'}).then(response=>response.ok?response.json():null).then(data=>{if(data&&!signal.aborted)setShop(data)}).catch(()=>{})
   void fetch('/api/shop/pet-bank',{signal,cache:'no-store'}).then(response=>response.ok?response.json():null).then(data=>{if(data&&!signal.aborted)setBank(data)}).catch(()=>{})
  }
  const updateWallet=(event:Event)=>{
   const coins=(event as CustomEvent<{coins?:number}>).detail?.coins
   if(typeof coins==='number')setShop(previous=>({...previous,coins}))
  }
  reload()
  window.addEventListener('datalab-shop-changed',reload)
  window.addEventListener('datalab-garden-changed',updateWallet)
  return()=>{
   controller.abort()
   window.removeEventListener('datalab-shop-changed',reload)
   window.removeEventListener('datalab-garden-changed',updateWallet)
  }
 },[userId])
 const companion=shop?.companion
 const cards=shop?.collection
 const active=cards?.find(card=>card.id===companion?.cardId)
 const starter=cards?.find(card=>card.starter&&isDuaCharacter(card.species))
 const character=active&&isDuaCharacter(active.species)?active:starter
 const species=character?.species??(isDuaCharacter(companion?.species)?companion?.species:'data-starter-lime')
 const cardId=character?.id??companion?.cardId
 const earned=badges.filter(badge=>badge.value>=badge.goal)
 const jar=bank?.totals
 const stats=[
  {icon:BookOpen,label:'Bài học hoàn thành',value:format.format(completed)},
  {icon:Flame,label:'Chuỗi điểm danh',value:streak===undefined?'—':`${format.format(streak)} ngày`},
  {icon:Zap,label:'Tổng kinh nghiệm',value:format.format(xp)},
  {icon:Layers,label:'Thẻ sở hữu',value:cards===undefined?'—':format.format(cards.length)},
  {icon:Trophy,label:'Thành tựu',value:`${earned.length}/${badges.length}`},
 ]
 return <section className="profile-panel profile-social-card profile-overview" aria-label="Tổng quan hồ sơ">
  <div className="profile-overview-grid">
   <section className="profile-character-card" aria-labelledby="profile-character-title">
    <div className="profile-character-portrait">
     <span className="profile-character-level">Lv {level.level}</span>
     <div className="profile-character-art" aria-hidden="true">
      <CompanionArt species={species??'data-starter-lime'} outfit={cardId?companion?.outfits?.[cardId]:undefined}/>
     </div>
    </div>
    <h2 id="profile-character-title">Nhà thám hiểm dữ liệu</h2>
    <div className="profile-hero-progress">
     <progress value={level.current} max={level.required} aria-label={`Kinh nghiệm cấp ${level.level}: ${level.current}/${level.required} EXP`}/>
     <span>{level.current} / {level.required} EXP</span>
    </div>
    <button className="profile-edit-button" type="button" onClick={onWardrobe}><Shirt size={17} aria-hidden="true"/>Thay trang phục</button>
   </section>
   <div className="profile-overview-details">
    <section aria-labelledby="profile-stats-title">
     <h2 id="profile-stats-title">Chỉ số cá nhân</h2>
     <dl>{stats.map(({icon:Icon,label,value})=><div key={label}><dt><Icon size={19} aria-hidden="true"/>{label}</dt><dd>{value}</dd></div>)}</dl>
    </section>
    <section aria-labelledby="profile-assets-title">
     <h2 id="profile-assets-title">Tài sản</h2>
     <dl>
      <div><dt>Ví Dứa</dt><dd>{typeof shop?.coins==='number'?`${formatDua(shop.coins)} DUA`:'—'}</dd></div>
      <div><dt>Hũ Dứa</dt><dd>{jar?`${formatDua(jar.principal+jar.interest)} DUA`:'—'}</dd></div>
     </dl>
    </section>
   </div>
  </div>
  <section className="profile-overview-awards" aria-labelledby="profile-trophy-title">
   <header><h2 id="profile-trophy-title">Huy hiệu nổi bật</h2><span>{earned.length}/{badges.length} đã mở khóa</span></header>
   {earned.length>0?<ul>{earned.map(badge=><li className={`badge-${badge.color}`} key={badge.name}>
    <ProfileBadgeArt icon={badge.icon} color={badge.color}/><strong>{badge.name}</strong>
   </li>)}</ul>:<p>Bạn chưa mở khóa huy hiệu nào.</p>}
   <div className="profile-overview-actions">
    <button type="button" className="profile-edit-button" onClick={onBadges}>Xem tất cả huy hiệu</button>
    <button type="button" className="profile-edit-button" onClick={onCourses}>Tiếp tục học</button>
   </div>
  </section>
 </section>
}
