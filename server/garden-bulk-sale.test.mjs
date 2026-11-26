import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createGarden,gardenCatalog} from './garden.mjs'
test('bulk sale sells exactly confirmed adult pets, retains babies, credits once and rejects stale or foreign IDs atomically',()=>{
 const store=createStore(':memory:')
 try{
  const owner=store.signIn({sub:'bulk-owner',email:'bulk@test.example',email_verified:true},86400000).user
  const other=store.signIn({sub:'bulk-other',email:'other-bulk@test.example',email_verified:true},86400000).user
  const garden=createGarden(store.db,{}),now=Date.now(),species=gardenCatalog.animals.find(a=>a.id==='chicken')
  let state=garden.sync(owner.id,now);state.coins=1000000
  store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),owner.id)
  const buy=time=>{state=garden.action(owner.id,{type:'buy-animal',animal:'chicken',catalogVersion:2,version:state.version},time);return state.pets.at(-1).id}
  const a=buy(now),b=buy(now),baby=buy(now+species.durationSeconds*1000-1),ready=now+species.durationSeconds*1000
  const start=garden.sync(owner.id,ready),version=start.version,coins=start.coins
  assert.throws(()=>garden.action(owner.id,{type:'sell-all-animals',pets:[a,baby],catalogVersion:2,version},ready),/chưa trưởng thành/)
  assert.equal(garden.sync(owner.id,ready).coins,coins);assert.equal(garden.sync(owner.id,ready).pets.length,3)
  const foreign=garden.sync(other.id,ready);assert.throws(()=>garden.action(other.id,{type:'sell-all-animals',pets:[a],catalogVersion:2,version:foreign.version},ready),/Không tìm thấy/)
  assert.throws(()=>garden.action(owner.id,{type:'sell-all-animals',pets:[a,a],catalogVersion:2,version},ready),/không hợp lệ/)
  state=garden.action(owner.id,{type:'sell-all-animals',pets:[a,b],catalogVersion:2,version},ready)
  assert.equal(state.coins,coins+species.sellCoins*2);assert.deepEqual(state.pets.map(p=>p.id),[baby]);assert.equal(state.animals.chicken,1)
  assert.throws(()=>garden.action(owner.id,{type:'sell-all-animals',pets:[a,b],catalogVersion:2,version},ready),/thay đổi/)
 }finally{store.close()}
})
