import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
test('legacy egg care uses Vietnam dates and preserves progress and settings',()=>{
 const s=createStore(':memory:')
 try{
  const sign=id=>s.signIn({sub:id,email:`${id}@test.local`,name:id,email_verified:true},86400000).user
  const user=sign('pet-owner'),other=sign('pet-other')
  s.garden(user.id)
  const garden=JSON.parse(s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(user.id).state)
  garden.coins=900000;s.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(garden),user.id)
  const now=Date.parse('2026-11-07T16:59:00Z'),product=s.shop.snapshot(user).products.find(p=>p.id==='mystery-egg')
  s.db.prepare('INSERT INTO learning_companions(user_id,state) VALUES(?,?)').run(user.id,JSON.stringify({name:'Bé Dứa',species:null,careDays:0,lastCareDay:null,hidden:false,resting:false,createdAt:now}))
  assert.throws(()=>s.shop.careCompanion(other,{action:'care'},now),/chưa sở hữu/)
  assert.equal(s.shop.careCompanion(user,{action:'care'},now).companion.careDays,1)
  assert.equal(s.shop.careCompanion(user,{action:'care'},now).companion.careDays,1)
  assert.equal(s.shop.careCompanion(user,{action:'care'},now+120000).companion.careDays,2)
  assert.equal(s.shop.snapshot(user).companion.species,null)
  const hatched=s.shop.careCompanion(user,{action:'care'},now+86400000+120000).companion
  assert.ok(['cat','duck','capybara','dragon','rabbit','bear','otter','unicorn'].includes(hatched.species))
  assert.equal(s.shop.careCompanion(user,{action:'care'},now+4*86400000).companion.species,hatched.species)
  s.shop.careCompanion(user,{action:'rename',name:'Mít'})
  s.shop.careCompanion(user,{action:'rest',resting:true})
  s.shop.careCompanion(user,{action:'visibility',hidden:true})
  assert.equal(s.shop.snapshot(user).companion.name,'Mít')
  assert.equal(s.shop.snapshot(user).companion.hidden,true)
  assert.equal(s.shop.snapshot(user).companion.resting,true)
  assert.equal(s.shop.snapshot(other).companion,null)
  assert.equal(s.shop.snapshot(null).companion,null)
  assert.throws(()=>s.shop.careCompanion(user,{action:'rename',name:' '}),/Tên thú/)
  assert.equal(s.shop.snapshot(user).companion.name,'Mít')
 }finally{s.close()}
})
