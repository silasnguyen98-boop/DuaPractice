import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore,publicMemberId} from './store.mjs'
import {createAuthServer} from './auth.mjs'
import {createStreakGoals} from './streak-goals.mjs'
const now=Date.parse('2026-10-26T12:00:00+07:00')
const time=day=>now+day*86400000
const sign=(s,id)=>s.signIn({sub:id,email:`${id}@test.local`,name:id,email_verified:true},86400000)
const attend=(s,id,n)=>s.db.prepare('INSERT OR IGNORE INTO daily_attendance(user_id,day) VALUES(?,?)').run(id,new Date(time(n)).toISOString().slice(0,10))
test('goals start at zero, reset on missed days, finish once and restart with a new round',()=>{
 const s=createStore(':memory:')
 try{
  const {user}=sign(s,'streak')
  for(let n=-40;n<=0;n++)attend(s,user.id,n)
  const goal=s.streakGoals.start(user.id,{target:7,previousId:null},now)
  assert.equal(goal.progress,0)
  assert.throws(()=>s.streakGoals.start(user.id,{target:14,previousId:goal.id},now),/Hoàn thành/)
  assert.throws(()=>s.streakGoals.start(user.id,{target:8},now),/Chọn mục tiêu/)
  attend(s,user.id,1);assert.equal(s.streakGoals.goal(user.id,time(1)).progress,1)
  assert.equal(s.streakGoals.goal(user.id,time(2)).progress,1)
  assert.equal(s.streakGoals.goal(user.id,time(3)).progress,0)
  for(let n=4;n<=10;n++)attend(s,user.id,n)
  const done=s.streakGoals.goal(user.id,time(10));assert.equal(done.progress,7);assert.equal(done.completed,true)
  assert.equal(s.streakGoals.goal(user.id,time(20)).progress,7)
  const next=s.streakGoals.start(user.id,{target:30,previousId:goal.id},time(20))
  assert.notEqual(next.id,goal.id);assert.equal(next.progress,0)
  assert.throws(()=>s.streakGoals.start(user.id,{target:7,previousId:goal.id},time(20)),/đã thay đổi/)
  assert.equal(s.streakGoals.currentStreak(user.id,time(20)),0)
  attend(s,user.id,20);assert.equal(s.streakGoals.goal(user.id,time(20)).progress,0)
  attend(s,user.id,21);assert.equal(s.streakGoals.goal(user.id,time(21)).progress,1)
 }finally{s.close()}
})
test('rank uses actual streak independently of goal choice, preserves ties and expires missed streaks',()=>{
 const s=createStore(':memory:')
 try{
  const a=sign(s,'a').user,b=sign(s,'b').user,c=sign(s,'c').user
  const first=s.streakGoals.start(a.id,{target:7,previousId:null},time(-7))
  s.streakGoals.start(b.id,{target:7,previousId:null},now)
  for(let n=-9;n<=0;n++)attend(s,a.id,n)
  for(let n=-5;n<=0;n++){attend(s,b.id,n);attend(s,c.id,n)}
  const board=s.streakGoals.leaderboard(a.id,now)
  assert.deepEqual(board.entries.map(e=>e.streak),[10,6,6])
  assert.deepEqual(board.entries.map(e=>e.rank),[1,2,2])
  assert.equal(board.currentUser.memberId,publicMemberId(a.id))
  assert.ok(!JSON.stringify(board).includes('@test.local'))
  assert.equal(s.streakGoals.goal(c.id,now),null)
  const reset=s.streakGoals.start(a.id,{target:30,previousId:first.id},now)
  assert.equal(reset.progress,0)
  assert.equal(s.streakGoals.leaderboard(a.id,now).currentUser.streak,10)
  assert.equal(s.streakGoals.leaderboard(a.id,now).currentUser.rank,1)
  assert.equal(s.streakGoals.currentStreak(a.id,time(1)),10)
  assert.equal(s.streakGoals.currentStreak(a.id,time(2)),0)
  assert.equal(s.streakGoals.leaderboard(a.id,time(2)).currentUser,null)
  s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(b.id)
  assert.equal(s.streakGoals.leaderboard(a.id,now).total,2)
 }finally{s.close()}
})
test('goal API requires session, same origin, and valid goal; new choice persists',async()=>{
 const s=createStore(':memory:'),signed=sign(s,'api'),server=createAuthServer({store:s,origin:'http://localhost',provider:{}})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}`,headers={Cookie:`datalab_session=${signed.sessionToken}`,Origin:'http://localhost','Content-Type':'application/json'}
 try{
  assert.equal((await fetch(base+'/api/learning/streak-goal')).status,401)
  assert.equal((await fetch(base+'/api/learning/streak-goal',{method:'POST',headers:{...headers,Origin:'https://bad.test'},body:'{"target":7}'})).status,403)
  assert.equal((await fetch(base+'/api/learning/streak-goal',{method:'POST',headers,body:'{"target":8}'})).status,400)
  const response=await fetch(base+'/api/learning/streak-goal',{method:'POST',headers,body:'{"target":14,"previousId":null}'})
  assert.equal(response.status,200);assert.equal((await response.json()).goal.progress,0)
  const saved=await (await fetch(base+'/api/learning/streak-goal',{headers})).json();assert.equal(saved.goal.target,14)
  const board=await (await fetch(base+'/api/learning/streak-leaderboard',{headers})).json();assert.equal(board.currentUser,null);assert.equal(board.metric,'current-streak')
 }finally{await new Promise(resolve=>server.close(resolve));s.close()}
})
test('goal choice persists across restart and uses the Vietnam date boundary',async()=>{
 const {mkdtempSync,rmSync}=await import('node:fs'),{tmpdir}=await import('node:os'),{join}=await import('node:path')
 const dir=mkdtempSync(join(tmpdir(),'dua-streak-')),file=join(dir,'auth.sqlite');let s=createStore(file)
 try{
  const {user}=sign(s,'persistent'),late=Date.parse('2026-10-26T23:59:00+07:00')
  const goal=s.streakGoals.start(user.id,{target:7,previousId:null},late)
  assert.equal(goal.startDay,'2026-10-26')
  attend(s,user.id,1);s.close();s=createStore(file)
  const saved=s.streakGoals.goal(user.id,Date.parse('2026-10-27T00:01:00+07:00'))
  assert.equal(saved.id,goal.id);assert.equal(saved.progress,1)
 }finally{s.close();rmSync(dir,{recursive:true,force:true})}
})

test('Top chuyen can returns ten rows and preserves the viewer outside the top ten',()=>{
 const s=createStore(':memory:')
 try{
  let viewer
  for(let i=0;i<12;i++){
   const {user}=sign(s,`top10-${String(i).padStart(2,'0')}`)
   for(let n=-i;n<=0;n++)attend(s,user.id,n)
   if(i===0)viewer=user
  }
  let frameLookups=0
  const service=createStreakGoals(s.db,publicMemberId,()=>{frameLookups++;return null})
  const board=service.leaderboard(viewer.id,now)
  assert.ok(frameLookups<=11,'only load frames for visible rows and the viewer')
  assert.equal(board.entries.length,10)
  assert.equal(board.total,12)
  assert.equal(board.currentUser.rank,12)
  assert.equal(board.currentUser.streak,1)
  assert.equal(board.entries.some(e=>e.isCurrentUser),false)
  assert.deepEqual(board.entries.map(e=>e.streak),[12,11,10,9,8,7,6,5,4,3])
 }finally{s.close()}
})
