import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createGarden,gardenCatalog} from './garden.mjs'
const ids=['tulip','lavender','hydrangea','peony','lotus']
test('five long-growing flowers support purchase, offline growth and one-time harvest',()=>{
 const store=createStore(':memory:')
 try{
  const user=store.signIn({sub:'long-flowers',email:'flowers@test.local',email_verified:true},60000).user
  let state=store.garden(user.id)
  state.coins=500000000
  // Simulate an older garden without the new seed keys.
  for(const id of ids)delete state.seeds[id]
  store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),user.id)
  const garden=createGarden(store.db,{});let now=Date.now(),expectedCoins=500000000,lastDuration=2700
  state=garden.sync(user.id,now)
  for(const id of ids){
   const flower=gardenCatalog.flowers.find(f=>f.id===id)
   assert.ok(flower.durationSeconds>lastDuration);lastDuration=flower.durationSeconds
   assert.equal(state.seeds[id],0);assert.equal(flower.rare,false)
   state=garden.action(user.id,{type:'buy-seed',flower:id,catalogVersion:2,version:state.version},now)
   expectedCoins-=flower.price;assert.equal(state.coins,expectedCoins);assert.equal(state.seeds[id],1)
   state=garden.action(user.id,{type:'plant',flower:id,plot:0,catalogVersion:2,version:state.version},now)
   assert.equal(state.seeds[id],0)
   const ready=now+flower.durationSeconds*1000
   state=garden.sync(user.id,now+flower.durationSeconds*500)
   assert.ok(state.plots[0].growth>0&&state.plots[0].growth<flower.growth)
   assert.throws(()=>garden.action(user.id,{type:'harvest',plot:0,catalogVersion:2,version:state.version},ready-1),/chưa nở/)
   state=garden.sync(user.id,ready)
   assert.equal(state.plots[0].growth,flower.growth)
   state=garden.action(user.id,{type:'harvest',plot:0,catalogVersion:2,version:state.version},ready)
   expectedCoins+=flower.coins;assert.equal(state.coins,expectedCoins);assert.equal(state.plots[0],null)
   assert.throws(()=>garden.action(user.id,{type:'harvest',plot:0,catalogVersion:2,version:state.version},ready),/gieo hạt/)
   now=ready+1000
  }
  assert.equal(state.harvested,5);assert.equal(state.xp,0)
  assert.equal(state.seeds.daisy,3)
 }finally{store.close()}
})
