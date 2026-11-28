import {useEffect,useState} from 'react'
import {isDuaCharacter,wornPieces,type OutfitSlot} from '../shared/data-outfits.mjs'
import CompanionArt from './CompanionArt'
import UserAvatar from './UserAvatar'
import type {Companion} from './LearningCompanion'
import {useAuth} from './authState'
import catalog from './blindBoxCatalog.json'
import outfits from './duaStarterCatalog.json'

type Product={id:string;name:string;kind:string}
type Card={id:string;species:string;starter?:boolean}
type Snapshot={products?:Product[];orders?:{productId:string;expiresAt?:number|null}[];collection?:Card[];companion?:Companion|null;frame?:string|null;background?:string|null}
type EquipBody={cardId:string;slot:OutfitSlot;outfit:string|null}|{cardId:string;outfitSet:string}|{frame:string|null}|{background:string|null}

const catalogBySpecies=new Map(catalog.map(item=>[item.id,item]))
const starterBySpecies=new Map(outfits.starters.map(item=>[item.id,item.name]))
const piecesById=new Map(outfits.outfits.map(item=>[item.id,item]))
const setPieces=new Map<string,(typeof outfits.outfits)[number][]>()
for(const piece of outfits.outfits){
 if(!piece.set)continue
 const pieces=setPieces.get(piece.set)??[]
 pieces.push(piece)
 setPieces.set(piece.set,pieces)
}
const rarities=['Thẻ thường','Thẻ hiếm','Secret'] as const
type Rarity=(typeof rarities)[number]
const quantity=new Intl.NumberFormat('vi-VN')

function cardName(species:string){
 return catalogBySpecies.get(species)?.name??starterBySpecies.get(species)??'Dứa'
}

function rarity(species:string):Rarity {
 const card=catalogBySpecies.get(species)
 return card?.secret?'Secret':(card?.chance??14)<14?'Thẻ hiếm':'Thẻ thường'
}

