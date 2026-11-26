import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore} from './store.mjs'
function user(store,sub){return store.signIn({sub,email:`${sub}@test.local`,email_verified:true},60000).user}
function fund(store,id,coins){const state=store.garden(id);state.coins=coins;store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),id);store.db.prepare('INSERT INTO garden_coin_events VALUES(?,?,?,?)').run(id,'test-funds',coins,Date.now())}
function act(store,id,body){return store.gardenAction(id,{...body,catalogVersion:2,version:store.garden(id).version})}
test('animals spend DUA, persist separately from flowers, preserve earned ranking, and reject replays or invalid purchases',()=>{
 const dir=mkdtempSync(join(tmpdir(),'dua-animals-')),path=join(dir,'garden.sqlite')
 let store=createStore(path)
 try{
  const owner=user(store,'owner'),other=user(store,'other');fund(store,owner.id,15000)
  const version=store.garden(owner.id).version
  let state=store.gardenAction(owner.id,{type:'buy-animal',animal:'chicken',catalogVersion:2,version})
  assert.equal(state.coins,10000);assert.deepEqual(state.animals,{chicken:1})
  assert.throws(()=>store.gardenAction(owner.id,{type:'buy-animal',animal:'chicken',catalogVersion:2,version}),/thay đổi/)
  state=act(store,owner.id,{type:'buy-animal',animal:'chicken'})
  assert.equal(state.coins,5000);assert.equal(state.animals.chicken,2)
  assert.throws(()=>act(store,owner.id,{type:'buy-animal',animal:'cow'}),/Chưa đủ/)
  assert.throws(()=>act(store,owner.id,{type:'buy-animal',animal:'dragon'}),/không hợp lệ/)
  assert.equal(store.leaderboard(owner.id).currentUser.points,0)
  assert.equal(store.garden(owner.id).plots.length,3)
  assert.deepEqual(store.garden(other.id).animals,{})
  store.close();store=createStore(path)
  assert.equal(store.garden(owner.id).animals.chicken,2)
  assert.equal(store.garden(owner.id).coins,5000)
 }finally{store.close();rmSync(dir,{recursive:true,force:true})}
})
test('40 plots and 16 animal places have independent server-enforced limits',()=>{
 const store=createStore(':memory:')
 try{
  const owner=user(store,'large-farm');fund(store,owner.id,1000000)
  for(let i=3;i<40;i++)act(store,owner.id,{type:'expand'})
  assert.equal(store.garden(owner.id).plots.length,40)
  const coins=store.garden(owner.id).coins
  assert.throws(()=>act(store,owner.id,{type:'expand'}),/40 ô đất/)
  assert.equal(store.garden(owner.id).coins,coins)
  for(let i=0;i<16;i++)act(store,owner.id,{type:'buy-animal',animal:'chicken'})
  assert.equal(store.garden(owner.id).animals.chicken,16)
  const after=store.garden(owner.id).coins
  assert.throws(()=>act(store,owner.id,{type:'buy-animal',animal:'rabbit'}),/đủ 16 động vật/)
  assert.equal(store.garden(owner.id).coins,after)
  assert.equal(store.garden(owner.id).plots.length,40)
 }finally{store.close()}
})

