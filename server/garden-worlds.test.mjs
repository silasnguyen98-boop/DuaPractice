import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createGarden,gardenCatalog} from './garden.mjs'

test('new gardens require full meadow, charge once and preserve each garden across visits',()=>{
 const store=createStore(':memory:')
 try{
  const user=store.signIn({sub:'worlds',email:'worlds@test.local',email_verified:true},60000).user
  let state=store.garden(user.id),now=Date.now()
  const api=createGarden(store.db,{})
  const persist=()=>store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),user.id)
  const act=body=>state=api.action(user.id,{...body,version:state.version},now)
  state.coins=20000;persist()
  assert.throws(()=>act({type:'buy-garden',garden:'valley'}),/Mở đủ/)
  assert.throws(()=>act({type:'switch-garden',garden:'valley'}),/chưa sở hữu/)
  assert.throws(()=>act({type:'buy-seed',flower:'rubyRose'}),/chưa được mở khóa/)
  assert.throws(()=>act({type:'buy-animal',animal:'deer'}),/không hợp lệ/)
  state.plots=Array.from({length:39},()=>null);persist()
  assert.throws(()=>act({type:'buy-garden',garden:'valley'}),/Mở đủ/)
  state.plots=Array.from({length:40},()=>null);state.coins=100;persist()
  assert.throws(()=>act({type:'buy-garden',garden:'valley'}),/Chưa đủ/)
  state.coins=20000;persist()
  act({type:'plant',flower:'daisy',plot:0})
  act({type:'buy-animal',animal:'cow'})
  act({type:'buy-decoration',decoration:'fence'})
  const meadowPet=state.pets[0].id,coins=state.coins,oldVersion=state.version
  act({type:'buy-garden',garden:'valley'})
  assert.equal(state.activeGarden,'valley');assert.equal(state.coins,coins-5000)
  assert.equal(state.plots.length,3);assert.deepEqual(state.pets,[]);assert.deepEqual(state.decorations,[])
  assert.throws(()=>api.action(user.id,{type:'expand',version:oldVersion},now),/đã thay đổi/)
  assert.throws(()=>act({type:'buy-garden',garden:'valley'}),/đã sở hữu/)
  assert.throws(()=>act({type:'buy-seed',flower:'daisy'}),/chưa được mở khóa/)
  assert.throws(()=>act({type:'plant',flower:'daisy',plot:0}),/chưa được mở khóa/)
  act({type:'buy-seed',flower:'rubyRose'});act({type:'plant',flower:'rubyRose',plot:0})
  act({type:'buy-animal',animal:'deer'});act({type:'buy-decoration',decoration:'pot'})
  const deer=state.pets[0].id
  act({type:'switch-garden',garden:'meadow'})
  assert.equal(state.plots.length,40);assert.equal(state.plots[0].flower,'daisy')
  assert.equal(state.pets[0].id,meadowPet);assert.deepEqual(state.decorations,['fence'])
  assert.throws(()=>act({type:'sell-animal',pet:deer}),/Không tìm thấy/)
  now+=86400000
  state=api.sync(user.id,now)
  act({type:'switch-garden',garden:'valley'})
  assert.equal(state.plots[0].growth,gardenCatalog.flowers.find(f=>f.id==='rubyRose').growth)
  assert.deepEqual(state.decorations,['pot']);assert.equal(state.pets[0].id,deer)
  act({type:'harvest',plot:0});act({type:'sell-animal',pet:deer})
  assert.equal(state.plots[0],null);assert.equal(state.pets.length,0)
  const saved=JSON.parse(store.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(user.id).state)
  assert.equal(saved.activeGarden,'valley');assert.equal(saved.gardenPlots.meadow.pets[0].id,meadowPet)
 }finally{store.close()}
})
