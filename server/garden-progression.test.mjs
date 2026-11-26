import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createGarden} from './garden.mjs'
const now=Date.parse('2026-10-21T08:00:00+07:00')
function setup(){const store=createStore(':memory:');const {user}=store.signIn({sub:'progression',email:'progression@test.local',email_verified:true},60000);const engine=createGarden(store.db,{'theory/test':['read-1'],'practice/test':['solve-1','solve-2','solve-3','solve-4','solve-5']});return {store,id:user.id,engine}}
test('flowers grow offline by server time, care accelerates them and old plants migrate safely',()=>{
 const {store,id,engine}=setup()
 try{
  const g=engine.sync(id,now)
  let next=engine.action(id,{type:'plant',plot:0,flower:'daisy',catalogVersion:2,version:g.version},now)
  next=engine.sync(id,now+75000);assert.equal(next.plots[0].growth,1)
  next=engine.action(id,{type:'fertilize',plot:0,catalogVersion:2,version:next.version},now+75000)
  assert.equal(next.plots[0].growth,3);assert.equal(next.plots[0].readyAt,now+150000)
  assert.throws(()=>engine.action(id,{type:'harvest',plot:0,catalogVersion:2,version:next.version},now+149000),/chưa nở/)
  next=engine.action(id,{type:'harvest',plot:0,catalogVersion:2,version:next.version},now+150000)
  assert.equal(next.coins,902);assert.equal(next.xp,0)
  next.plots[1]={flower:'rose',growth:3}
  store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(next),id)
  next=engine.sync(id,now+200000)
  assert.equal(next.plots[1].growth,3);assert.equal(next.plots[1].care,3)
  assert.equal(engine.sync(id,now+800000).plots[1].growth,6)
 }finally{store.close()}
})
test('study rewards require real elapsed heartbeats, survive sessions, pause idle and exclude duplicate tabs',()=>{
 const {store,id,engine}=setup()
 try{
  let result=engine.study(id,{course:'theory/test',active:true},now),session=result.session
  for(let n=1;n<=20;n++)result=engine.study(id,{course:'theory/test',active:true,session},now+n*15000)
  assert.equal(result.garden.study.seconds,300);assert.equal(result.garden.water,6)
  assert.equal(result.rewards.length,1)
  result=engine.study(id,{course:'theory/test',active:true,session},now+300000)
  assert.equal(result.garden.study.seconds,300);assert.equal(result.rewards.length,0)
  result=engine.study(id,{course:'theory/test',active:true,session},now+360000)
  assert.equal(result.garden.study.seconds,300)
  result=engine.study(id,{course:'theory/test',active:false,session},now+375000)
  result=engine.study(id,{course:'theory/test',active:true,session},now+390000)
  assert.equal(result.garden.study.seconds,300)
  const second=engine.study(id,{course:'theory/test',active:true},now+400000)
  result=engine.study(id,{course:'theory/test',active:false,session},now+410000)
  assert.equal(result.session,null)
  result=engine.study(id,{course:'theory/test',active:true,session:second.session},now+415000)
  assert.equal(result.garden.study.seconds,315)
  assert.throws(()=>engine.study(id,{course:'unknown',active:true},now),/không hợp lệ/)
 }finally{store.close()}
})
test('daily missions reward only actual completions, weekly milestones reset and XP recognizes learning',()=>{
 const {store,id,engine}=setup()
 try{
  const insert=store.db.prepare('INSERT INTO learning_progress(user_id,course,lesson,completed,updated_at,completed_at) VALUES(?,?,?,?,?,?)')
  insert.run(id,'theory/test','read-1',1,now,now)
  for(let n=1;n<=5;n++)insert.run(id,'practice/test',`solve-${n}`,1,now,now)
  let g=engine.sync(id,now)
  assert.equal(g.missions.find(m=>m.id.endsWith(':theory')).done,true)
  assert.equal(g.missions.filter(m=>m.done).length,3)
  assert.equal(g.seeds.rose,1);assert.equal(g.fertilizer,8)
  assert.equal(g.xp,110);assert.equal(g.level,2)
  const repeat=engine.sync(id,now);assert.equal(repeat.seeds.rose,1)
  g=engine.sync(id,now+86400000)
  assert.equal(g.missions.filter(m=>m.period==='daily'&&m.done).length,0)
  g=engine.sync(id,now+7*86400000)
  assert.equal(g.missions.filter(m=>m.done).length,0)
 }finally{store.close()}
})
test('study days split at Vietnam midnight and all time thresholds reward exactly once',()=>{
 const {store,id,engine}=setup()
 try{
  const start=Date.parse('2026-10-21T23:59:50+07:00')
  let result=engine.study(id,{course:'theory/test',active:true},start)
  result=engine.study(id,{course:'theory/test',active:true,session:result.session},start+15000)
  assert.equal(result.garden.study.seconds,5)
  const session=result.session
  for(let n=2;n<=242;n++)result=engine.study(id,{course:'theory/test',active:true,session},start+n*15000)
  assert.equal(result.garden.coins,100005)
  assert.equal(result.garden.seeds.sunflower,1)
  assert.equal(result.garden.seeds.rose,1)
  const rewards=store.db.prepare("SELECT event FROM garden_rewards WHERE user_id=? AND event LIKE 'study:%'").all(id)
  assert.equal(rewards.length,5)
  assert.equal(engine.sync(id,start+243*15000).coins,100005)
 }finally{store.close()}
})

