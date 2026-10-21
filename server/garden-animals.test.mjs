import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore} from './store.mjs'
function user(store,sub){return store.signIn({sub,email:`${sub}@test.local`,email_verified:true},60000).user}
function fund(store,id,coins){const state=store.garden(id);state.coins=coins;store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),id);store.db.prepare('INSERT INTO garden_coin_events VALUES(?,?,?,?)').run(id,'test-funds',coins,Date.now())}
function act(store,id,body){return store.gardenAction(id,{...body,version:store.garden(id).version})}
test('animals spend DUA, persist separately from flowers, preserve earned ranking, and reject replays or invalid purchases',()=>{
 const dir=mkdtempSync(join(tmpdir(),'dua-animals-')),path=join(dir,'garden.sqlite')
 let store=createStore(path)
 try{
  const owner=user(store,'owner'),other=user(store,'other');fund(store,owner.id,150)
  const version=store.garden(owner.id).version
  let state=store.gardenAction(owner.id,{type:'buy-animal',animal:'chicken',version})
  assert.equal(state.coins,105);assert.deepEqual(state.animals,{chicken:1})
  assert.throws(()=>store.gardenAction(owner.id,{type:'buy-animal',animal:'chicken',version}),/thay đổi/)
  state=act(store,owner.id,{type:'buy-animal',animal:'chicken'})
  assert.equal(state.coins,60);assert.equal(state.animals.chicken,2)
  assert.throws(()=>act(store,owner.id,{type:'buy-animal',animal:'cow'}),/Chưa đủ/)
  assert.throws(()=>act(store,owner.id,{type:'buy-animal',animal:'dragon'}),/không hợp lệ/)
  assert.equal(store.leaderboard(owner.id).currentUser.points,150)
  assert.equal(store.garden(owner.id).plots.length,3)
  assert.deepEqual(store.garden(other.id).animals,{})
  store.close();store=createStore(path)
  assert.equal(store.garden(owner.id).animals.chicken,2)
  assert.equal(store.garden(owner.id).coins,60)
 }finally{store.close();rmSync(dir,{recursive:true,force:true})}
})
test('64 plots and 16 animal places have independent server-enforced limits',()=>{
 const store=createStore(':memory:')
 try{
  const owner=user(store,'large-farm');fund(store,owner.id,30000)
  for(let i=3;i<64;i++)act(store,owner.id,{type:'expand'})
  assert.equal(store.garden(owner.id).plots.length,64)
  const coins=store.garden(owner.id).coins
  assert.throws(()=>act(store,owner.id,{type:'expand'}),/64 ô đất/)
  assert.equal(store.garden(owner.id).coins,coins)
  for(let i=0;i<16;i++)act(store,owner.id,{type:'buy-animal',animal:'chicken'})
  assert.equal(store.garden(owner.id).animals.chicken,16)
  const after=store.garden(owner.id).coins
  assert.throws(()=>act(store,owner.id,{type:'buy-animal',animal:'rabbit'}),/đủ 16 động vật/)
  assert.equal(store.garden(owner.id).coins,after)
  assert.equal(store.garden(owner.id).plots.length,64)
 }finally{store.close()}
})
