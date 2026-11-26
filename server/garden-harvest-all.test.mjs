import {gardenBulkQuote,gardenBulkFee} from '../src/gardenBulk.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createGarden,gardenCatalog} from './garden.mjs'
const flower=id=>gardenCatalog.flowers.find(f=>f.id===id)
const ripe=(id,now)=>({flower:id,growth:flower(id).growth,care:flower(id).growth,plantedAt:now})
function setup(){const store=createStore(':memory:');const {user}=store.signIn({sub:'harvest-all',email:'harvest-all@test.local',email_verified:true},60000);const state=store.garden(user.id),now=Date.now();return {store,id:user.id,state,now,api:createGarden(store.db,{}),save(){store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),user.id)}}}
test('harvest all collects only ripe plots, credits once, leaves growing plants and rejects replay',()=>{
 const f=setup();try{
  f.state.plots=[ripe('daisy',f.now),{flower:'sunflower',growth:0,care:0,plantedAt:f.now},ripe('rose',f.now),null];f.save()
  const ledger=f.store.db.prepare('SELECT COALESCE(SUM(amount),0) AS n FROM garden_coin_events WHERE user_id=?').get(f.id).n
  const request={type:'harvest-all',catalogVersion:2,version:f.state.version,bulkQuote:gardenBulkQuote(f.state,gardenCatalog,'harvest-all')},after=f.api.action(f.id,request,f.now)
  const gross=flower('daisy').coins+flower('rose').coins,reward=gross-gardenBulkFee(gross)
  assert.equal(after.coins,f.state.coins+reward);assert.equal(after.harvested,f.state.harvested+2);assert.equal(after.version,f.state.version+1)
  assert.equal(after.plots[0],null);assert.equal(after.plots[2],null);assert.equal(after.plots[1].flower,'sunflower');assert.equal(after.plots[3],null)
  assert.equal(f.store.db.prepare('SELECT COALESCE(SUM(amount),0) AS n FROM garden_coin_events WHERE user_id=?').get(f.id).n-ledger,reward)
  assert.throws(()=>f.api.action(f.id,request,f.now),/thay đổi/)
  assert.throws(()=>f.api.action(f.id,{type:'harvest-all',catalogVersion:2,version:after.version},f.now),/Chưa có cây chín/)
  const stored=JSON.parse(f.store.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(f.id).state)
  assert.equal(stored.coins,after.coins);assert.equal(stored.version,after.version)
 }finally{f.store.close()}
})
test('offline growth is checked on server and harvest stays within active garden',()=>{
 const f=setup();try{
  f.state.activeGarden='valley'
  f.state.plots=[{flower:'valleyTulip',growth:0,care:0,plantedAt:f.now}]
  const premium=gardenCatalog.flowers.find(x=>x.garden==='valley');f.state.plots[0].flower=premium.id
  f.state.gardenPlots={meadow:{plots:[ripe('daisy',f.now)],pets:[],animals:{},decorations:[]},valley:{plots:f.state.plots,pets:[],animals:{},decorations:[]}};f.save()
  const after=f.api.action(f.id,{type:'harvest-all',catalogVersion:2,version:f.state.version,bulkQuote:gardenBulkQuote({...f.state,plots:[{...f.state.plots[0],growth:premium.growth}]},gardenCatalog,'harvest-all')},f.now+premium.durationSeconds*1000+1000)
  assert.equal(after.coins,f.state.coins+premium.coins-gardenBulkFee(premium.coins));assert.equal(after.plots[0],null)
  assert.equal(after.gardenPlots.meadow.plots[0].flower,'daisy')
 }finally{f.store.close()}
})