export default function ProfileInventory({view}:{view:'wardrobe'|'collection'}){
 const {user,refresh}=useAuth()
 const [data,setData]=useState<Snapshot>()
 const [error,setError]=useState('')
 const [version,setVersion]=useState(0)
 const [busy,setBusy]=useState(false)
 const [filter,setFilter]=useState<Rarity>('Thẻ thường')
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
 const grouped=new Map<string,number>()
 const totals:Record<Rarity,number>={'Thẻ thường':0,'Thẻ hiếm':0,Secret:0}
 const characters:Card[]=[]
 const defaultSpecies=new Set<string>()
 const companion=data?.companion
 for(const card of cards){
  grouped.set(card.species,(grouped.get(card.species)??0)+1)
  totals[rarity(card.species)]++
  if(!isDuaCharacter(card.species))continue
  // Keep equipped or customized copies individually selectable.
  if(card.id===companion?.cardId||companion?.outfits?.[card.id])characters.push(card)
  else if(!defaultSpecies.has(card.species)){
   defaultSpecies.add(card.species)
   characters.push(card)
  }
 }
 const character=characters.find(card=>card.id===chosen)??characters.find(card=>card.id===companion?.cardId)??characters[0]
 const active=wornPieces(character?companion?.outfits?.[character.id]:undefined)
 const owned=new Set((data?.orders??[]).filter(order=>order.expiresAt==null||order.expiresAt>Date.now()).map(order=>order.productId))
 const products=(data?.products??[]).filter(product=>owned.has(product.id))
 const ownedPieces=outfits.outfits.filter(piece=>!piece.set&&owned.has(piece.id))
 const sections=[
  {label:'Ảnh bìa',items:products.filter(product=>product.kind==='background')},
  {label:'Khung avatar',items:products.filter(product=>product.kind==='frame')},
  {label:'Áo quần',items:ownedPieces.filter(piece=>piece.slot==='top'||piece.slot==='bottom').map(piece=>({...piece,kind:'outfit'}))},
  {label:'Phụ kiện',items:ownedPieces.filter(piece=>piece.slot==='accessory'||piece.slot==='hair').map(piece=>({...piece,kind:'outfit'}))},
 ]
 const visibleCards=[...grouped].filter(([species])=>rarity(species)===filter)

 async function equip(body:EquipBody){
  setBusy(true);setError('')
  try{
   const response=await fetch('/api/shop/equip',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
   const value=await response.json()
   if(!response.ok)throw new Error(value.error??'Chưa trang bị được vật phẩm.')
   setData(value)
   window.dispatchEvent(new Event('datalab-shop-changed'))
   if('frame' in body||'background' in body)await refresh()
  }catch(error){setError(error instanceof Error?error.message:'Chưa trang bị được vật phẩm.')}
  finally{setBusy(false)}
 }

 const optionCounts=new Map<string,number>()
 const characterPreview=character&&<div className="profile-wardrobe-preview">
  <CompanionArt species={character.species} outfit={active} animated={false}/>
  <label>Nhân vật <select value={character.id} onChange={event=>setChosen(event.target.value)} disabled={busy}>
   {characters.map(card=>{
    const index=(optionCounts.get(card.species)??0)+1
    optionCounts.set(card.species,index)
    return <option key={card.id} value={card.id}>{cardName(card.species)}{index>1?` · thẻ ${index}`:''}</option>
   })}
  </select></label>
 </div>

 return <section className="profile-panel profile-social-card profile-inventory" aria-label={view==='wardrobe'?'Tủ đồ':'Bộ sưu tập'}>
  <h2>{view==='wardrobe'?'Tủ đồ':'Bộ sưu tập'}</h2>
  {error&&<p role="alert">{error} {!data&&<button type="button" onClick={()=>{setError('');setVersion(n=>n+1)}}>Thử lại</button>}</p>}
  {!data&&!error&&<p role="status">Đang tải…</p>}
  {data&&view==='wardrobe'&&<>
   {sections.map(({label,items},index)=><section key={label}>
    <h3>{label}</h3>
    {index===2&&characterPreview}
    {items.length?<ul className="profile-inventory-items">{items.map(product=>{
     const piece=piecesById.get(product.id)
     const equipped=piece?active[piece.slot as OutfitSlot]===product.id:product.id===(product.kind==='frame'?data.frame:data.background)
     const target=equipped?null:product.id
     return <li key={product.id}>
      {product.kind==='frame'&&<UserAvatar image={user?.image} name={user?.name??'Bạn'} frame={product.id} className="profile-inventory-avatar"/>}
      {product.kind==='background'&&<div className="profile-inventory-cover" data-profile-background={product.id} aria-hidden="true"/>}
      <strong>{product.name}</strong>
      <button className="profile-edit-button" type="button" disabled={busy||Boolean(piece&&!character)} aria-pressed={equipped}
       onClick={()=>{if(piece){if(character)void equip({cardId:character.id,slot:piece.slot as OutfitSlot,outfit:target})}else void equip(product.kind==='frame'?{frame:target}:{background:target})}}>
       {equipped?'Tháo':'Trang bị'}
      </button>
     </li>
    })}</ul>:<p>Chưa có vật phẩm.</p>}
   </section>)}
   <a className="profile-edit-button" href="/shop?tab=outfit">Mở Tiệm Dứa</a>
  </>}
  {data&&view==='collection'&&<>
   <div className="profile-journey-views" role="group" aria-label="Độ hiếm của thẻ">
    {rarities.map(label=><button key={label} type="button" aria-pressed={filter===label} onClick={()=>setFilter(label)}>{label} · {quantity.format(totals[label])}</button>)}
   </div>
   {visibleCards.some(([species])=>setPieces.has(species))&&characterPreview}
   {visibleCards.length>0?<ul className="profile-inventory-items">{visibleCards.map(([species,count])=>{
    const pieces=setPieces.get(species)
    const equipped=pieces?.every(piece=>active[piece.slot as OutfitSlot]===piece.id)
    return <li key={species}>
     {count>1&&<span className="profile-inventory-count" aria-label={`${quantity.format(count)} thẻ`}>×{quantity.format(count)}</span>}
     <CompanionArt species={species} animated={false}/>
     <strong>{cardName(species)}</strong>
     {pieces&&character&&<button className="profile-edit-button" type="button" disabled={busy||equipped}
      aria-label={equipped?`Đang mặc bộ ${cardName(species)}`:`Trang bị bộ ${cardName(species)} cho ${cardName(character.species)}`}
      onClick={()=>void equip({cardId:character.id,outfitSet:species})}>{equipped?'Đang mặc':'Trang bị bộ'}</button>}
    </li>
   })}</ul>:<p>Bạn chưa sở hữu thẻ nào thuộc nhóm này.</p>}
  </>}
 </section>
}
