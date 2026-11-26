import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
const setup=()=>{const store=createStore(':memory:');const {user}=store.signIn({sub:'batch',email:'batch@test.local',email_verified:true},60000);return {store,id:user.id}}
test('one batch plants several plots, consumes seeds exactly once and rejects replay',()=>{
 const {store,id}=setup()
 try{
  const before=store.garden(id)
  const body={type:'plant-batch',catalogVersion:2,version:before.version,actions:[0,1,2].map(plot=>({type:'plant',plot,flower:'daisy'}))}
  const after=store.gardenAction(id,body)
  assert.equal(after.plots.filter(Boolean).length,3);assert.equal(after.seeds.daisy,before.seeds.daisy-3)
  assert.equal(after.version,before.version+1);assert.equal(after.coins,before.coins)
  assert.throws(()=>store.gardenAction(id,body),/thay đổi/)
  assert.equal(store.garden(id).seeds.daisy,after.seeds.daisy)
 }finally{store.close()}
})
test('a failed batch rolls back every plant and purchase',()=>{
 const {store,id}=setup()
 try{
  const before=store.garden(id)
  const bad=[{type:'plant',plot:0,flower:'daisy'},{type:'buy-and-plant',plot:1,flower:'sunflower'}]
  assert.throws(()=>store.gardenAction(id,{type:'plant-batch',catalogVersion:2,version:before.version,actions:bad}),/DUA Coins/)
  const after=store.garden(id)
  assert.deepEqual(after.plots,before.plots);assert.deepEqual(after.seeds,before.seeds);assert.equal(after.coins,before.coins)
 }finally{store.close()}
})
test('batches reject duplicate plots, non-plant actions, invalid indexes and unbounded requests',()=>{
 const {store,id}=setup()
 try{
  for(const actions of [[],[{type:'plant',plot:0,flower:'daisy'},{type:'plant',plot:0,flower:'daisy'}],[{type:'buy-animal',animal:'cow'}],[{type:'plant',plot:-1,flower:'daisy'}],Array(129).fill({type:'plant',plot:0,flower:'daisy'})]){
   const before=store.garden(id)
   assert.throws(()=>store.gardenAction(id,{type:'plant-batch',catalogVersion:2,version:before.version,actions}))
   assert.equal(store.garden(id).plots.filter(Boolean).length,0)
  }
 }finally{store.close()}
})
