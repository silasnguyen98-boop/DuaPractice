import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
import {compareTeamAverage,createTeamBattles,defaultTeamPrizePool} from './team-battles.mjs'
const catalog=JSON.parse(readFileSync(new URL('./ranking-catalog.json',import.meta.url),'utf8'))
const lessons=Object.entries(catalog).filter(([c])=>c.startsWith('theory/')).flatMap(([c,ls])=>ls.map(l=>[c,l]))
const practice=Object.entries(catalog).filter(([c])=>c.startsWith('practice/')).flatMap(([c,ls])=>ls.map(l=>[c,l]))
const base=Date.now(),start=base+3600000,end=start+86400000
function fixture(path=':memory:'){
 const s=createStore(path),login=id=>s.signIn({sub:id,email:id+'@example.test',name:id,email_verified:true},86400000)
 const admin=login('admin');s.setRole(admin.user.email,'admin')
 const make=(extra={})=>s.teamBattles.create(admin.user.id,{title:'Dưa & Dừa',teamA:'Dưa',teamB:'Dừa',startsAt:start,endsAt:end,capacity:100,minXp:100,...extra},base)
 const score=(user,n,at=start+1,kind=lessons)=>{for(const [course,lesson] of kind.slice(0,n))s.db.prepare('INSERT OR REPLACE INTO learning_progress(user_id,course,lesson,completed,updated_at,completed_at) VALUES(?,?,?,1,?,?)').run(user.user.id,course,lesson,at,at)}
 const enter=(r,id,team)=>{const u=login(id);s.teamBattles.join(u.user.id,r.id,team,base+1);return u}
 return {s,login,admin,make,score,enter}
}
test('team selection is balanced, capped, immutable, authenticated and locked exactly at the end',()=>{
 const {s,login,admin,make,enter}=fixture()
 try{
  const r=make({capacity:1}),a=enter(r,'a','a'),b=login('b')
  assert.deepEqual(s.teamBattles.join(a.user.id,r.id,'a',base+2),{team:'a',alreadyJoined:true})
  assert.throws(()=>s.teamBattles.join(a.user.id,r.id,'b',base+2),/không thể đổi/)
  assert.throws(()=>s.teamBattles.join(b.user.id,r.id,'a',base+2),/đủ thành viên/)
  s.teamBattles.join(b.user.id,r.id,'b',base+2)
  assert.throws(()=>s.teamBattles.join(login('late').user.id,r.id,'b',end),/khóa chọn đội/)
  assert.throws(()=>s.teamBattles.join(admin.user.id,r.id,'a',base+2),/không tham gia/)
  assert.throws(()=>s.teamBattles.join(b.user.id,r.id,'x',base+2),/Chọn một/)
  assert.equal(s.teamBattles.view(a.user.id,r.id,base+2).battle.me.team,'a')
  assert.throws(()=>make(),/trùng/)
  const next=make({startsAt:end+60000,endsAt:end+86400000,capacity:10})
  enter(next,'c','a')
  s.teamBattles.join(login('d').user.id,next.id,'a',base+2);assert.equal(s.teamBattles.view(admin.user.id,next.id,base+2).battle.teams.find(t=>t.key==='a').members,2)
 }finally{s.close()}
})
test('only first, valid completions inside the round count; practice is 20 XP and theory is 10 XP',()=>{
 const {s,make,enter,score}=fixture()
 try{
  const r=make(),a=enter(r,'a','a'),b=enter(r,'b','b')
  score(a,5);score(a,2,start-1,practice)
  score(b,3,start,practice)
  const [course,lesson]=lessons[50]
  s.db.prepare('INSERT INTO learning_progress(user_id,course,lesson,completed,updated_at,completed_at) VALUES(?,?,?,1,?,?)').run(a.user.id,course,lesson,end,end)
  s.db.prepare("INSERT INTO learning_progress(user_id,course,lesson,completed,updated_at,completed_at) VALUES(?,'theory/fake','fake',1,?,?)").run(a.user.id,start,start)
  let view=s.teamBattles.view(a.user.id,r.id,start+100)
  assert.deepEqual(view.battle.teams.map(t=>t.xp),[50,60])
  s.saveProgress(a.user.id,{course:lessons[0][0],lesson:lessons[0][1],completed:true})
  view=s.teamBattles.view(a.user.id,r.id,start+100)
  assert.equal(view.battle.me.xp,50)
  const stranger=s.signIn({sub:'other',email:'other@example.test',email_verified:true},86400000)
  score(stranger,100)
  assert.equal(s.teamBattles.view(null,r.id,start+100).battle.teams[0].xp,50)
 }finally{s.close()}
})
test('a winning team divides one million among eligible members, credits wallets and notifies once across restart',()=>{
 const dir=mkdtempSync(join(tmpdir(),'dua-team-battle-')),path=join(dir,'db.sqlite')
 const f=fixture(path),{make,enter,score}=f;let s=f.s
 try{
  const r=make(),a=enter(r,'a','a'),b=enter(r,'b','b'),c=enter(r,'c','a'),d=enter(r,'d','b'),inactive=enter(r,'inactive','a')
  score(a,12);score(b,10);score(c,10);score(d,2)
  const before=s.teamBattles.view(a.user.id,r.id,end-1)
  assert.equal(before.battle.status,'live')
  assert.equal(s.db.prepare('SELECT COUNT(*) AS n FROM garden_coin_events WHERE amount>0').get().n,0)
  const view=s.teamBattles.view(a.user.id,r.id,end)
  assert.equal(view.battle.winner,'a');assert.equal(view.battle.me.reward,5454546)
  assert.equal(view.battle.distributed,10000000)
  assert.equal(s.teamBattles.view(inactive.user.id,r.id,end).battle.me.reward,0)
  assert.equal(JSON.parse(s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(c.user.id).state).coins,4545454)
  assert.equal(s.db.prepare("SELECT COUNT(*) AS n FROM notifications WHERE title IN ('Đã nhận thưởng đấu đội','Kết quả đấu đội')").get().n,5)
  score(b,100,start+2)
  assert.equal(s.teamBattles.view(b.user.id,r.id,end+1).battle.winner,'a')
  assert.equal(s.teamBattles.view(b.user.id,r.id,end+1).battle.me.xp,100)
  s.close();s=createStore(path);s.teamBattles.settle(end+1000)
  assert.equal(s.db.prepare("SELECT SUM(amount) AS n FROM garden_coin_events WHERE event LIKE 'arena:team-battle:%'").get().n,10000000)
  assert.equal(s.db.prepare("SELECT COUNT(*) AS n FROM notifications WHERE title='Đã nhận thưởng đấu đội'").get().n,2)
 }finally{s.close();rmSync(dir,{recursive:true,force:true})}
})
test('ties split the pool, zero eligible users receive nothing, and remainders never inflate supply',()=>{
 for(const tied of [true,false]){
  const {s,make,enter,score}=fixture()
  try{
   const r=make(),users=[]
   for(let i=0;i<6;i++)users.push(enter(r,'u'+i,i%2?'b':'a'))
   users.forEach((u,i)=>score(u,tied?10:i%2?1:10))
   const view=s.teamBattles.view(null,r.id,end)
   assert.equal(view.battle.winner,tied?'tie':'a')
   assert.equal(view.battle.distributed,10000000)
   assert.ok(view.battle.distributed<=10000000)
  }finally{s.close()}
 }
 const {s,make,enter}=fixture()
 try{const r=make();enter(r,'u','a');assert.equal(s.teamBattles.view(null,r.id,end).battle.distributed,0)}finally{s.close()}
})
test('blocked users and accounts promoted to admin do not contribute XP or receive coins',()=>{
 const {s,make,enter,score}=fixture()
 try{
  const r=make(),a=enter(r,'a','a'),b=enter(r,'b','b'),c=enter(r,'c','a'),d=enter(r,'d','b')
  for(const u of [a,b,c,d])score(u,10)
  s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(a.user.id)
  s.setRole(c.user.email,'admin')
  const view=s.teamBattles.view(b.user.id,r.id,end)
  assert.deepEqual(view.battle.teams.map(t=>t.xp),[0,200]);assert.equal(view.battle.me.reward,5000000)
  assert.equal(s.db.prepare('SELECT COUNT(*) AS n FROM gardens WHERE user_id IN (?,?)').get(a.user.id,c.user.id).n,0)
 }finally{s.close()}
})
test('settlement rolls back every reward and notification if a credit fails',()=>{
 const {s,make,enter,score}=fixture()
 try{
  const r=make(),a=enter(r,'a','a'),b=enter(r,'b','b')
  score(a,10);score(b,1)
  s.db.exec("CREATE TRIGGER block_reward BEFORE INSERT ON garden_coin_events WHEN NEW.event LIKE 'arena:team-battle:%' BEGIN SELECT RAISE(ABORT,'credit failed'); END")
  assert.throws(()=>s.teamBattles.settle(end),/credit failed/)
  assert.equal(s.db.prepare('SELECT settled_at FROM team_battles WHERE id=?').get(r.id).settled_at,null)
  assert.equal(s.db.prepare('SELECT SUM(reward) AS n FROM team_battle_members').get().n,0)
  assert.equal(s.db.prepare('SELECT COUNT(*) AS n FROM notifications').get().n,0)
  s.db.exec('DROP TRIGGER block_reward');s.teamBattles.settle(end)
  assert.equal(s.teamBattles.view(a.user.id,r.id,end).battle.me.reward,10000000)
 }finally{s.close()}
})
test('API exposes public standings, requires login for joining and protects admin writes and origin',async()=>{
 const {s,admin,login,make}=fixture(),u=login('learner'),r=make()
 const server=createAuthServer({origin:'http://localhost',store:s,provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url=`http://127.0.0.1:${server.address().port}`
 const call=(path,session,body,origin='http://localhost')=>fetch(url+path,{method:body?'POST':'GET',headers:{origin,cookie:session?'datalab_session='+session.sessionToken:'','Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})
 try{
  assert.equal((await call('/api/team-battles')).status,200)
  const standings=await (await call('/api/team-battles/standings')).json()
  assert.ok(standings.battle.teams.every(t=>!('xp'in t)&&!('members'in t)&&!('activeMembers'in t)&&t.rank===null&&!('leaders'in t)))
  assert.equal((await call('/api/team-battles/standings?round=missing')).status,404)
  assert.equal((await call('/api/team-battles?round=unknown')).status,404)
  assert.equal((await call('/api/admin/team-battles')).status,401)
  assert.equal((await call('/api/admin/team-battles',u)).status,403)
  assert.equal((await call('/api/admin/team-battles',admin)).status,200)
  assert.equal((await call('/api/team-battles/engagement')).status,401)
  assert.equal((await (await call('/api/team-battles/engagement',u)).json()).prompt,'selection')
  assert.equal((await call(`/api/team-battles/${r.id}/seen`,u,{kind:'selection'},'http://evil.test')).status,403)
  assert.equal((await call(`/api/team-battles/${r.id}/seen`,u,{kind:'result'})).status,403)
  assert.equal((await call(`/api/team-battles/${r.id}/seen`,u,{kind:'selection'})).status,200)
  assert.equal((await (await call('/api/team-battles/engagement',u)).json()).prompt,null)
  assert.equal((await call(`/api/team-battles/${r.id}/join`,null,{team:'a'})).status,401)
  assert.equal((await call(`/api/team-battles/${r.id}/join`,u,{team:'a'},'http://evil.test')).status,403)
  assert.equal((await call(`/api/team-battles/${r.id}/join`,u,{team:'a'})).status,200)
  assert.equal((await call(`/api/team-battles/${r.id}/join`,u,{team:'b'})).status,409)
  const payload=await (await call('/api/team-battles')).json()
  assert.ok(!JSON.stringify(payload).includes(u.user.email))
  for(const team of payload.battle.teams)for(const hidden of ['members','leaders','xp','eligible'])assert.ok(!(hidden in team))
  assert.ok(!('xp' in (await (await call('/api/team-battles',u)).json()).battle.me))
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));s.close()}
})

test('engagement prioritizes selection, remembers dismissal per account and only reveals own contributors',()=>{
 const {s,make,login,enter,score}=fixture()
 try{
  const r=make(),viewer=login('viewer'),a=enter(r,'a','a'),b=enter(r,'b','b')
  let data=s.teamBattles.engagement(viewer.user.id,base+2)
  assert.equal(data.prompt,'selection')
  s.teamBattles.acknowledge(viewer.user.id,r.id,'selection',base+3)
  assert.equal(s.teamBattles.engagement(viewer.user.id,base+4).prompt,null)
  assert.equal(s.teamBattles.engagement(login('different').user.id,base+4).prompt,'selection')
  score(a,3);score(b,2)
  data=s.teamBattles.engagement(a.user.id,start+10)
  assert.equal(data.prompt,null)
  assert.equal(data.battle.teams[0].xp,30)
  assert.deepEqual(data.battle.teams[0].leaders.map(m=>m.name),['a'])
  assert.ok(!('leaders' in data.battle.teams[1]))
  assert.ok(!JSON.stringify(data).includes(a.user.email))
  assert.throws(()=>s.teamBattles.acknowledge(a.user.id,r.id,'result',start+10),/kết quả/)
 }finally{s.close()}
})
test('finished result is shown once per participant without crediting the reward again',()=>{
 const {s,make,enter,score,login}=fixture()
 try{
  const r=make(),a=enter(r,'a','a'),b=enter(r,'b','b');score(a,10);score(b,1)
  let data=s.teamBattles.engagement(a.user.id,end)
  assert.equal(data.prompt,'result');assert.equal(data.battle.me.reward,10000000)
  const balance=JSON.parse(s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(a.user.id).state).coins
  s.teamBattles.acknowledge(a.user.id,r.id,'result',end+1)
  s.teamBattles.acknowledge(a.user.id,r.id,'result',end+2)
  data=s.teamBattles.engagement(a.user.id,end+3)
  assert.equal(data.prompt,null)
  assert.equal(JSON.parse(s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(a.user.id).state).coins,balance)
  assert.throws(()=>s.teamBattles.acknowledge(login('outsider').user.id,r.id,'result',end+4),/kết quả/)
 }finally{s.close()}
})

test('team standings rank by valid XP, tie fairly and expose contributors only to their own team',()=>{
 const {s,make,enter,score}=fixture()
 try{
  const r=make(),a=enter(r,'a','a'),b=enter(r,'b','b');score(a,3);score(b,2)
  let result=s.teamBattles.standings(null,r.id,base+2)
  assert.ok(result.battle.teams.every(t=>t.rank===null))
  result=s.teamBattles.standings(null,r.id,start+5)
  assert.deepEqual(result.battle.teams.map(t=>[t.key,t.rank,t.averageXp]),[['a',1,30],['b',2,20]])
  assert.ok(result.battle.teams.every(t=>!('leaders'in t)))
  result=s.teamBattles.standings(a.user.id,r.id,start+5)
  assert.equal(result.battle.me.xp,30)
  assert.equal(result.battle.teams[0].leaders[0].name,'a')
  assert.ok(!('leaders'in result.battle.teams[1]))
  score(b,3)
  assert.deepEqual(s.teamBattles.standings(null,r.id,start+5).battle.teams.map(t=>t.rank),[1,1])
  const final=s.teamBattles.standings(null,r.id,end)
  score(a,4,end+1)
  assert.deepEqual(s.teamBattles.standings(null,r.id,end+2).battle.teams,final.battle.teams)
 }finally{s.close()}
})

test('average XP excludes zero XP members and a smaller active team can beat a larger total',()=>{
 const {s,make,enter,score,login}=fixture()
 try{
  const r=make(),a=enter(r,'avg-a','a'),b=enter(r,'avg-b','b'),a2=enter(r,'avg-a2','a'),idle=enter(r,'avg-idle','b')
  score(a,10);score(a2,10);score(b,15)
  let view=s.teamBattles.standings(b.user.id,r.id,start+10)
  assert.equal(view.battle.teams[0].key,'b');assert.equal(view.battle.teams[0].averageXp,150)
  assert.equal(view.battle.teams[0].activeMembers,1);assert.equal(view.battle.teams[0].members,2)
  assert.equal(s.teamBattles.view(null,r.id,start+10).battle.teams.find(team=>team.key==='a').xp,200);assert.equal(view.battle.teams[1].averageXp,100)
  view=s.teamBattles.view(b.user.id,r.id,end)
  assert.equal(view.battle.winner,'b');assert.equal(view.battle.me.reward,10000000)
  assert.equal(view.battle.teams.find(t=>t.key==='b').activeMembers,1)
  s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(b.user.id)
  s.db.prepare('DELETE FROM learning_progress WHERE user_id=?').run(a.user.id)
  const after=s.teamBattles.standings(null,r.id,end+100)
  assert.equal(after.battle.teams[0].key,'b');assert.equal(after.battle.teams[0].averageXp,150)
  assert.equal(s.teamBattles.view(idle.user.id,r.id,end+100).battle.me.reward,0)
 }finally{s.close()}
})
test('equal averages tie even with different totals; positive XP below payout threshold still counts',()=>{
 const {s,make,enter,score}=fixture()
 try{
  const r=make(),a=enter(r,'tie-a','a'),b=enter(r,'tie-b','b'),a2=enter(r,'tie-a2','a'),b2=enter(r,'tie-idle','b')
  score(a,3);score(a2,1);score(b,2)
  const board=s.teamBattles.standings(null,r.id,start+5)
  assert.deepEqual(board.battle.teams.map(t=>t.rank),[1,1])
  assert.deepEqual(board.battle.teams.map(t=>t.averageXp),[20,20])
  assert.deepEqual(s.teamBattles.view(null,r.id,start+5).battle.teams.map(t=>t.activeMembers),[2,1])
  assert.equal(s.teamBattles.view(a.user.id,r.id,end).battle.winner,'tie')
  assert.equal(s.teamBattles.view(b2.user.id,r.id,end).battle.me.reward,0)
 }finally{s.close()}
})

test('average comparisons use exact ratios, not displayed rounded values',()=>{
 assert.equal(compareTeamAverage({xp:10000,activeMembers:100},{xp:1500,activeMembers:10}),-1)
 assert.equal(compareTeamAverage({xp:10004,activeMembers:1000},{xp:10003,activeMembers:1000}),1)
 assert.equal(compareTeamAverage({xp:0,activeMembers:0},{xp:0,activeMembers:0}),0)
 assert.equal(compareTeamAverage({xp:0,activeMembers:0},{xp:10,activeMembers:1}),-1)
})

test('public boards and engagement only include member counts for the requesting team',()=>{
 const {s,make,enter,score}=fixture()
 try{
  const r=make(),a=enter(r,'private-a','a'),b=enter(r,'private-b','b');score(a,2);score(b,3)
  const publicBoard=s.teamBattles.standings(null,r.id,start+10)
  for(const team of publicBoard.battle.teams)for(const field of ['members','activeMembers','eligible'])assert.ok(!(field in team))
  const own=s.teamBattles.standings(a.user.id,r.id,start+10).battle
  assert.equal(own.teams.find(t=>t.key==='a').members,1)
  assert.equal(own.teams.find(t=>t.key==='a').activeMembers,1)
  for(const field of ['members','activeMembers','eligible'])assert.ok(!(field in own.teams.find(t=>t.key==='b')))
  const engagement=s.teamBattles.engagement(a.user.id,start+10).battle
  assert.equal(engagement.teams.find(t=>t.key==='a').activeMembers,1)
  assert.ok(!('activeMembers' in engagement.teams.find(t=>t.key==='b')))
  assert.ok(!('xp' in own.teams.find(t=>t.key==='b')))
  assert.ok(!('xp' in engagement.teams.find(t=>t.key==='b')))
  assert.ok(s.teamBattles.standings(null,r.id,end).battle.teams.every(team=>typeof team.xp==='number'))
 }finally{s.close()}
})

test('only enabled admins see both full ranked rosters including zero XP members',()=>{
 const {s,admin,make,enter,score}=fixture()
 try{
  const r=make(),a=enter(r,'rank-a','a'),b=enter(r,'rank-b','b'),zero=enter(r,'zero-a','a')
  score(a,2);score(b,3)
  const battle=s.teamBattles.standings(admin.user.id,r.id,start+10).battle
  const teamA=battle.teams.find(t=>t.key==='a'),teamB=battle.teams.find(t=>t.key==='b')
  assert.equal(teamA.members,2);assert.equal(teamB.members,1)
  assert.deepEqual(teamA.roster.map(m=>[m.name,m.xp,m.rank]),[['rank-a',20,1],['zero-a',0,null]])
  assert.deepEqual(teamB.roster.map(m=>[m.name,m.xp,m.rank]),[['rank-b',30,1]])
  for(const user of [null,a.user.id,b.user.id,zero.user.id]){
   for(const team of s.teamBattles.standings(user,r.id,start+10).battle.teams)assert.ok(!('roster' in team))
  }
  s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(admin.user.id)
  for(const team of s.teamBattles.standings(admin.user.id,r.id,start+10).battle.teams){assert.ok(!('roster' in team));assert.ok(!('members' in team))}
 }finally{s.close()}
})

test('late joining remains open through the live round and only XP earned after joining counts',()=>{
 const {s,make,login,score,enter}=fixture()
 try{
  const r=make(),late=login('late-live'),joinedAt=start+60000
  enter(r,'existing-a','a');enter(r,'existing-b','b')
  score(late,2,start+1)
  let prompt=s.teamBattles.engagement(late.user.id,joinedAt-1)
  assert.equal(prompt.prompt,'selection');assert.equal(prompt.battle.status,'live')
  assert.ok(prompt.battle.teams.every(t=>t.canJoin))
  s.teamBattles.acknowledge(late.user.id,r.id,'selection',joinedAt-1)
  assert.equal(s.teamBattles.engagement(late.user.id,joinedAt).prompt,null)
  s.teamBattles.join(late.user.id,r.id,'a',joinedAt)
  assert.equal(s.teamBattles.view(late.user.id,r.id,joinedAt).battle.me.xp,0)
  const [course,lesson]=lessons[2]
  s.db.prepare('INSERT INTO learning_progress(user_id,course,lesson,completed,updated_at,completed_at) VALUES(?,?,?,1,?,?)').run(late.user.id,course,lesson,joinedAt,joinedAt)
  assert.equal(s.teamBattles.view(late.user.id,r.id,joinedAt+1).battle.me.xp,10)
  assert.throws(()=>s.teamBattles.join(late.user.id,r.id,'b',joinedAt+1),/không thể đổi/)
  const last=login('last-second')
  assert.equal(s.teamBattles.view(last.user.id,r.id,end-1).battle.teams.find(t=>t.key==='b').canJoin,true)
  s.teamBattles.join(last.user.id,r.id,'b',end-1)
  assert.throws(()=>s.teamBattles.join(login('too-late').user.id,r.id,'a',end),/khóa chọn đội/)
  assert.throws(()=>s.teamBattles.acknowledge(last.user.id,r.id,'selection',end),/khóa chọn đội/)
  assert.equal(s.teamBattles.engagement(login('no-prompt').user.id,end).prompt,null)
 }finally{s.close()}
})

test('admin chooses and edits each round prize pool; invalid, stale and ended edits are rejected',()=>{
 const {s,make,admin,login}=fixture()
 try{
  const r=make({prizePool:20000000})
  assert.equal(r.prizePool,20000000)
  assert.equal(s.teamBattles.updatePrizePool(admin.user.id,r.id,30000000,20000000,start+1).prizePool,30000000)
  assert.equal(s.teamBattles.view(null,r.id,start+2).battle.prizePool,30000000)
  assert.throws(()=>s.teamBattles.updatePrizePool(login('not-admin').user.id,r.id,40000000,30000000,start+3),/quản trị/)
  assert.throws(()=>s.teamBattles.updatePrizePool(admin.user.id,r.id,40000000,20000000,start+3),/vừa thay đổi/)
  for(const value of [0,-10,11,10.5,'10000000',10000000010])assert.throws(()=>s.teamBattles.updatePrizePool(admin.user.id,r.id,value,30000000,start+3),/Quỹ thưởng/)
  assert.throws(()=>s.teamBattles.updatePrizePool(admin.user.id,r.id,40000000,30000000,end),/kết thúc/)
  assert.equal(s.db.prepare("SELECT COUNT(*) n FROM admin_events WHERE action='team-battle.prize-pool'").get().n,1)
 }finally{s.close()}
})
test('settlement uses the saved edited prize pool and ties divide exactly that pool',()=>{
 for(const tie of [false,true]){
  const {s,make,admin,enter,score}=fixture()
  try{
   const r=make(),a=enter(r,'pool-a','a'),b=enter(r,'pool-b','b')
   score(a,20);score(b,tie?20:10)
   s.teamBattles.updatePrizePool(admin.user.id,r.id,30000000,defaultTeamPrizePool,start+10)
   const result=s.teamBattles.view(a.user.id,r.id,end)
   assert.equal(result.battle.distributed,30000000)
   assert.equal(result.battle.me.reward,tie?15000000:30000000)
   const balance=s.garden(a.user.id).coins
   s.teamBattles.settle(end+1);assert.equal(s.garden(a.user.id).coins,balance)
   assert.throws(()=>s.teamBattles.updatePrizePool(admin.user.id,r.id,40000000,30000000,end+2),/kết thúc/)
  }finally{s.close()}
 }
})
test('legacy pool migration increases open rounds once and preserves settled historical pools',()=>{
 const {s,make,admin}=fixture()
 try{
  const past=s.teamBattles.create(admin.user.id,{title:'Old result',teamA:'Dưa',teamB:'Dừa',startsAt:base-2*86400000,endsAt:base-86400000,capacity:100,minXp:100,prizePool:1000000},base-3*86400000)
  s.teamBattles.settle(base)
  const current=make()
  s.db.exec('ALTER TABLE team_battles DROP COLUMN prize_pool')
  const service=createTeamBattles(s.db,catalog)
  assert.equal(service.view(null,past.id,base).battle.prizePool,1000000)
  assert.equal(service.view(null,current.id,base).battle.prizePool,10000000)
  service.updatePrizePool(admin.user.id,current.id,25000000,10000000,base+1)
  assert.equal(createTeamBattles(s.db,catalog).view(null,current.id,base+2).battle.prizePool,25000000)
 }finally{s.close()}
})
test('prize pool API requires admin and same origin and persists the edited value',async()=>{
 const {s,make,admin,login}=fixture(),r=make(),u=login('pool-api')
 const server=createAuthServer({origin:'http://localhost',store:s,provider:{},configured:false})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url=`http://127.0.0.1:${server.address().port}/api/admin/team-battles/${r.id}`
 const call=(session,origin='http://localhost',body={prizePool:25000000,expectedPrizePool:defaultTeamPrizePool})=>fetch(url,{method:'PATCH',headers:{origin,cookie:session?`datalab_session=${session}`:'','Content-Type':'application/json'},body:JSON.stringify(body)})
 try{
  assert.equal((await call(null)).status,401)
  assert.equal((await call(u.sessionToken)).status,403)
  assert.equal((await call(admin.sessionToken,'http://wrong.test')).status,403)
  const response=await call(admin.sessionToken);assert.equal(response.status,200);assert.equal((await response.json()).battle.prizePool,25000000)
  assert.equal((await call(admin.sessionToken)).status,409)
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));s.close()}
})

test('unlimited capacity permits balanced joining without a member cap; edits preserve existing members',()=>{
 const {s,make,admin,enter,login}=fixture()
 try{
  const r=make({capacity:1});enter(r,'limit-a','a');enter(r,'limit-b','b')
  const next=login('next')
  assert.equal(s.teamBattles.engagement(next.user.id,start).prompt,null)
  assert.equal(s.teamBattles.updateCapacity(admin.user.id,r.id,0,1,start).capacity,0)
  assert.equal(s.teamBattles.engagement(next.user.id,start+1).prompt,'selection')
  assert.ok(s.teamBattles.view(next.user.id,r.id,start+1).battle.teams.every(t=>t.canJoin))
  s.teamBattles.join(next.user.id,r.id,'a',start+2)
  assert.equal(s.teamBattles.view(login('balance').user.id,r.id,start+3).battle.teams.find(t=>t.key==='a').canJoin,true)
  s.teamBattles.join(login('next-b').user.id,r.id,'b',start+3)
  assert.throws(()=>s.teamBattles.updateCapacity(admin.user.id,r.id,1,0,start+4),/nhỏ hơn/)
  assert.throws(()=>s.teamBattles.updateCapacity(admin.user.id,r.id,5,1,start+4),/vừa thay đổi/)
  assert.throws(()=>s.teamBattles.updateCapacity(next.user.id,r.id,5,0,start+4),/quản trị/)
  for(const capacity of [-1,1.5,1001,null,'0'])assert.throws(()=>s.teamBattles.updateCapacity(admin.user.id,r.id,capacity,0,start+4),/giới hạn/)
  assert.equal(s.teamBattles.updateCapacity(admin.user.id,r.id,2,0,start+4).capacity,2)
  assert.equal(s.db.prepare('SELECT COUNT(*) n FROM team_battle_members WHERE battle_id=?').get(r.id).n,4)
  assert.throws(()=>s.teamBattles.updateCapacity(admin.user.id,r.id,0,2,end),/kết thúc/)
 }finally{s.close()}
})
test('new rounds can have unlimited capacity and only admins may edit through the API',async()=>{
 const {s,make,admin,login}=fixture(),r=make({capacity:0}),u=login('capacity-api')
 assert.equal(r.capacity,0)
 const server=createAuthServer({origin:'http://localhost',store:s,provider:{},configured:false})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url=`http://127.0.0.1:${server.address().port}/api/admin/team-battles/${r.id}`
 const call=(session,origin='http://localhost',body={capacity:250,expectedCapacity:0})=>fetch(url,{method:'PATCH',headers:{origin,cookie:session?`datalab_session=${session}`:'','Content-Type':'application/json'},body:JSON.stringify(body)})
 try{
  assert.equal((await call(null)).status,401);assert.equal((await call(u.sessionToken)).status,403)
  assert.equal((await call(admin.sessionToken,'http://bad.test')).status,403)
  const response=await call(admin.sessionToken);assert.equal(response.status,200);assert.equal((await response.json()).battle.capacity,250)
  assert.equal((await call(admin.sessionToken)).status,409)
  assert.equal((await call(admin.sessionToken,'http://localhost',{capacity:0,expectedCapacity:250})).status,200)
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));s.close()}
})