test('study API requires enrollment, rejects foreign origins and never accepts client durations',async()=>{
 const {createAuthServer}=await import('./auth.mjs')
 const store=createStore(':memory:'),origin='http://localhost:5173'
 const one=store.signIn({sub:'study-api',email:'study-api@test.local',email_verified:true},60000)
 const server=createAuthServer({store,origin,provider:{}})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url=`http://127.0.0.1:${server.address().port}/api/learning/garden/study`
 const headers={Cookie:`datalab_session=${one.sessionToken}`,Origin:origin,'Content-Type':'application/json'}
 const post=(body,h=headers)=>fetch(url,{method:'POST',headers:h,body:JSON.stringify(body)})
 try{
  assert.equal((await post({course:'theory/sql',active:true},{})).status,401)
  assert.equal((await post({course:'theory/sql',active:true},{...headers,Origin:'https://wrong.test'})).status,403)
  assert.equal((await post({course:'theory/sql',active:true})).status,403)
  store.enroll(one.user.id,'theory/sql')
  const response=await post({course:'theory/sql',active:true,seconds:3600,now:Date.now()+3600000})
  assert.equal(response.status,200)
  const result=await response.json();assert.equal(result.garden.study.seconds,0)
  assert.equal((await post({course:'theory/sql',active:'yes'})).status,400)
  assert.equal((await post({course:'unknown',active:true})).status,403)
 }finally{await new Promise(resolve=>server.close(resolve));store.close()}
})

test('streak milestones and level-up gifts persist once, with exclusive decoration unavailable in shop',()=>{
 const {store,id,engine}=setup()
 try{
  for(let n=1;n<=5;n++)store.db.prepare('INSERT INTO learning_progress(user_id,course,lesson,completed,updated_at,completed_at) VALUES(?,?,?,?,?,?)').run(id,'practice/test',`solve-${n}`,1,now,now-7*86400000)
  for(let i=29;i>=0;i--)store.attendance(id,now-i*86400000)
  let g=engine.sync(id,now)
  assert.ok(g.decorations.includes('starlight'));assert.ok(g.decorations.includes('pot'))
  assert.equal(g.seeds.rose,2);assert.equal(g.level,2);assert.equal(g.seeds.sunflower,1)
  const before={water:g.water,rose:g.seeds.rose,sunflower:g.seeds.sunflower}
  g=engine.sync(id,now)
  assert.deepEqual({water:g.water,rose:g.seeds.rose,sunflower:g.seeds.sunflower},before)
  assert.throws(()=>engine.action(id,{type:'buy-decoration',decoration:'starlight',catalogVersion:2,version:g.version},now),/không hợp lệ/)
 }finally{store.close()}
})