test('each pet grows offline, sells only at maturity once, and records earnings without XP',async()=>{
 const {createGarden,gardenCatalog}=await import('./garden.mjs')
 const store=createStore(':memory:')
 try{
  const owner=user(store,'breeder'),other=user(store,'visitor');fund(store,owner.id,1000000)
  const garden=createGarden(store.db,{}),now=Date.now(),chicken=gardenCatalog.animals.find(item=>item.id==='chicken')
  let state=garden.sync(owner.id,now)
  state=garden.action(owner.id,{type:'buy-animal',animal:'chicken',catalogVersion:2,version:state.version},now)
  const first=state.pets[0]
  assert.equal(first.bornAt,now);assert.equal(state.coins,1000000-chicken.price)
  state=garden.action(owner.id,{type:'buy-animal',animal:'chicken',catalogVersion:2,version:state.version},now+60000)
  const second=state.pets[1]
  assert.notEqual(first.id,second.id)
  const readyAt=now+chicken.durationSeconds*1000
  assert.throws(()=>garden.action(owner.id,{type:'sell-animal',pet:first.id,catalogVersion:2,version:state.version},readyAt-1),/chưa trưởng thành/)
  assert.equal(garden.sync(owner.id,readyAt).pets.length,2)
  let foreign=garden.sync(other.id,readyAt)
  assert.throws(()=>garden.action(other.id,{type:'sell-animal',pet:first.id,catalogVersion:2,version:foreign.version},readyAt),/Không tìm thấy/)
  state=garden.sync(owner.id,readyAt)
  const version=state.version
  state=garden.action(owner.id,{type:'sell-animal',pet:first.id,catalogVersion:2,version},readyAt)
  assert.equal(state.coins,1000000-chicken.price*2+chicken.sellCoins);assert.equal(state.animals.chicken,1)
  assert.deepEqual(state.pets.map(pet=>pet.id),[second.id]);assert.equal(state.xp,0)
  assert.throws(()=>garden.action(owner.id,{type:'sell-animal',pet:first.id,catalogVersion:2,version},readyAt),/thay đổi/)
  assert.throws(()=>garden.action(owner.id,{type:'sell-animal',pet:first.id,catalogVersion:2,version:state.version},readyAt),/Không tìm thấy/)
  assert.throws(()=>garden.action(owner.id,{type:'sell-animal',pet:second.id,catalogVersion:2,version:state.version},readyAt),/chưa trưởng thành/)
  assert.equal(store.wealthLeaderboard(owner.id).currentUser.points,1000000+chicken.sellCoins)
  assert.match(state.history[0].label,/Bán Gà mái trưởng thành/)
 }finally{store.close()}
})

test('legacy animals receive stable identities and growth dates without losing ownership',async()=>{
 const {createGarden}=await import('./garden.mjs')
 const store=createStore(':memory:')
 try{
  const owner=user(store,'legacy-pets'),state=store.garden(owner.id)
  delete state.pets;state.animals={chicken:2,cow:1}
  store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),owner.id)
  const garden=createGarden(store.db,{}),now=Date.now(),migrated=garden.sync(owner.id,now)
  assert.equal(migrated.pets.length,3);assert.equal(new Set(migrated.pets.map(pet=>pet.id)).size,3)
  assert.ok(migrated.pets.every(pet=>pet.bornAt===now))
  assert.deepEqual(garden.sync(owner.id,now+60000).pets,migrated.pets)
  assert.deepEqual(migrated.animals,{chicken:2,cow:1})
 }finally{store.close()}
})

test('pond fish and new land species persist, share the animal cap and sell only once at maturity',async()=>{
 const {createGarden,gardenCatalog}=await import('./garden.mjs')
 const store=createStore(':memory:')
 try{
  const owner=user(store,'pond-owner');fund(store,owner.id,1000000)
  const garden=createGarden(store.db,{}),now=Date.now()
  let state=garden.sync(owner.id,now),expected=1000000
  for(const species of ['goldfish','koi','pig','sheep','cat']){
   const item=gardenCatalog.animals.find(a=>a.id===species)
   assert.equal(item.habitat,['goldfish','koi'].includes(species)?'pond':'land')
   state=garden.action(owner.id,{type:'buy-animal',animal:species,catalogVersion:2,version:state.version},now)
   expected-=item.price;assert.equal(state.coins,expected)
  }
  assert.equal(garden.sync(owner.id,now+1000).pets.length,5)
  const pet=state.pets.find(p=>p.species==='koi'),item=gardenCatalog.animals.find(a=>a.id==='koi'),ready=now+item.durationSeconds*1000
  assert.throws(()=>garden.action(owner.id,{type:'sell-animal',pet:pet.id,catalogVersion:2,version:state.version},ready-1),/chưa trưởng thành/)
  state=garden.sync(owner.id,ready)
  state=garden.action(owner.id,{type:'sell-animal',pet:pet.id,catalogVersion:2,version:state.version},ready)
  assert.equal(state.coins,expected+item.sellCoins);assert.equal(state.animals.koi,0)
  assert.throws(()=>garden.action(owner.id,{type:'sell-animal',pet:pet.id,catalogVersion:2,version:state.version},ready),/Không tìm thấy/)
  for(let i=state.pets.length;i<16;i++)state=garden.action(owner.id,{type:'buy-animal',animal:'goldfish',catalogVersion:2,version:state.version},ready)
  assert.throws(()=>garden.action(owner.id,{type:'buy-animal',animal:'cat',catalogVersion:2,version:state.version},ready),/đủ 16/)
 }finally{store.close()}
})