for(const leading of ['a','b'])test(`team ${leading} can lead by 20 members but never 21; join availability agrees with enforcement`,()=>{
 const {s,make,login}=fixture();try{
  const r=make({capacity:0}),other=leading==='a'?'b':'a',viewer=login('viewer')
  for(let i=0;i<20;i++)s.teamBattles.join(login(`lead-${i}`).user.id,r.id,leading,base+1)
  let view=s.teamBattles.view(viewer.user.id,r.id,start+1).battle
  assert.equal(view.teams.find(t=>t.key===leading).canJoin,false);assert.equal(view.teams.find(t=>t.key===other).canJoin,true)
  const prompt=s.teamBattles.engagement(viewer.user.id,start+1).battle;assert.equal(prompt.teams.find(t=>t.key===leading).canJoin,false)
  assert.throws(()=>s.teamBattles.join(viewer.user.id,r.id,leading,start+1),/20 người/)
  s.teamBattles.join(login('catchup').user.id,r.id,other,start+2)
  view=s.teamBattles.view(viewer.user.id,r.id,start+2).battle;assert.equal(view.teams.find(t=>t.key===leading).canJoin,true)
  s.teamBattles.join(viewer.user.id,r.id,leading,start+3)
  const members=s.db.prepare('SELECT team,COUNT(*) n FROM team_battle_members WHERE battle_id=? GROUP BY team').all(r.id);assert.equal(Math.abs(members[0].n-members[1].n),20)
 }finally{s.close()}
})
