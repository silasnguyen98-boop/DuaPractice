import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createGarden,gardenCatalog,initialGardenState} from './garden.mjs'
const setup=()=>{const s=createStore(':memory:'),u=s.signIn({sub:'prices',email:'prices@example.test',email_verified:true},86400000).user;return {s,u,g:createGarden(s.db,{})}}
const put=(s,id,state)=>s.db.prepare('INSERT INTO gardens(user_id,state) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET state=excluded.state').run(id,JSON.stringify(state))
test('new catalog keeps every species profitable with whole DUA and progressive land budgets',()=>{
 for(const f of gardenCatalog.flowers){assert.ok(Number.isSafeInteger(f.price)&&f.price>0);assert.ok(Number.isSafeInteger(f.coins)&&f.coins>f.price)}
 for(const a of gardenCatalog.animals){assert.ok(Number.isSafeInteger(a.price)&&a.price>0);assert.ok(Number.isSafeInteger(a.sellCoins)&&a.sellCoins>a.price)}
 const costs=gardenCatalog.settings.plotPrices.map(p=>Array.from({length:37},(_,i)=>p.base+i*p.step).reduce((a,b)=>a+b,0))
 assert.deepEqual(costs,[592000,1184000,2368000,4736000])
 assert.ok(costs[0]>210000*2)
 assert.equal(gardenCatalog.gardens[1].price+costs[0],1342000)
})
test('a garden visit reward no longer buys all land; client cannot set its own expansion price',()=>{
 const {s,u,g}=setup();try{
  const now=Date.now(),state=initialGardenState();state.coins=10000;put(s,u.id,state)
  let current=g.sync(u.id,now)
  assert.throws(()=>g.action(u.id,{type:'expand',version:current.version,catalogVersion:1},now),/Bảng giá/)
  assert.equal(g.sync(u.id,now).coins,10000)
  for(let i=0;i<3;i++)current=g.action(u.id,{type:'expand',catalogVersion:2,version:current.version,cost:0},now)
  assert.equal(current.plots.length,6);assert.equal(current.coins,250)
  assert.throws(()=>g.action(u.id,{type:'expand',catalogVersion:2,version:current.version},now),/Chưa đủ/)
 }finally{s.close()}
})
test('migration reprices existing seeds, plants and pets across gardens while preserving wallet and quantities',()=>{
 const {s,u,g}=setup();try{
  let now=Date.now(),old=initialGardenState();delete old.economyVersion;delete old.returnPolicyVersion;delete old.legacySeeds
  old.coins=10000000;old.plots[0]={flower:'rose',growth:6,plantedAt:now-1200000,care:0}
  old.pets=[{id:'old-cow',species:'cow',bornAt:now-7200000}];old.animals={cow:1}
  old.gardenPlots={valley:{plots:[{flower:'rubyRose',growth:10,plantedAt:now-86400000},null,null],animals:{deer:1},decorations:[]}}
  put(s,u.id,old)
  let current=g.sync(u.id,now)
  assert.equal(current.economyVersion,2);assert.deepEqual(current.legacySeeds,{});assert.equal(current.seeds.daisy,3);assert.equal(current.coins,old.coins)
  assert.equal(current.plots[0].harvestCoins,3633);assert.equal(current.pets[0].sellCoins,47500)
  assert.equal(current.gardenPlots.valley.plots[0].harvestCoins,220000)
  assert.equal(current.gardenPlots.valley.pets[0].sellCoins,gardenCatalog.animals.find(a=>a.id==='deer').sellCoins)
  const migrated=JSON.stringify(current.legacySeeds)
  current=g.sync(u.id,now+1);assert.equal(JSON.stringify(current.legacySeeds),migrated)
  const act=body=>current=g.action(u.id,{...body,catalogVersion:2,version:current.version},now)
  let coins=current.coins;act({type:'harvest',plot:0,harvestCoins:99999999});assert.equal(current.coins,coins+3633)
  coins=current.coins;act({type:'sell-animal',pet:'old-cow',sellCoins:99999999});assert.equal(current.coins,coins+47500)
  for(let i=0;i<3;i++){act({type:'plant',plot:0,flower:'daisy'});assert.equal(current.plots[0].harvestCoins,902);now+=300000;current=g.sync(u.id,now);act({type:'harvest',plot:0})}
  act({type:'buy-seed',flower:'daisy'});act({type:'plant',plot:0,flower:'daisy'});assert.equal(current.plots[0].harvestCoins,902)
  act({type:'buy-animal',animal:'cow'});assert.equal(current.pets[0].sellCoins,47500)
  act({type:'switch-garden',garden:'valley'});assert.equal(current.plots[0].harvestCoins,220000)
  act({type:'switch-garden',garden:'meadow'});assert.equal(current.plots[0].harvestCoins,902);assert.equal(current.pets[0].sellCoins,47500)
 }finally{s.close()}
})
