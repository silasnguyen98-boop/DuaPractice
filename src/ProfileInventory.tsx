import {useEffect,useState} from 'react'
import {isDuaCharacter,wornPieces} from '../shared/data-outfits.mjs'
import CompanionArt from './CompanionArt'
import UserAvatar from './UserAvatar'
import type {Companion} from './LearningCompanion'
import {useAuth} from './authState'
import catalog from './blindBoxCatalog.json'
import outfits from './duaStarterCatalog.json'

type Product={id:string;name:string;kind:string}
type Card={id:string;species:string;starter?:boolean}
type Snapshot={products?:Product[];orders?:{productId:string;expiresAt?:number|null}[];unlockedOutfits?:string[];collection?:Card[];companion?:Companion|null;frame?:string|null;background?:string|null}
const groups=['Trang phục','Phụ kiện','Khung avatar','Ảnh bìa'] as const
const rarities=['Thẻ thường','Thẻ hiếm','Secret'] as const
const cardInfo=(card:Card)=>catalog.find(item=>item.id===card.species)
const rarity=(card:Card)=>cardInfo(card)?.secret?'Secret':(cardInfo(card)?.chance??14)<14?'Thẻ hiếm':'Thẻ thường'

export default function ProfileInventory({view}:{view:'wardrobe'|'collection'}){
 const {user,refresh}=useAuth()
 const [data,setData]=useState<Snapshot>()
 const [error,setError]=useState('')
 const [version,setVersion]=useState(0)
 const [busy,setBusy]=useState(false)
 const [filter,setFilter]=useState<(typeof rarities)[number]>('Thẻ thường')
 const [chosen,setChosen]=useState('')
 useEffect(()=>{
  const controller=new AbortController()
  void fetch('/api/shop',{signal:controller.signal,cache:'no-store'}).then(async response=>{
   if(!response.ok)throw new Error('Chưa tải được đồ của bạn.')
   return response.json() as Promise<Snapshot>
  }).then(value=>{if(!controller.signal.aborted){setData(value);setError('')}}).catch(()=>{if(!controller.signal.aborted)setError('Chưa tải được đồ của bạn.')})
  return()=>controller.abort()
 },[version])
 const cards=data?.collection??[]
 const characters=cards.filter(card=>isDuaCharacter(card.species))
 const character=characters.find(card=>card.id===chosen)??characters.find(card=>card.id===data?.companion?.cardId)??characters[0]
 const active=wornPieces(character?data?.companion?.outfits?.[character.id]:undefined)
 const owned=new Set([...(data?.orders??[]).filter(order=>!order.expiresAt||order.expiresAt>Date.now()).map(order=>order.productId),...(data?.unlockedOutfits??[])])
 const products=new Map((data?.products??[]).filter(product=>owned.has(product.id)).map(product=>[product.id,product]))
 for(const item of outfits.outfits)if(owned.has(item.id))products.set(item.id,{id:item.id,name:item.name,kind:'outfit'})
 const equip=async(product:Product)=>{
  const item=outfits.outfits.find(piece=>piece.id===product.id)
  if(product.kind==='outfit'&&(!character||!item))return
  const body=product.kind==='outfit'&&item?{cardId:character?.id,slot:item.slot,outfit:active[item.slot as keyof typeof active]===product.id?null:product.id}
   :product.kind==='frame'?{frame:data?.frame===product.id?null:product.id}:{background:data?.background===product.id?null:product.id}
  setBusy(true);setError('')
  try{
   const response=await fetch('/api/shop/equip',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
   const value=await response.json()
   if(!response.ok)throw new Error(value.error??'Chưa trang bị được vật phẩm.')
   setData(value)
   window.dispatchEvent(new Event('datalab-shop-changed'))
   if(product.kind!=='outfit')await refresh()
  }catch(error){setError(error instanceof Error?error.message:'Chưa trang bị được vật phẩm.')}
  finally{setBusy(false)}
 }
 return <section className="profile-panel profile-social-card profile-inventory" aria-label={view==='wardrobe'?'Tủ đồ':'Bộ sưu tập'}>
  <h2>{view==='wardrobe'?'Tủ đồ':'Bộ sưu tập'}</h2>
  {error&&<p role="alert">{error} {!data&&<button type="button" onClick={()=>{setError('');setVersion(n=>n+1)}}>Thử lại</button>}</p>}
  {!data&&!error&&<p role="status">Đang tải…</p>}
  {data&&view==='wardrobe'&&<>
   {character&&<div className="profile-wardrobe-preview">
    <CompanionArt species={character.species} outfit={active} animated={false}/>
    <label>Nhân vật <select value={character.id} onChange={event=>setChosen(event.target.value)} disabled={busy}>{characters.map(card=><option key={card.id} value={card.id}>{cardInfo(card)?.name??outfits.starters.find(item=>item.id===card.species)?.name??'Dứa'}</option>)}</select></label>
   </div>}
   {groups.map(group=>{
    const items=[...products.values()].filter(product=>{
     if(group==='Khung avatar')return product.kind==='frame'
     if(group==='Ảnh bìa')return product.kind==='background'
     const slot=outfits.outfits.find(item=>item.id===product.id)?.slot
     return product.kind==='outfit'&&(group==='Phụ kiện'?slot==='accessory'||slot==='hair':slot==='top'||slot==='bottom')
    })
    return <section key={group}><h3>{group}</h3>{items.length?<ul className="profile-inventory-items">{items.map(product=>{
     const equipped=product.kind==='outfit'?Object.values(active).includes(product.id):product.id===(product.kind==='frame'?data.frame:data.background)
     return <li key={product.id}>
      {product.kind==='frame'&&<UserAvatar image={user?.image} name={user?.name??'Bạn'} frame={product.id} className="profile-inventory-avatar"/>}
      {product.kind==='background'&&<div className="profile-inventory-cover" data-profile-background={product.id} aria-hidden="true"/>}
      <strong>{product.name}</strong><button className="profile-edit-button" type="button" disabled={busy||product.kind==='outfit'&&!character} aria-pressed={equipped} onClick={()=>void equip(product)}>{equipped?'Tháo':'Trang bị'}</button>
     </li>
    })}</ul>:<p>Chưa có vật phẩm.</p>}</section>
   })}
   <a className="profile-edit-button" href="/shop?tab=outfit">Mở Tiệm Dứa</a>
  </>}
  {data&&view==='collection'&&<>
   <div className="profile-journey-views" role="group" aria-label="Độ hiếm của thẻ">{rarities.map(label=><button key={label} type="button" aria-pressed={filter===label} onClick={()=>setFilter(label)}>{label} · {cards.filter(card=>rarity(card)===label).length}</button>)}</div>
   {cards.some(card=>rarity(card)===filter)?<ul className="profile-inventory-items">{cards.filter(card=>rarity(card)===filter).map(card=><li key={card.id}><CompanionArt species={card.species} animated={false}/><strong>{cardInfo(card)?.name??outfits.starters.find(item=>item.id===card.species)?.name??'Dứa'}</strong></li>)}</ul>:<p>Bạn chưa sở hữu thẻ nào thuộc nhóm này.</p>}
  </>}
 </section>
}