test('pet inventory repairs stale shop counts and purchases debit the persisted wallet once',()=>{
 const store=createStore(':memory:')
 try{
  const owner=user(store,'inventory-repair');fund(store,owner.id,1000000)
  let state=act(store,owner.id,{type:'buy-animal',animal:'cow'})
  const coins=state.coins,pet=state.pets[0]
  state.animals={cow:2,chicken:12}
  store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),owner.id)
  state=store.garden(owner.id)
  assert.deepEqual(state.animals,{cow:1})
  assert.deepEqual(state.pets,[pet]);assert.equal(state.coins,coins)
  const version=state.version
  state=store.gardenAction(owner.id,{type:'buy-animal',animal:'cow',catalogVersion:2,version})
  assert.equal(state.coins,coins-25000)
  assert.equal(state.animals.cow,2);assert.equal(state.pets.length,2)
  assert.throws(()=>store.gardenAction(owner.id,{type:'buy-animal',animal:'cow',catalogVersion:2,version}),/thay đổi/)
  assert.equal(store.garden(owner.id).coins,coins-25000)
  assert.equal(store.db.prepare('SELECT SUM(amount) AS balance FROM garden_coin_events WHERE user_id=?').get(owner.id).balance,coins-25000)
 }finally{store.close()}
})

test('garden snapshots expose authoritative time and enforce maturity at the exact server deadline',async()=>{
 const {createGarden,gardenCatalog}=await import('./garden.mjs')
 const store=createStore(':memory:')
 try{
  const owner=user(store,'server-clock');fund(store,owner.id,1000000)
  const garden=createGarden(store.db,{}),now=Date.now(),pig=gardenCatalog.animals.find(a=>a.id==='pig')
  let state=garden.sync(owner.id,now)
  assert.equal(state.serverTime,now)
  state=garden.action(owner.id,{type:'buy-animal',animal:'pig',catalogVersion:2,version:state.version},now)
  const pet=state.pets[0],deadline=now+pig.durationSeconds*1000
  assert.throws(()=>garden.action(owner.id,{type:'sell-animal',pet:pet.id,catalogVersion:2,version:state.version},deadline-1),/chưa trưởng thành/)
  assert.equal(garden.sync(owner.id,deadline-1).serverTime,deadline-1)
  const current=garden.sync(owner.id,deadline)
  const sold=garden.action(owner.id,{type:'sell-animal',pet:pet.id,catalogVersion:2,version:current.version},deadline)
  assert.equal(sold.pets.length,0);assert.equal(sold.coins,1000000-pig.price+pig.sellCoins)
  assert.equal(sold.serverTime,deadline)
 }finally{store.close()}
})

 test('snake grows on land and can be sold once after maturity',async()=>{
 const {createGarden,gardenCatalog}=await import('./garden.mjs'),store=createStore(':memory:')
 try{
  const owner=user(store,'snake-owner');fund(store,owner.id,1000000)
  const garden=createGarden(store.db,{}),now=Date.now(),item=gardenCatalog.animals.find(a=>a.id==='snake')
  assert.equal(item.habitat,'land')
  let state=garden.sync(owner.id,now)
  state=garden.action(owner.id,{type:'buy-animal',animal:'snake',catalogVersion:2,version:state.version},now)
  const pet=state.pets.find(p=>p.species==='snake'),ready=now+item.durationSeconds*1000
  assert.equal(state.coins,1000000-item.price)
  assert.equal(garden.sync(owner.id,now+1000).pets.find(p=>p.id===pet.id).species,'snake')
  assert.throws(()=>garden.action(owner.id,{type:'sell-animal',pet:pet.id,catalogVersion:2,version:state.version},ready-1),/chưa trưởng thành/)
  state=garden.sync(owner.id,ready)
  state=garden.action(owner.id,{type:'sell-animal',pet:pet.id,catalogVersion:2,version:state.version},ready)
  assert.equal(state.coins,1000000-item.price+item.sellCoins)
  assert.throws(()=>garden.action(owner.id,{type:'sell-animal',pet:pet.id,catalogVersion:2,version:state.version},ready),/Không tìm thấy/)
 }finally{store.close()}
})

