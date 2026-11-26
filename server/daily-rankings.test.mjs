import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore,publicMemberId} from './store.mjs'
import {createDailySnapshots,dailyMovement,rankingDay} from './daily-rankings.mjs'
const day=6*3600000,t=Date.parse('2026-11-08T00:00:00+07:00')
const catalog=JSON.parse(readFileSync(new URL('./ranking-catalog.json',import.meta.url)))
const user=(s,name)=>s.signIn({sub:name,name,email:`${name}@test.local`,email_verified:true},60000).user
const money=(s,u,n)=>s.db.prepare('INSERT INTO gardens(user_id,state) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET state=excluded.state').run(u.id,JSON.stringify({coins:n,version:0}))
const study=(s,u,course,lesson,at)=>s.db.prepare('INSERT INTO learning_progress(user_id,course,lesson,completed,updated_at,completed_at) VALUES(?,?,?,1,?,?)').run(u.id,course,lesson,at,at)
test('Vietnam midnight boundary, immutable capture, restart persistence and exact previous-slot comparison',()=>{
 const dir=mkdtempSync(join(tmpdir(),'daily-board-')),path=join(dir,'test.sqlite');let s=createStore(path)
 try{
  const capture=createDailySnapshots(s.db);let builds=0
  const first=capture.capture('test',()=>({n:++builds}),t-1)
  assert.equal(rankingDay(t-1),t-day);assert.equal(first.nextUpdateAt,t)
  assert.equal(capture.capture('test',()=>({n:++builds}),t-1).value.n,1)
  s.close();s=createStore(path)
  const second=createDailySnapshots(s.db).capture('test',()=>({n:++builds}),t)
  assert.equal(second.value.n,2);assert.equal(second.previous.n,1);assert.equal(second.comparisonAt,t-1)
  const gap=createDailySnapshots(s.db).capture('test',()=>({n:3}),t+2*day)
  assert.equal(gap.previous,null)
 }finally{s.close();rmSync(dir,{recursive:true,force:true})}
})
test('assets include wallet and pet principal once; unclaimed interest and lifetime earnings excluded; no balance writes',()=>{
 const s=createStore(':memory:');try{
  const a=user(s,'A'),b=user(s,'B');money(s,a,200);money(s,b,1000)
  s.db.prepare('INSERT INTO pet_bank_accounts(user_id,card_id,interest) VALUES(?,?,?)').run(a.id,'pet',99999)
  s.db.prepare('INSERT INTO pet_bank_lots VALUES(?,?,?,?,?,?)').run('lot',a.id,'pet',1500,t,t)
  s.db.prepare('INSERT INTO garden_coin_events VALUES(?,?,?,?)').run(b.id,'earned',90000,t)
  const states=s.db.prepare('SELECT * FROM gardens ORDER BY user_id').all()
  const board=s.dailyRankings.board('wealth:assets',a.id,t)
  assert.equal(board.entries[0].name,'A');assert.equal(board.currentUser.points,1700);assert.equal(board.entries[1].points,1000)
  assert.equal(board.currentUser.rankChange,null);assert.equal(board.currentUser.isNew,false)
  assert.deepEqual(s.db.prepare('SELECT * FROM gardens ORDER BY user_id').all(),states)
  money(s,b,5000)
  assert.equal(s.dailyRankings.board('wealth:assets',b.id,t+1000).currentUser.rank,2)
  const next=s.dailyRankings.board('wealth:assets',b.id,t+day)
  assert.equal(next.currentUser.rank,1);assert.equal(next.currentUser.rankChange,1)
  assert.equal(next.entries[1].rankChange,-1)
 }finally{s.close()}
})
test('top-ten entrants, ties, unchanged rank and absent baseline',()=>{
 const prior=Array.from({length:11},(_,i)=>({memberId:String(i),rank:i+1}))
 const next=[prior[10],prior[0],...prior.slice(2,10)].map((e,i)=>({...e,rank:i+1}))
 const changes=dailyMovement(next,prior)
 assert.equal(changes[0].isNew,true);assert.equal(changes[0].rankChange,null)
 assert.equal(changes[1].rankChange,-1);assert.equal(changes[2].rankChange,0)
 assert.equal(dailyMovement(next,null)[0].isNew,false)
 assert.equal(dailyMovement([{memberId:'tie',rank:1}],[{memberId:'tie',rank:1}])[0].rankChange,0)
})
test('study and class boards freeze until next slot and personalize outside top ten without leaking another viewer',()=>{
 const s=createStore(':memory:');try{
  const course=Object.keys(catalog).find(c=>c.startsWith('practice/')),lesson=catalog[course][0]
  const people=Array.from({length:12},(_,i)=>user(s,`Learner${String(i).padStart(2,'0')}`))
  for(const u of people)study(s,u,course,lesson,t-1000)
  const board=s.dailyRankings.board(`practice:${course}`,people[11].id,t)
  assert.equal(board.entries.length,10);assert.equal(board.total,12);assert.equal(board.currentUser.memberId,publicMemberId(people[11].id));assert.equal(board.entries.some(e=>e.isCurrentUser),false)
  const another=s.dailyRankings.board(`practice:${course}`,people[0].id,t)
  assert.equal(another.currentUser.memberId,publicMemberId(people[0].id));assert.equal(another.entries.filter(e=>e.isCurrentUser).length,1)
  const first=s.dailyRankings.board('study:all:all',people[11].id,t)
  study(s,people[11],course,catalog[course][1],t+100)
  assert.equal(s.dailyRankings.board('study:all:all',people[11].id,t+200).currentUser.points,first.currentUser.points)
  assert.ok(s.dailyRankings.board('study:all:all',people[11].id,t+day).currentUser.points>first.currentUser.points)
 }finally{s.close()}
})
test('new users wait for next capture; disabled/admin users are removed immediately for privacy',()=>{
 const s=createStore(':memory:');try{
  const a=user(s,'Safe'),b=user(s,'Other');money(s,a,100);money(s,b,200)
  s.dailyRankings.board('wealth:assets',a.id,t)
  const c=user(s,'Late');money(s,c,900)
  assert.equal(s.dailyRankings.board('wealth:assets',c.id,t+1).currentUser,null)
  s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(b.id)
  assert.equal(s.dailyRankings.board('wealth:assets',a.id,t+2).entries.some(e=>e.memberId===publicMemberId(b.id)),false)
  s.db.prepare("UPDATE users SET role='admin' WHERE id=?").run(a.id)
  assert.equal(s.dailyRankings.board('wealth:assets',a.id,t+3).currentUser,null)
 }finally{s.close()}
})
test('streak and eager refresh cover all supported board variants',()=>{
 const s=createStore(':memory:');try{
  const a=user(s,'Streaker');s.db.prepare('INSERT INTO daily_attendance(user_id,day) VALUES(?,?)').run(a.id,'2026-11-07')
  s.dailyRankings.refresh(t)
  assert.equal(s.dailyRankings.board('streak',a.id,t).currentUser.streak,1)
  s.db.prepare('INSERT INTO daily_attendance(user_id,day) VALUES(?,?)').run(a.id,'2026-11-08')
  assert.equal(s.dailyRankings.board('streak',a.id,t+200).currentUser.streak,1)
  assert.equal(s.dailyRankings.board('streak',a.id,t+day).currentUser.streak,2)
  assert.ok(s.db.prepare('SELECT COUNT(*) AS n FROM ranking_snapshots').get().n>20)
 }finally{s.close()}
})
test('team daily snapshots freeze scores, compare next slot and respect public/own-team/admin access',()=>{
 const s=createStore(':memory:');try{
  const admin=user(s,'Admin'),a=user(s,'Same name'),b=user(s,'Opponent');s.setRole(admin.email,'admin')
  const start=t+60000,end=t+3*day
  const round=s.teamBattles.create(admin.id,{title:'Daily teams',teamA:'Dưa',teamB:'Dừa',startsAt:start,endsAt:end,capacity:0,minXp:10,prizePool:10000000},t)
  s.teamBattles.join(a.id,round.id,'a',t+1);s.teamBattles.join(b.id,round.id,'b',t+1)
  const course=Object.keys(catalog).find(c=>c.startsWith('practice/'))
  study(s,a,course,catalog[course][0],start+1)
  const capture=s.teamBattles.dailyStandings(a.id,round.id,start+2)
  assert.equal(capture.battle.teams[0].key,'a');assert.equal(capture.battle.teams[0].xp,20)
  study(s,b,course,catalog[course][0],start+3);study(s,b,course,catalog[course][1],start+3)
  assert.equal(s.teamBattles.dailyStandings(b.id,round.id,start+4).battle.teams[0].key,'a')
  const publicBoard=s.teamBattles.dailyStandings(null,round.id,start+4)
  assert.ok(publicBoard.battle.teams.every(team=>!('contributors' in team)&&!('roster' in team)&&!('xp' in team)))
  const own=s.teamBattles.dailyStandings(a.id,round.id,start+4).battle
  assert.equal(own.teams[0].contributors[0].isMe,true);assert.equal('contributors' in own.teams[1],false);assert.equal('xp' in own.teams[1],false)
  assert.ok(!JSON.stringify(own).includes(a.id));assert.ok(!JSON.stringify(own).includes(a.email))
  const next=s.teamBattles.dailyStandings(b.id,round.id,t+day).battle
  assert.equal(next.teams[0].key,'b');assert.equal(next.teams[0].rankChange,1);assert.equal(next.teams[1].rankChange,-1)
  assert.ok(s.teamBattles.dailyStandings(admin.id,round.id,t+day).battle.teams.every(team=>Array.isArray(team.roster)))
  s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(admin.id)
  assert.ok(s.teamBattles.dailyStandings(admin.id,round.id,t+day).battle.teams.every(team=>!('roster' in team)))
 }finally{s.close()}
})
test('daily snapshot history is bounded and keeps the preceding slot for comparison',()=>{
 const s=createStore(':memory:');try{
  user(s,'Retention')
  for(let n=0;n<4;n++)s.dailyRankings.refresh(t+n*day)
  assert.equal(s.db.prepare('SELECT MIN(slot) AS oldest,COUNT(DISTINCT slot) AS days FROM ranking_snapshots').get().oldest,t+day)
  assert.equal(s.db.prepare('SELECT COUNT(DISTINCT slot) AS days FROM ranking_snapshots').get().days,3)
 }finally{s.close()}
})
test('actual HTTP ranking routes serve frozen data and isolate currentUser between sessions',async()=>{
 const {createAuthServer}=await import('./auth.mjs');const s=createStore(':memory:')
 const a=s.signIn({sub:'HTTPA',name:'HTTPA',email:'a@test.local',email_verified:true},60000),b=s.signIn({sub:'HTTPB',name:'HTTPB',email:'b@test.local',email_verified:true},60000)
 money(s,a.user,2000);money(s,b.user,1000)
 const server=createAuthServer({store:s,origin:'http://localhost',provider:{}});await new Promise(r=>server.listen(0,'127.0.0.1',r))
 try{
  const base=`http://127.0.0.1:${server.address().port}`,headers=u=>({Cookie:`datalab_session=${u.sessionToken}`})
  for(const path of ['/api/learning/wealth-leaderboard','/api/learning/leaderboard','/api/learning/streak-leaderboard','/api/learning/practice-leaderboard?course=practice/sql']){
   assert.equal((await fetch(base+path)).status,401)
   const response=await fetch(base+path,{headers:headers(a)});assert.equal(response.status,200);const body=await response.json();assert.ok(body.snapshotAt);assert.ok(body.nextUpdateAt>body.snapshotAt)
  }
  money(s,b.user,9000)
  const board=await (await fetch(base+'/api/learning/wealth-leaderboard',{headers:headers(b)})).json()
  assert.equal(board.metric,'dua-assets');assert.equal(board.currentUser.points,1000);assert.equal(board.currentUser.memberId,publicMemberId(b.user.id));assert.equal(board.entries[0].isCurrentUser,false)
  assert.ok(!JSON.stringify(board).includes(a.user.id));assert.ok(!JSON.stringify(board).includes(a.user.email))
 }finally{await new Promise(r=>server.close(r));s.close()}
})
test('daily study scoring matches existing SQL rules across subjects, periods, ties and Unicode names',()=>{
 const s=createStore(':memory:');try{
  const course=Object.keys(catalog).find(c=>c.startsWith('practice/')),known=Object.keys(catalog).find(c=>c.startsWith('theory/'))
  const a=user(s,'Á'),b=user(s,'😀'),c=user(s,'\uE000')
  for(const u of [a,b,c]){study(s,u,course,catalog[course][0],t-1000);study(s,u,known,catalog[known][0],t-8*day)}
  study(s,a,course,catalog[course][1],t+100)
  for(const subject of ['all','sql','python'])for(const period of ['all','week','previous-week','month','previous-month','year']){
   const raw=s.leaderboard(a.id,subject,period,t),snapshot=s.dailyRankings.board(`study:${subject}:${period}`,a.id,t)
   assert.deepEqual(snapshot.entries.map(e=>[e.memberId,e.rank,e.points,e.completed,e.sqlCompleted,e.pythonCompleted]),raw.entries.map(e=>[e.memberId,e.rank,e.points,e.completed,e.sqlCompleted,e.pythonCompleted]),`${subject} ${period}`)
  }
 }finally{s.close()}
})
test('all six-hour Vietnam boundaries align and never rebuild within a slot',async()=>{
 const {rankingSlot,nextRankingUpdate,RANKING_INTERVAL_MS}=await import('../shared/ranking-schedule.mjs')
 assert.equal(RANKING_INTERVAL_MS,21600000)
 for(let slot=0;slot<4;slot++){
  const boundary=t+slot*21600000
  assert.equal(rankingSlot(boundary-1),boundary-RANKING_INTERVAL_MS)
  assert.equal(nextRankingUpdate(boundary-1),boundary)
  assert.equal(rankingSlot(boundary),boundary)
  assert.equal(nextRankingUpdate(boundary),boundary+RANKING_INTERVAL_MS)
 }
})
test('warm snapshots avoid every snapshot SELECT/parse and share cache between services',()=>{
 const s=createStore(':memory:');try{
  let builds=0,reads=0
  const prepare=s.db.prepare.bind(s.db)
  s.db.prepare=sql=>{const statement=prepare(sql);if(sql.includes('SELECT captured_at,payload FROM ranking_snapshots')){const get=statement.get.bind(statement);statement.get=(...args)=>{reads++;return get(...args)}}return statement}
  const a=createDailySnapshots(s.db),b=createDailySnapshots(s.db)
  const first=a.capture('cache-test',()=>({n:++builds}),t)
  reads=0
  for(let i=0;i<100;i++)assert.strictEqual(b.capture('cache-test',()=>({n:++builds}),t+1),first)
  assert.equal(builds,1);assert.equal(reads,0)
  assert.notStrictEqual(b.capture('cache-test',()=>({n:++builds}),t+day),first)
  assert.equal(builds,2)
 }finally{s.close()}
})
test('warm ranking requests perform only one indexed audience revision lookup and keep viewers isolated',()=>{
 const s=createStore(':memory:');try{
  const a=user(s,'Cache A'),b=user(s,'Cache B');money(s,a,500);money(s,b,1000)
  s.dailyRankings.board('wealth:assets',a.id,t)
  const prepare=s.db.prepare.bind(s.db);let scans=0,aggregates=0
  s.db.prepare=sql=>{if(sql.includes('SELECT id FROM users'))scans++;if(sql.includes('WITH assets')||sql.includes('ranking_snapshots'))aggregates++;return prepare(sql)}
  for(let i=0;i<100;i++){
   const u=i%2?a:b,board=s.dailyRankings.board('wealth:assets',u.id,t+1)
   assert.equal(board.currentUser.memberId,publicMemberId(u.id));assert.equal(board.entries.filter(e=>e.isCurrentUser).length,1)
  }
  assert.equal(scans,0);assert.equal(aggregates,0)
  s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(b.id)
  assert.equal(s.dailyRankings.board('wealth:assets',a.id,t+2).entries.length,1)
  assert.equal(scans,1)
 }finally{s.close()}
})

