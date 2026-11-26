import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createGarden,gardenCatalog} from './garden.mjs'
import {advanceGardenPlant} from './garden-growth.mjs'
test('water removes 15 minutes and fertilizer removes one hour, regardless of species duration',()=>{
 for(const id of ['royalGrape','starlightRose']){
  const store=createStore(':memory:');try{
   const {user}=store.signIn({sub:id,email:id+'@test.local',email_verified:true},60000),api=createGarden(store.db,{}),now=Date.now(),f=gardenCatalog.flowers.find(f=>f.id===id),s=store.garden(user.id)
   s.activeGarden=f.garden;s.water=10;s.fertilizer=10;s.plots=[{flower:id,growth:0,care:0,careSeconds:0,plantedAt:now,harvestCoins:f.coins}];store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(s),user.id)
   let current=api.sync(user.id,now),ready=current.plots[0].readyAt
   current=api.action(user.id,{type:'water',plot:0,version:current.version},now);assert.equal(current.plots[0].readyAt,ready-900000);assert.equal(current.water,9)
   const stale=current.version;current=api.action(user.id,{type:'fertilize',plot:0,version:current.version},now);assert.equal(current.plots[0].readyAt,ready-4500000);assert.equal(current.fertilizer,9);assert.ok(current.plots[0].growth<f.growth)
   assert.throws(()=>api.action(user.id,{type:'fertilize',plot:0,version:stale},now),/thay đổi/);assert.throws(()=>api.action(user.id,{type:'harvest',plot:0,version:current.version},now),/chưa/)
   const matured=api.sync(user.id,ready-4500000);assert.equal(matured.plots[0].growth,f.growth)
  }finally{store.close()}
 }
})
test('short remaining time is capped at maturity and further care cannot consume resources',()=>{
 const store=createStore(':memory:');try{const {user}=store.signIn({sub:'short',email:'short@test.local',email_verified:true},60000),api=createGarden(store.db,{}),now=Date.now();let s=api.sync(user.id,now);s=api.action(user.id,{type:'plant',flower:'daisy',plot:0,version:s.version},now);s=api.action(user.id,{type:'water',plot:0,version:s.version},now);assert.equal(s.plots[0].growth,gardenCatalog.flowers.find(f=>f.id==='daisy').growth);assert.equal(s.water,3);assert.throws(()=>api.action(user.id,{type:'water',plot:0,version:s.version},now),/đã nở/);assert.equal(api.sync(user.id,now).water,3)}finally{store.close()}
})
test('old acceleration and existing maturity are retained once, then new care uses time',()=>{
 const f={growth:30,durationSeconds:1209600},now=Date.now(),p={growth:15,care:15,plantedAt:now};advanceGardenPlant(p,f,now);assert.equal(p.readyAt,now+604800000);assert.equal(p.growth,15);const ready=p.readyAt;p.careSeconds+=900;advanceGardenPlant(p,f,now);assert.equal(p.readyAt,ready-900000);advanceGardenPlant(p,f,now);assert.equal(p.readyAt,ready-900000)
 const mature={growth:30,care:30,plantedAt:now};advanceGardenPlant(mature,f,now);assert.equal(mature.growth,30)
})
