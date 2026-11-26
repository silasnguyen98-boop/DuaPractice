import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createPetRoom} from './pet-room.mjs'
test('starter is free, permanent, claimed once, selectable and admits owner to cafe',()=>{
 const s=createStore(':memory:'),room=createPetRoom(s.db);try{
 const {user}=s.signIn({sub:'starter',name:'New friend',email:'starter@test.local',email_verified:true},86400000)
 const before=s.shop.snapshot(user),first=s.shop.claimStarter(user),again=s.shop.claimStarter(user)
 assert.equal(first.companion.species,'sprout');assert.equal(first.companion.name,'Mầm Nhỏ');assert.equal(first.coins,before.coins)
 assert.equal(first.collection.length,1);assert.equal(again.collection.length,1);assert.equal(first.companion.cardId,again.companion.cardId)
 assert.equal(s.db.prepare('SELECT COUNT(*) n FROM blind_box_pulls').get().n,0)
 assert.equal(s.shop.petBankSnapshot(user).pets[0].name,'Mầm Nhỏ')
 s.shop.careCompanion(user,{action:'select',cardId:first.companion.cardId});assert.equal(room.snapshot(user).pet.species,'sprout')
 }finally{room.close();s.close()}
})
test('claim does not replace existing pet; disabled accounts cannot claim',()=>{
 const s=createStore(':memory:');try{
 const {user}=s.signIn({sub:'existing',name:'Existing',email:'existing@test.local',email_verified:true},86400000)
 s.db.prepare('INSERT INTO learning_companions VALUES(?,?)').run(user.id,JSON.stringify({name:'My cat',species:'cat',careDays:3}))
 assert.equal(s.shop.claimStarter(user).companion.name,'My cat')
 s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(user.id)
 assert.throws(()=>s.shop.claimStarter(user),e=>e.status===403)
 }finally{s.close()}
})

test('choosing either Data starter is free and clothing follows the owned card into the café', () => {
 const store=createStore(':memory:'),room=createPetRoom(store.db)
 try {
  for(const [index,species] of ['data-starter-lime','data-starter-sky'].entries()) {
   const {user}=store.signIn({sub:species,name:species,email:species+'@starter.test',email_verified:true},86400000)
   const initial=store.shop.snapshot(user)
   assert.throws(()=>store.shop.claimStarter(user,{species:'data-sql'}),{status:400})
   const selection=store.shop.claimStarter(user,{species})
   const cardId=selection.companion.cardId
   assert.equal(selection.companion.species,species)
   assert.equal(selection.coins,initial.coins)
   assert.equal(selection.collection.length,1)
   assert.equal(store.shop.claimStarter(user,{species:index?'data-starter-lime':'data-starter-sky'}).collection[0].id,cardId)
   assert.equal(room.snapshot(user).pet.species,species)
   assert.equal(store.shop.petBankSnapshot(user).pets[0].name,selection.companion.name)

   const item=selection.products.find(product=>product.kind==='outfit')
   assert.throws(()=>store.shop.equip(user,{cardId,outfit:item.id}),{status:400})
   const garden=store.garden(user.id)
   store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify({...garden,coins:item.price+1000000}),user.id)
   const purchase=store.shop.buy(user,{productId:item.id,expectedPrice:item.price})
   assert.equal(purchase.coins,1000000)
   assert.equal(purchase.companion.outfits[cardId].top,item.id)
   assert.throws(()=>store.shop.buy(user,{productId:item.id,expectedPrice:item.price}),{status:409})
   assert.throws(()=>store.shop.equip(user,{cardId:'other-card',outfit:item.id}),{status:409})
   const bottom=selection.products.find(product=>product.slot==='bottom')
   const accessory=selection.products.find(product=>product.slot==='accessory')
   store.shop.buy(user,{productId:bottom.id,expectedPrice:bottom.price,cardId})
   store.shop.buy(user,{productId:accessory.id,expectedPrice:accessory.price,cardId})
   const hair=selection.products.find(product=>product.slot==='hair')
   store.shop.buy(user,{productId:hair.id,expectedPrice:hair.price,cardId})
   store.shop.careCompanion(user,{action:'select',cardId})
   assert.deepEqual(room.snapshot(user).pet.outfit,{top:item.id,bottom:bottom.id,accessory:accessory.id,hair:hair.id})
   store.shop.equip(user,{cardId,outfit:null,slot:'hair'})
   assert.deepEqual(room.snapshot(user).pet.outfit,{top:item.id,bottom:bottom.id,accessory:accessory.id})
   store.shop.equip(user,{cardId,outfit:null,slot:'bottom'})
   assert.deepEqual(room.snapshot(user).pet.outfit,{top:item.id,accessory:accessory.id})
   store.db.prepare("UPDATE learning_companions SET state=json_set(state, '$.outfits', json(?)) WHERE user_id=?").run(JSON.stringify({[cardId]:item.id}),user.id)
   store.shop.equip(user,{cardId,outfit:bottom.id})
   assert.deepEqual(room.snapshot(user).pet.outfit,{top:item.id,bottom:bottom.id})
  }
  assert.equal(store.db.prepare('SELECT COUNT(*) n FROM blind_box_pulls').get().n,0)
 } finally {room.close();store.close()}
})

test('automatic starter grants are free, idempotent across features, and preserve an existing active pet',()=>{
 const s=createStore(':memory:')
 try{
  const sign=id=>s.signIn({sub:id,email:id+'@example.test',name:id,email_verified:true},86400000).user
  const fresh=sign('auto-starter-new')
  const before=s.shop.snapshot(fresh)
  const gift=s.shop.claimStarter(fresh,{feature:'garden'})
  assert.equal(gift.companion.species,'data-starter-lime')
  assert.equal(gift.companion.name,'Dứa')
  assert.equal(gift.coins,before.coins)
  assert.equal(s.shop.claimStarter(fresh,{feature:'cafe'}).collection[0].id,gift.collection[0].id)
  assert.equal(s.shop.claimStarter(fresh,{feature:'bank'}).collection.length,1)
  assert.equal(s.shop.claimStarter(fresh,{feature:'outfit'}).collection.length,1)

  const returning=sign('auto-starter-returning')
  const existing={species:'cat',name:'Mèo của bạn'}
  s.db.prepare('INSERT INTO learning_companions(user_id,state) VALUES(?,?)').run(returning.id,JSON.stringify(existing))
  assert.equal(s.shop.claimStarter(returning,{feature:'bank'}).collection.length,0)
  assert.equal(s.shop.claimStarter(returning,{feature:'cafe'}).collection.length,0)
  assert.deepEqual(s.shop.claimStarter(returning,{feature:'garden'}).companion,existing)
  const fitting=s.shop.claimStarter(returning,{feature:'outfit'})
  assert.deepEqual(fitting.companion,existing)
  assert.equal(fitting.collection[0].species,'data-starter-lime')
  const dreamer=sign('auto-starter-dreamer')
  s.db.prepare('INSERT INTO blind_box_pulls(id,user_id,request_id,species,price,created_at) VALUES(?,?,?,?,?,?)')
   .run('dreamer-style',dreamer.id,'existing-dreamer-style','dream-moon',5000000,Date.now())
  assert.equal(s.shop.claimStarter(dreamer,{feature:'outfit'}).collection.length,1)
  assert.equal(s.shop.claimStarter(dreamer,{species:'data-starter-lime'}).collection.length,1)
  assert.equal(s.shop.claimStarter(dreamer,{feature:'garden'}).companion.name,'Dứa')
 }finally{s.close()}
})
