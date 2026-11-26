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
  const overview=s.dailyRankings.board("streak",a.id,time(2)).streakOverview
  assert.equal(overview.best,10)
  assert.equal(overview.streak,0)
  assert.equal(overview.days.length,14)
  assert.equal(overview.days.filter(day=>day.completed).length,10)
  assert.deepEqual(overview.days.at(-1),{date:overview.today,completed:false})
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

test('weekly chests pay each streak milestone and open a reward-only Zodiac pull in one claim',()=>{
 const s=createStore(':memory:')
 try{
  const {user}=sign(s,'chest-owner'),other=sign(s,'other-chest-user').user
  const status=()=>s.streakGoals.chestStatus(user.id,now)
  const claim=milestone=>s.streakGoals.chestAction(user,{action:'claim',startDay:status().startDay,milestone},now)
  for(let n=-5;n<=0;n++)attend(s,user.id,n)
  assert.equal(status().ready,false)
  assert.throws(()=>claim(7),/chưa sẵn sàng/)
  for(let n=-13;n<-5;n++)attend(s,user.id,n)
  assert.throws(()=>claim(14),/chưa sẵn sàng/)
  const first=claim(7).reward
  assert.ok(first.coins>=1000000&&first.coins<=5000000)
  assert.deepEqual(claim(7).reward,first)
  assert.equal(status().min,6000000)
  assert.equal(status().max,10000000)
  const second=claim(14).reward
  assert.ok(second.coins>=6000000&&second.coins<=10000000)
  assert.equal(status().milestone,21)
  assert.equal(status().boxes.length,0)
  assert.match(first.species,/^zodiac-/)
  assert.match(second.species,/^zodiac-/)
  assert.ok(!s.shop.snapshot(user).products.some(item=>item.id==='zodiac-reward'))
  const open={action:'open',id:first.id}
  assert.throws(()=>s.streakGoals.chestAction(other,open,now),/Không tìm thấy/)
  const outcome=s.streakGoals.chestAction(user,open,now).reward
  assert.match(outcome.species,/^zodiac-/)
  assert.deepEqual(s.streakGoals.chestAction(user,open,now).reward,outcome)
  assert.equal(s.shop.snapshot(user).collection.filter(card=>card.id===first.id).length,1)
  const payout=s.db.prepare("SELECT COUNT(*) AS count,SUM(amount) AS total FROM garden_coin_events WHERE user_id=? AND event LIKE 'arena:streak-chest:%'").get(user.id)
  assert.equal(payout.count,2)
  assert.equal(payout.total,first.coins+second.coins)
  assert.equal(s.streakGoals.chestStatus(user.id,time(3)).milestone,7)
  assert.equal(s.streakGoals.chestStatus(user.id,time(3)).boxes.length,0)
  s.db.prepare('INSERT INTO streak_chests(id,user_id,start_day,milestone,coins,created_at) VALUES(?,?,?,?,?,?)')
   .run('unopened-legacy-box',user.id,'2026-01-01',7,1000000,now)
  assert.equal(status().boxes.length,1)
  const legacy=s.streakGoals.chestAction(user,{action:'open',id:'unopened-legacy-box'},now)
  assert.match(legacy.reward.species,/^zodiac-/)
  assert.equal(legacy.boxes.length,0)
 }finally{s.close()}
})
