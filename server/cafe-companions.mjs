import {isDuaCharacter} from '../shared/data-outfits.mjs'
import {blindBoxCatalog,cafeCompanionSlot} from './blind-box.mjs'

export function createCafeCompanions(db){
 const names=new Map(blindBoxCatalog.map(card=>[card.id,card.name]))
 const activeCompanion=db.prepare('SELECT state FROM learning_companions WHERE user_id=?')
 const starter=db.prepare('SELECT id,species FROM starter_pets WHERE user_id=?')
 const lastPull=db.prepare(`SELECT id,species FROM blind_box_pulls
  WHERE user_id=? AND (species LIKE 'data-%' OR species LIKE 'noel-%' OR species LIKE 'dream-%' OR species LIKE 'fallen-%' OR species LIKE 'choice-%')=?
  ORDER BY created_at DESC,rowid DESC LIMIT 1`)
 const defaultDua={species:'data-starter-lime',name:'Dứa'}

 return (user,{requireActive=true,showDefault=true}={})=>{
  const row=activeCompanion.get(user.id),state=row?JSON.parse(row.state):null
  if(requireActive&&!state?.species)throw Object.assign(Error('Bạn cần một thú đã nở để vào sân chơi.'),{status:409,code:'NEEDS_PET'})

  function dressed(figure){
   if(!figure?.species)return null
   const {species}=figure
   const name=species==='sprout'?'Mầm Nhỏ':isDuaCharacter(species)?'Dứa':figure.name??names.get(species)??'Bạn nhỏ'
   return {species,name,outfit:state?.outfits?.[figure.cardId??figure.id]}
  }
  const active=dressed(state)
  const slot=cafeCompanionSlot(state?.species)
  const savedCharacter=isDuaCharacter(state?.cafeCharacter?.species)?dressed(state.cafeCharacter):null
  const savedFollower=state?.cafePet?.species&&!isDuaCharacter(state.cafePet.species)?dressed(state.cafePet):null
  return {
   active,
   character:slot==='cafeCharacter'?active:savedCharacter??dressed(lastPull.get(user.id,1))??dressed(starter.get(user.id))??(showDefault?defaultDua:null),
   follower:slot==='cafePet'?active:savedFollower??dressed(lastPull.get(user.id,0))
  }
 }
}
