import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {gardenCatalog} from './garden.mjs'
import {gardenBulkQuote,gardenBulkFee} from '../src/gardenBulk.mjs'
function setup(){const store=createStore(':memory:');const {user}=store.signIn({sub:'bulk-fees',email:'bulk@test.local',email_verified:true},60000);const state=store.garden(user.id);state.coins=100000;state.returnPolicyVersion=2;return {store,id:user.id,state,save(){store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),user.id)},request(type,flower){return {type,flower,version:state.version,catalogVersion:2,bulkQuote:gardenBulkQuote(state,gardenCatalog,type,flower)}}}}
test('plant all uses owned seeds on empty plots, charges rounded 5% atomically and rejects replay',()=>{
 const f=setup();try{
  f.state.plots=[null,{flower:'rose',growth:0,plantedAt:Date.now()},null,null];f.state.seeds.daisy=2;f.save()
  const body=f.request('plant-all','daisy'),after=f.store.gardenAction(f.id,body)
  assert.equal(body.bulkQuote.count,2);assert.equal(after.coins,f.state.coins-gardenBulkFee(2*gardenCatalog.flowers.find(x=>x.id==='daisy').price));assert.equal(after.seeds.daisy,0)
  assert.equal(after.plots[0].flower,'daisy');assert.equal(after.plots[1].flower,'rose');assert.equal(after.plots[2].flower,'daisy');assert.equal(after.plots[3],null)
  assert.throws(()=>f.store.gardenAction(f.id,body),/thay đổi/)
  assert.equal(f.store.garden(f.id).coins,after.coins)
 }finally{f.store.close()}
})
test('bulk planting refuses insufficient fees, altered quotes, locked seeds and other gardens without changing wallet or plants',()=>{
 const f=setup();try{
  f.state.coins=0;f.save();let body=f.request('plant-all','daisy')
  assert.throws(()=>f.store.gardenAction(f.id,body),/phí/)
  f.state.coins=100000;f.save();body=f.request('plant-all','daisy');body.bulkQuote.fee=0
  assert.throws(()=>f.store.gardenAction(f.id,body),/xác nhận/)
  assert.throws(()=>f.store.gardenAction(f.id,{...f.request('plant-all','daisy'),bulkQuote:undefined}),/xác nhận/)
  for(const flower of [gardenCatalog.flowers.find(x=>x.rare).id,gardenCatalog.flowers.find(x=>x.garden==='valley').id,'invalid'])assert.throws(()=>f.store.gardenAction(f.id,f.request('plant-all',flower)))
  const after=f.store.garden(f.id);assert.equal(after.coins,100000);assert.deepEqual(after.plots,f.state.plots);assert.equal(after.seeds.daisy,f.state.seeds.daisy)
 }finally{f.store.close()}
})
test('harvest fee uses actual promised payouts, only mature plants, and credits net to wallet and ledger',()=>{
 const f=setup();try{
  const flower=gardenCatalog.flowers.find(x=>x.id==='daisy');f.state.coins=0
  f.state.plots=[{flower:'daisy',growth:flower.growth,harvestCoins:123450},{flower:'rose',growth:0,plantedAt:Date.now()},null];f.save()
  const before=f.store.db.prepare('SELECT COALESCE(SUM(amount),0) n FROM garden_coin_events WHERE user_id=?').get(f.id).n
  const body=f.request('harvest-all'),after=f.store.gardenAction(f.id,body),net=123450-gardenBulkFee(123450)
  assert.equal(after.coins,net);assert.equal(after.harvested,f.state.harvested+1);assert.equal(after.plots[0],null);assert.equal(after.plots[1].flower,'rose')
  assert.equal(f.store.db.prepare('SELECT COALESCE(SUM(amount),0) n FROM garden_coin_events WHERE user_id=?').get(f.id).n-before,net)
 }finally{f.store.close()}
})
test('unconfirmed harvest cannot charge a fee, and single-plot actions remain free',()=>{
 const f=setup();try{
  const flower=gardenCatalog.flowers.find(x=>x.id==='daisy');f.state.plots=[{flower:'daisy',growth:flower.growth,harvestCoins:10000},null,null];f.save()
  assert.throws(()=>f.store.gardenAction(f.id,{type:'harvest-all',version:f.state.version}),/xác nhận/)
  let after=f.store.gardenAction(f.id,{type:'harvest',plot:0,version:f.state.version});assert.equal(after.coins,f.state.coins+10000)
  const coins=after.coins;after=f.store.gardenAction(f.id,{type:'plant',plot:0,flower:'daisy',version:after.version});assert.equal(after.coins,coins)
 }finally{f.store.close()}
})
