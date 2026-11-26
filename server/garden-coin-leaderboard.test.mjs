import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore} from './store.mjs'
import {createGarden} from './garden.mjs'
const catalog=JSON.parse(readFileSync(new URL('./ranking-catalog.json',import.meta.url)))
const earned=(store,id)=>store.db.prepare('SELECT COALESCE(SUM(amount),0) AS n FROM garden_coin_events WHERE user_id=? AND amount>0').get(id).n
const signIn=(store,sub)=>store.signIn({sub,name:sub,email:`${sub}@test.local`,email_verified:true},60000).user

test('harvest and study rewards add wallet DUA, while purchases preserve coin accounting and game actions do not award XP',()=>{
 const store=createStore(':memory:')
 try{
  const user=signIn(store,'grower'),other=signIn(store,'learner'),engine=createGarden(store.db,catalog)
  let now=Date.parse('2026-10-21T12:00:00+07:00')
  const act=body=>engine.action(user.id,{...body,catalogVersion:2,version:engine.sync(user.id,now).version},now)
  act({type:'plant',plot:0,flower:'daisy'})
  for(let i=0;i<4;i++)act({type:'water',plot:0})
  const version=engine.sync(user.id,now).version
  const harvest={type:'harvest',plot:0,catalogVersion:2,version}
  assert.equal(engine.action(user.id,harvest,now).coins,902)
  assert.throws(()=>engine.action(user.id,harvest,now),/thay đổi/)
  assert.equal(act({type:'buy-seed',flower:'daisy'}).coins,402)
  assert.equal(earned(store,user.id),902)
  assert.equal(earned(store,user.id),902)
  for(let i=0;i<6;i++){
   if(!engine.sync(user.id,now).seeds.daisy)act({type:'buy-seed',flower:'daisy'})
   act({type:'plant',plot:0,flower:'daisy'});now+=300000
   act({type:'harvest',plot:0})
  }
  const funded=engine.sync(user.id,now);funded.coins+=30000
  store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(funded),user.id)
  store.db.prepare('INSERT INTO garden_coin_events VALUES(?,?,?,?)').run(user.id,'test-budget',30000,now)
  assert.equal(act({type:'buy-decoration',decoration:'butterfly'}).coins,4314+30000-8000)
  assert.equal(act({type:'expand'}).coins,4314+30000-8000-2500)
  assert.equal(earned(store,user.id),6314+30000)
  assert.equal(store.leaderboard(other.id).currentUser.rank,1)
  // A genuine study milestone is awarded by the existing reward engine once.
  store.db.prepare('INSERT INTO garden_study_days VALUES(?,?,?)').run(other.id,'2026-10-21',1800)
  assert.equal(engine.sync(other.id,now).coins,15)
  engine.sync(other.id,now)
  const board=store.leaderboard(other.id,'all','week',now)
  assert.equal(board.currentUser.points,0)
  assert.equal(board.currentUser.rank,1)
  assert.equal(board.metric,'level-xp')
  const tied=signIn(store,'tied-learner')
  store.db.prepare('INSERT INTO garden_study_days VALUES(?,?,?)').run(tied.id,'2026-10-21',1800)
  engine.sync(tied.id,now)
  assert.equal(store.leaderboard(tied.id).currentUser.rank,1)
  assert.equal(store.leaderboard(user.id,'all','previous-week',now).total,0)
 }finally{store.close()}
})

test('legacy wallet balance is preserved in the coin ledger once, independently of learning XP',()=>{
 const dir=mkdtempSync(join(tmpdir(),'dua-coins-')),path=join(dir,'store.sqlite')
 let store=createStore(path)
 try{
  const user=signIn(store,'legacy'),state=store.garden(user.id)
  state.coins=537
  store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),user.id)
  store.db.exec('DROP TABLE garden_coin_events')
  store.close();store=createStore(path)
  assert.equal(earned(store,user.id),537)
  assert.equal(store.leaderboard(user.id).currentUser.points,0)
  store.gardenAction(user.id,{type:'buy-seed',flower:'daisy',catalogVersion:2,version:store.garden(user.id).version})
  store.close();store=createStore(path)
  assert.equal(store.garden(user.id).coins,37)
  assert.equal(earned(store,user.id),537)
  assert.equal(store.db.prepare("SELECT COUNT(*) AS n FROM garden_coin_events WHERE event='opening'").get().n,1)
 }finally{store.close();rmSync(dir,{recursive:true,force:true})}
})

test('wealth top ten ranks lifetime earned DUA, preserves spending, ties and personal rank',()=>{
 const store=createStore(':memory:')
 try{
  const users=Array.from({length:12},(_,i)=>signIn(store,`wealth-${i}`))
  users.forEach((user,i)=>store.db.prepare('INSERT INTO garden_coin_events VALUES(?,?,?,?)').run(user.id,'earned',120-i*10,1))
  store.db.prepare('INSERT INTO garden_coin_events VALUES(?,?,?,?)').run(users[0].id,'spent',-100,2)
  let board=store.wealthLeaderboard(users[11].id)
  assert.equal(board.entries.length,10)
  assert.equal(board.entries[0].points,120)
  assert.equal(board.currentUser.rank,12)
  store.db.prepare('INSERT INTO garden_coin_events VALUES(?,?,?,?)').run(users[1].id,'bonus',10,3)
  board=store.wealthLeaderboard(users[1].id)
  assert.equal(board.entries[0].rank,1)
  assert.equal(board.entries[1].rank,1)
  assert.equal(board.currentUser.rank,1)
 }finally{store.close()}
})

test('wealth periods use Vietnam Monday boundaries and count positive earnings only',()=>{
 const store=createStore(':memory:')
 try{
  const user=signIn(store,'weekly-wealth'),other=signIn(store,'weekly-other')
  const now=Date.parse('2026-10-26T12:00:00+07:00')
  const monday=Date.parse('2026-10-26T00:00:00+07:00')
  const previous=monday-7*86400000
  const insert=store.db.prepare('INSERT INTO garden_coin_events VALUES(?,?,?,?)')
  insert.run(user.id,'opening',1000,0)
  insert.run(user.id,'before',70,previous-1)
  insert.run(user.id,'previous-start',20,previous)
  insert.run(user.id,'previous-end',30,monday-1)
  insert.run(user.id,'current-start',40,monday)
  insert.run(user.id,'spent',-35,monday+1)
  insert.run(user.id,'next-week',90,monday+7*86400000)
  insert.run(other.id,'previous',80,previous)
  assert.equal(store.wealthLeaderboard(user.id,'week',now).currentUser.points,40)
  const board=store.wealthLeaderboard(user.id,'previous-week',now)
  assert.equal(board.currentUser.points,50)
  assert.equal(board.currentUser.rank,2)
  assert.equal(board.periodStart,previous)
  assert.equal(board.periodEnd,monday)
  assert.equal(board.period,'previous-week')
  assert.equal(store.wealthLeaderboard(user.id,'all',now).currentUser.points,1250)
  assert.throws(()=>store.wealthLeaderboard(user.id,'invalid',now),/INVALID_PERIOD/)
 }finally{store.close()}
})
