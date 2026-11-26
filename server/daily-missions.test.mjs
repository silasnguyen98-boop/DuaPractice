import {creditGardenCoins} from './garden.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore} from './store.mjs'
import {createDailyMissions} from './daily-missions.mjs'
import {createAuthServer} from './auth.mjs'
const now=Date.parse('2026-11-06T05:00:00Z'),catalog={'theory/test':['one','two','three'],'practice/test':['one']}
function fixture(path=':memory:'){
 const s=createStore(path),u=s.signIn({sub:'missions',email:'missions@example.test',name:'Bạn chăm học',email_verified:true},86400000),m=createDailyMissions(s.db,catalog)
 const done=(course,lesson,at=now)=>s.db.prepare('INSERT OR REPLACE INTO learning_progress(user_id,course,lesson,completed,completed_at,updated_at) VALUES(?,?,?,1,?,?)').run(u.user.id,course,lesson,at,at)
 const balance=()=>{const row=s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(u.user.id);return row?JSON.parse(row.state).coins:0}
 const all=()=>{for(const lesson of catalog['theory/test'])done('theory/test',lesson);done('practice/test','one');m.visit(u.user.id,now)}
 return {s,u,m,done,balance,all}
}
test('missions count first completions in the Vietnam day and reading a wallet is not a garden visit',()=>{
 const {s,u,m,done}=fixture()
 try{
  done('theory/test','one',now-86400000)
  s.db.prepare('UPDATE learning_progress SET updated_at=? WHERE user_id=?').run(now,u.user.id)
  done('theory/invalid','fake');done('practice/test','one',now+86400000)
  s.garden(u.user.id)
  let state=m.view(u.user.id,now)
  assert.equal(state.day,'2026-11-06');assert.equal(state.complete,0)
  done('theory/test','two');done('practice/test','one')
  state=m.view(u.user.id,now)
  assert.equal(state.complete,2);assert.equal(state.missions.find(m=>m.id==='xp').progress,30)
  assert.equal(state.missions.find(m=>m.id==='garden').complete,false)
  m.visit(u.user.id,now);m.visit(u.user.id,now)
  assert.equal(s.db.prepare('SELECT COUNT(*) n FROM daily_mission_visits').get().n,1)
  assert.equal(m.view(u.user.id,now).complete,3)
 }finally{s.close()}
})
test('four rewards and the 50,000 DUA bundle total 105,000 once without extra XP',()=>{
 const {s,u,m,all,balance}=fixture()
 try{
  assert.throws(()=>m.claim(u.user.id,'bundle','2026-11-06',now),/Hoàn thành/)
  all();assert.deepEqual(m.view(u.user.id,now).missions.map(m=>m.reward),[100000,200000,200000,50000]);const before=balance(),progress=s.db.prepare('SELECT COUNT(*) n FROM learning_progress').get().n
  const bundle=m.claim(u.user.id,'bundle','2026-11-06',now)
  assert.equal(bundle.awarded,500000);assert.equal(bundle.bundle.claimed,true)
  for(const id of ['theory','practice','xp','garden'])assert.ok(m.claim(u.user.id,id,'2026-11-06',now).awarded>0)
  for(const id of ['bundle','theory','practice','xp','garden'])assert.equal(m.claim(u.user.id,id,'2026-11-06',now).awarded,0)
  assert.equal(balance()-before,1050000)
  assert.equal(s.db.prepare('SELECT COUNT(*) n FROM learning_progress').get().n,progress)
  assert.equal(s.db.prepare("SELECT SUM(amount) n FROM garden_coin_events WHERE event LIKE 'arena:daily-mission:%'").get().n,1050000)
 }finally{s.close()}
})
test('midnight resets missions and rejects claims from the old day; abandoned rewards do not roll over',()=>{
 const {s,u,m,all}=fixture()
 try{
  all();m.claim(u.user.id,'theory','2026-11-06',now)
  const before=Date.parse('2026-11-06T16:59:59Z'),after=before+1000
  assert.equal(m.view(u.user.id,before).complete,4)
  const next=m.view(u.user.id,after)
  assert.equal(next.day,'2026-11-07');assert.equal(next.complete,0);assert.equal(next.bundle.claimed,false)
  assert.throws(()=>m.claim(u.user.id,'bundle','2026-11-06',after),/ngày mới/)
  assert.throws(()=>m.claim(u.user.id,'bundle','2026-11-07',after),/Hoàn thành/)
 }finally{s.close()}
})
test('failed credit rolls back claims and ledger; admin and disabled users cannot claim',()=>{
 const {s,u,m,all,balance}=fixture()
 try{
  all();const before=balance()
  s.db.exec("CREATE TRIGGER fail_daily BEFORE INSERT ON garden_coin_events WHEN NEW.event LIKE 'arena:daily-mission:%' BEGIN SELECT RAISE(ABORT,'credit failed'); END")
  assert.throws(()=>m.claim(u.user.id,'bundle','2026-11-06',now),/credit failed/)
  assert.equal(balance(),before);assert.equal(s.db.prepare('SELECT COUNT(*) n FROM daily_mission_claims').get().n,0)
  s.db.exec('DROP TRIGGER fail_daily');s.setRole(u.user.email,'admin')
  assert.throws(()=>m.claim(u.user.id,'bundle','2026-11-06',now),/Admin/)
  s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(u.user.id)
  assert.throws(()=>m.view(u.user.id,now),/đăng nhập/)
 }finally{s.close()}
})
test('claims and garden visit survive restart',()=>{
 const dir=mkdtempSync(join(tmpdir(),'daily-mission-')),path=join(dir,'auth.sqlite'),f=fixture(path)
 try{
  f.all();f.m.claim(f.u.user.id,'bundle','2026-11-06',now);f.s.close()
  const s=createStore(path)
  try{const m=createDailyMissions(s.db,catalog);assert.equal(m.view(f.u.user.id,now).bundle.claimed,true);assert.equal(m.claim(f.u.user.id,'bundle','2026-11-06',now).awarded,0)}finally{s.close()}
 }finally{rmSync(dir,{recursive:true,force:true})}
})
test('API requires a session and same origin, uses server date and records only explicit visits',async()=>{
 const {s,u}=fixture(),server=createAuthServer({origin:'http://localhost',store:s,provider:{},configured:false,advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const root=`http://127.0.0.1:${server.address().port}/api/learning/daily-missions`
 const call=(path='',body,origin='http://localhost',session=u.sessionToken)=>fetch(root+path,{method:body?'POST':'GET',headers:{origin,cookie:session?`datalab_session=${session}`:'','Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})
 try{
  assert.equal((await call('',undefined,'http://localhost','')).status,401)
  const state=await(await call()).json();assert.equal(state.missions.find(m=>m.id==='garden').complete,false)
  assert.equal((await call('/visit-garden',{},'http://evil.test')).status,403)
  const visited=await(await call('/visit-garden',{})).json();assert.equal(visited.missions.find(m=>m.id==='garden').complete,true)
  const claims=await Promise.all([call('/claim',{mission:'garden',day:visited.day,amount:999999}),call('/claim',{mission:'garden',day:visited.day})])
  const amounts=await Promise.all(claims.map(async r=>(await r.json()).awarded));assert.deepEqual(amounts.sort((a,b)=>a-b),[0,50000])
  assert.equal((await call('/claim',{mission:'bundle',day:visited.day})).status,409)
  assert.equal((await call('/claim',{mission:'invalid',day:visited.day})).status,400)
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));s.close()}
})

test('previously claimed rewards retain their paid amount and cannot be claimed again at the new price',()=>{
 const {s,u,m,all,balance}=fixture()
 try{
  all()
  s.db.prepare('INSERT INTO daily_mission_claims VALUES(?,?,?,?,?)').run(u.user.id,'2026-11-06','theory',20000,now)
  creditGardenCoins(s.db,u.user.id,{event:'arena:daily-mission:2026-11-06:theory',amount:20000,label:'Legacy mission'},now)
  const before=balance(),status=m.view(u.user.id,now)
  assert.equal(status.missions.find(x=>x.id==='theory').reward,20000)
  assert.equal(status.missions.find(x=>x.id==='practice').reward,200000)
  assert.equal(m.claim(u.user.id,'theory','2026-11-06',now).awarded,0)
  assert.equal(balance(),before)
  assert.equal(m.claim(u.user.id,'garden','2026-11-06',now).awarded,50000)
 }finally{s.close()}
})