test('new farmers choose one free welcome pet, persisted across reloads and rejected on replay',()=>{
 const dir=mkdtempSync(join(tmpdir(),'dua-welcome-')),path=join(dir,'garden.sqlite')
 let store=createStore(path)
 try{
  for(const species of ['cow','snake']){
   const owner=user(store,`welcome-${species}`),before=store.garden(owner.id)
   assert.equal(before.welcomeGift,'pending')
   assert.throws(()=>act(store,owner.id,{type:'claim-welcome-gift',animal:'chicken'}),/chọn một chú bò/)
   assert.equal(store.garden(owner.id).pets.length,0)
   const state=act(store,owner.id,{type:'claim-welcome-gift',animal:species})
   assert.equal(state.coins,before.coins)
   assert.equal(state.welcomeGift,species)
   assert.equal(state.pets.length,1)
   assert.equal(state.pets[0].species,species)
   assert.ok(Number.isFinite(state.pets[0].bornAt))
   assert.equal(state.animals[species],1)
   assert.equal(state.gardenPlots.meadow.pets[0].id,state.pets[0].id)
   assert.equal(state.history.filter(item=>item.event==='welcome-gift').length,1)
   assert.throws(()=>store.gardenAction(owner.id,{type:'claim-welcome-gift',animal:species,catalogVersion:2,version:before.version}),/thay đổi/)
   assert.throws(()=>act(store,owner.id,{type:'claim-welcome-gift',animal:species==='cow'?'snake':'cow'}),/đã nhận/)
   store.close();store=createStore(path)
   assert.equal(store.garden(owner.id).welcomeGift,species)
   assert.deepEqual(store.garden(owner.id).pets,state.pets)
  }
 }finally{store.close();rmSync(dir,{recursive:true,force:true})}
})

test('gardens created before the welcome feature can claim their gift exactly once',()=>{
 const store=createStore(':memory:')
 try{
  const owner=user(store,'old-farmer'),state=store.garden(owner.id)
  delete state.welcomeGift
  store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),owner.id)
  assert.equal(store.garden(owner.id).welcomeGift,'pending')
  const claimed=act(store,owner.id,{type:'claim-welcome-gift',animal:'cow'})
  assert.equal(claimed.pets.length,1)
  assert.equal(claimed.pets[0].species,'cow')
  assert.equal(store.garden(owner.id).welcomeGift,'cow')
  assert.throws(()=>act(store,owner.id,{type:'claim-welcome-gift',animal:'snake'}),/đã nhận/)
  assert.equal(store.garden(owner.id).pets.length,1)
 }finally{store.close()}
})
