import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createStore} from './store.mjs'
const catalog=JSON.parse(readFileSync(new URL('../src/gardenCatalog.json',import.meta.url)))
function setup(coins=10000){
 const store=createStore(':memory:');const {user}=store.signIn({sub:'bulk',email:'bulk@test.local',email_verified:true},60000)
 const state=store.garden(user.id);state.coins=coins
 store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),user.id)
 return {store,id:user.id,state}
}
test('one request buys the requested quantity, charges once and rejects stale replay',()=>{
 const {store,id,state}=setup();try{
  const price=catalog.flowers.find(f=>f.id==='daisy').price
  const request={type:'buy-seed',flower:'daisy',quantity:10,catalogVersion:2,version:state.version}
  const beforeLedger=store.db.prepare('SELECT COALESCE(SUM(amount),0) AS n FROM garden_coin_events WHERE user_id=?').get(id).n
  const after=store.gardenAction(id,request)
  assert.equal(store.db.prepare('SELECT COALESCE(SUM(amount),0) AS n FROM garden_coin_events WHERE user_id=?').get(id).n-beforeLedger,-price*10)
  assert.equal(after.seeds.daisy,state.seeds.daisy+10);assert.equal(after.coins,state.coins-price*10);assert.equal(after.version,state.version+1)
  assert.throws(()=>store.gardenAction(id,request),/thay đổi/)
  const final=store.garden(id);assert.equal(final.coins,after.coins);assert.equal(final.seeds.daisy,after.seeds.daisy)
 }finally{store.close()}
})
test('invalid quantities and insufficient funds do not spend coins or add seeds',()=>{
 const {store,id,state}=setup(1);try{
  for(const quantity of [0,-1,1.5,'5',null,1001,Number.MAX_SAFE_INTEGER]){
   assert.throws(()=>store.gardenAction(id,{type:'buy-seed',flower:'daisy',quantity,catalogVersion:2,version:state.version}),/Số lượng/)
   const after=store.garden(id);assert.equal(after.version,state.version);assert.equal(after.coins,1);assert.equal(after.seeds.daisy,state.seeds.daisy)
  }
  assert.throws(()=>store.gardenAction(id,{type:'buy-seed',flower:'daisy',quantity:10,catalogVersion:2,version:state.version}),/Chưa đủ/)
  assert.equal(store.garden(id).seeds.daisy,state.seeds.daisy)
 }finally{store.close()}
})
test('legacy single purchase, maximum quantity and locked seeds keep their rules',()=>{
 const {store,id,state}=setup(1000000);try{
  const one=store.gardenAction(id,{type:'buy-seed',flower:'daisy',catalogVersion:2,version:state.version});assert.equal(one.seeds.daisy,state.seeds.daisy+1)
  const many=store.gardenAction(id,{type:'buy-seed',flower:'daisy',quantity:1000,catalogVersion:2,version:one.version});assert.equal(many.seeds.daisy,one.seeds.daisy+1000)
  assert.throws(()=>store.gardenAction(id,{type:'buy-seed',flower:'orchid',quantity:10,catalogVersion:2,version:many.version}),/chưa được mở khóa/)
  assert.throws(()=>store.gardenAction(id,{type:'buy-seed',flower:'heavenLotus',quantity:10,catalogVersion:2,version:many.version}),/chưa được mở khóa/)
 }finally{store.close()}
})
