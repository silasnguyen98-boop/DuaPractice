import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore} from './store.mjs'
import {createGarden} from './garden.mjs'
const catalog=JSON.parse(readFileSync(new URL('./ranking-catalog.json',import.meta.url)))
const signIn=(store,sub)=>store.signIn({sub,name:sub,email:`${sub}@test.local`,email_verified:true},60000).user

test('harvest and study rewards rank by earned DUA; purchases and rejected replays cannot reduce or duplicate points',()=>{
 const store=createStore(':memory:')
 try{
  const user=signIn(store,'grower'),other=signIn(store,'learner'),engine=createGarden(store.db,catalog)
  let now=Date.parse('2026-10-21T12:00:00+07:00')
  const act=body=>engine.action(user.id,{...body,version:engine.sync(user.id,now).version},now)
  act({type:'plant',plot:0,flower:'daisy'})
  for(let i=0;i<4;i++)act({type:'water',plot:0})
  const version=engine.sync(user.id,now).version
  const harvest={type:'harvest',plot:0,version}
  assert.equal(engine.action(user.id,harvest,now).coins,18)
  assert.throws(()=>engine.action(user.id,harvest,now),/thay đổi/)
  assert.equal(act({type:'buy-seed',flower:'daisy'}).coins,10)
  assert.equal(store.leaderboard(user.id).currentUser.points,18)
  assert.equal(store.leaderboard(user.id,'all','week',now).currentUser.points,18)
  for(let i=0;i<3;i++){
   act({type:'plant',plot:0,flower:'daisy'});now+=300000
   act({type:'harvest',plot:0})
  }
  assert.equal(act({type:'buy-decoration',decoration:'butterfly'}).coins,39)
  assert.equal(act({type:'expand'}).coins,9)
  assert.equal(store.leaderboard(user.id).currentUser.points,72)
  assert.equal(store.leaderboard(other.id).currentUser.rank,2)
  // A genuine study milestone is awarded by the existing reward engine once.
  store.db.prepare('INSERT INTO garden_study_days VALUES(?,?,?)').run(other.id,'2026-10-21',1800)
  assert.equal(engine.sync(other.id,now).coins,15)
  engine.sync(other.id,now)
  const board=store.leaderboard(other.id,'all','week',now)
  assert.equal(board.currentUser.points,15)
  assert.equal(board.currentUser.rank,2)
  assert.equal(board.metric,'dua-earned')
  const tied=signIn(store,'tied-learner')
  store.db.prepare('INSERT INTO garden_study_days VALUES(?,?,?)').run(tied.id,'2026-10-21',1800)
  engine.sync(tied.id,now)
  assert.equal(store.leaderboard(tied.id).currentUser.rank,2)
  assert.equal(store.leaderboard(user.id,'all','previous-week',now).total,0)
 }finally{store.close()}
})

test('legacy balance becomes an all-time opening score once and never enters a calendar period',()=>{
 const dir=mkdtempSync(join(tmpdir(),'dua-coins-')),path=join(dir,'store.sqlite')
 let store=createStore(path)
 try{
  const user=signIn(store,'legacy'),state=store.garden(user.id)
  state.coins=37
  store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),user.id)
  store.db.exec('DROP TABLE garden_coin_events')
  store.close();store=createStore(path)
  assert.equal(store.leaderboard(user.id).currentUser.points,37)
  assert.equal(store.leaderboard(user.id,'all','week').currentUser.points,0)
  store.gardenAction(user.id,{type:'buy-seed',flower:'daisy',version:store.garden(user.id).version})
  store.close();store=createStore(path)
  assert.equal(store.garden(user.id).coins,29)
  assert.equal(store.leaderboard(user.id).currentUser.points,37)
  assert.equal(store.db.prepare("SELECT COUNT(*) AS n FROM garden_coin_events WHERE event='opening'").get().n,1)
 }finally{store.close();rmSync(dir,{recursive:true,force:true})}
})