test('personal XP is current while score and rank remain frozen until the next six-hour update',()=>{
 const s=createStore(':memory:');try{
  const a=user(s,'Fresh XP'),b=user(s,'Other XP'),course='practice/sql',lessons=catalog[course]
  study(s,b,course,lessons[0],t-1000)
  const first=s.dailyRankings.board('study:all:all',a.id,t)
  study(s,a,course,lessons[0],t+100)
  study(s,a,course,lessons[1],t+200)
  const pending=s.dailyRankings.board('study:all:all',a.id,t+300)
  assert.equal(pending.currentUser.points,0);assert.equal(pending.currentUser.rank,first.currentUser.rank)
  assert.equal(pending.personalProgress.xp,40);assert.equal(pending.personalProgress.pendingXP,40)
  assert.equal(pending.entries.find(e=>e.memberId===publicMemberId(a.id)).points,0)
  assert.equal(s.dailyRankings.board('study:all:all',b.id,t+300).personalProgress.xp,20)
  const next=s.dailyRankings.board('study:all:all',a.id,t+day)
  assert.equal(next.currentUser.points,40);assert.equal(next.currentUser.rank,1);assert.equal(next.personalProgress.pendingXP,0)
  assert.equal(next.updateFrequency,'30-minutes');assert.equal(next.nextUpdateAt,t+2*day)
  s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(a.id)
  assert.equal(s.dailyRankings.board('study:all:all',a.id,t+day+1).personalProgress,undefined)
 }finally{s.close()}
})

test('wealth showcases the owned Dứa appearance live without changing snapshot scores',()=>{
 const s=createStore(':memory:')
 try{
  const owner=user(s,'Avatar owner'),other=user(s,'No Dứa')
  money(s,owner,50000);money(s,other,20000)
  const first=s.dailyRankings.board('wealth:assets',owner.id,t)
  assert.equal(first.entries[0].dua,undefined)
  s.shop.claimStarter(owner,{feature:'cafe'})
  const board=s.dailyRankings.board('wealth:assets',owner.id,t)
  assert.equal(board.entries[0].dua.species,'data-starter-lime')
  assert.equal(board.currentUser.dua.species,'data-starter-lime')
  assert.equal(board.entries[0].points,first.entries[0].points)
  assert.equal(board.entries[1].dua,undefined)
 }finally{s.close()}
})
