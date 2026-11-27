import assert from 'node:assert/strict'
import {test} from 'node:test'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
import {creditGardenCoins,createGarden} from './garden.mjs'
import {createDailyMissions} from './daily-missions.mjs'
import {createDailyMissionActivity} from './daily-mission-activity.mjs'
import {createQuizBank} from './quiz-bank.mjs'

const now=Date.parse('2026-11-27T05:00:00Z'),day='2026-11-27',start=Date.parse(day+'T00:00:00+07:00'),tomorrow=start+86400000
const catalog={'theory/test':['one','two','three'],'practice/test':['one']}
const bounds={silver:[500_000,1_000_000],gold:[5_000_000,10_000_000],diamond:[5_000_000,30_000_000]}
const inRange=(amount,tier)=>assert.ok(amount>=bounds[tier][0]&&amount<=bounds[tier][1]&&amount%10===0, `${tier}: ${amount}`)
const mission=(state,id)=>state.missions.find(m=>m.id===id)

function fixture(path=':memory:'){
 const store=createStore(path)
 function sign(name){return store.signIn({sub:name,email:`${name}@example.test`,name,email_verified:true},86400000)}
 const user=sign('learner'),admin=sign('reviewer'),id=user.user.id
 store.setRole(admin.user.email,'admin')
 const service=createDailyMissions(store.db,catalog),garden=createGarden(store.db,catalog),activity=createDailyMissionActivity(store.db)
 const done=(course,lesson,at=now)=>store.db.prepare('INSERT OR REPLACE INTO learning_progress(user_id,course,lesson,completed,completed_at,updated_at) VALUES(?,?,?,1,?,?)').run(id,course,lesson,at,at)
 const balance=()=>{const row=store.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(id);return row?JSON.parse(row.state).coins:0}
 const correct=(number,at=now)=>{for(let index=0;index<number;index++)creditGardenCoins(store.db,id,{event:`arena:cafe-teacher:round:${at}:${index}`,amount:1000,label:'Đúng'},at)}
 const care=(at=now)=>garden.action(id,{type:'plant',plot:0,flower:'daisy',version:garden.sync(id,at).version},at)
 const submit=(postId='daily_post_a',at=now)=>service.threads.submit(id,{day,accepted:true,postUrl:`https://threads.net/@learner/post/${postId}?x=1`},at)
 const approve=(entry,at=now)=>service.threads.review(admin.user.id,entry.id,{status:'approved',requestedAt:entry.requestedAt},at)
 function completeOthers(){
  correct(5);care();activity.record(id,'quiz',now)
  for(const lesson of catalog['theory/test'])done('theory/test',lesson)
  done('practice/test','one')
 }
 return {store,service,user,admin,id,sign,done,balance,correct,care,submit,approve,completeOthers}
}

test('daily progress follows verified learning, distinct correct answers and successful garden activity',t=>{
 const f=fixture();t.after(f.store.close)
 const {store,service,id,done,correct,care}=f
 done('theory/test','one',start-1)
 store.db.prepare('UPDATE learning_progress SET updated_at=? WHERE user_id=?').run(now,id)
 done('theory/invalid','fake');done('practice/test','one',tomorrow)
 store.garden(id)
 let state=service.view(id,now)
 assert.equal(state.day,day);assert.equal(state.complete,0);assert.equal(state.total,7)
 assert.equal(mission(state,'garden').complete,false)
 done('theory/test','two');done('practice/test','one');correct(3)
 state=service.view(id,now)
 assert.equal(state.complete,2);assert.equal(mission(state,'xp').progress,30)
 assert.equal(mission(state,'teacher').progress,3)
 correct(3);assert.equal(mission(service.view(id,now),'teacher').progress,3)
 correct(2,now+1000);care()
 state=service.view(id,now+1000)
 assert.equal(state.complete,4);assert.equal(mission(state,'teacher').progress,5)
 assert.equal(mission(state,'garden').progress,1)
 assert.equal(mission(service.view(id,tomorrow),'garden').progress,0)
})

test('five silver, two gold and the diamond chest each pay once in the requested range without XP',t=>{
 const f=fixture();t.after(f.store.close)
 const {store,service,id,balance,completeOthers,submit,approve}=f
 assert.throws(()=>service.claim(id,'bundle',day,now),/Hoàn thành/)
 completeOthers()
 const entry=submit()
 assert.equal(service.view(id,now).complete,6)
 assert.throws(()=>service.claim(id,'threads',day,now),/Hoàn thành/)
 assert.throws(()=>service.claim(id,'bundle',day,now),/Hoàn thành/)
 approve(entry)
 const status=service.view(id,now),before=balance()
 assert.equal(status.complete,7)
 assert.deepEqual(status.missions.map(m=>m.tier),['gold','silver','silver','silver','silver','silver','gold'])
 const progress=store.db.prepare('SELECT COUNT(*) n FROM learning_progress').get().n
 let total=0
 for(const {id:chest,tier} of [...status.missions,{id:'bundle',tier:'diamond'}]){
  const result=service.claim(id,chest,day,now)
  inRange(result.awarded,tier)
  total+=result.awarded
  assert.equal(service.claim(id,chest,day,now).awarded,0)
 }
 assert.equal(balance()-before,total)
 assert.equal(store.db.prepare("SELECT SUM(amount) n FROM garden_coin_events WHERE event LIKE 'arena:daily-mission:%'").get().n,total)
 assert.equal(store.db.prepare('SELECT COUNT(*) n FROM learning_progress').get().n,progress)
})

test('Threads requires a new direct link and moderation, including approval after midnight',t=>{
 const f=fixture();t.after(f.store.close)
 const {store,service,id,sign,submit,approve,completeOthers}=f
 completeOthers()
 const entry=submit()
 assert.equal(submit('other_link').id,entry.id)
 assert.equal(entry.postUrl,'https://www.threads.com/@learner/post/daily_post_a')
 const other=sign('other')
 assert.throws(()=>service.threads.submit(other.user.id,{accepted:true,day,postUrl:'https://threads.com/@alternate/post/daily_post_a'},now),/đã được dùng/)
 assert.throws(()=>service.threads.submit(other.user.id,{accepted:true,day,postUrl:'https://threads.com/share/alias'},now),/trực tiếp/)
 assert.throws(()=>service.threads.review(id,entry.id,{status:'approved',requestedAt:entry.requestedAt},now),/không có quyền/)
 assert.equal(service.view(id,tomorrow).complete,0)
 assert.throws(()=>service.claim(id,'theory',day,tomorrow),/ngày mới/)
 assert.throws(()=>service.claim(id,'bundle',day,tomorrow),/ngày mới/)
 approve(entry,tomorrow+1000)
 const next=service.view(id,tomorrow+1000)
 assert.equal(next.day,'2026-11-28')
 assert.deepEqual(next.carryover,[{day,id:'threads',tier:'gold'},{day,id:'bundle',tier:'diamond'}])
 inRange(service.claim(id,'threads',day,tomorrow+1000).awarded,'gold')
 inRange(service.claim(id,'bundle',day,tomorrow+1000).awarded,'diamond')
 assert.equal(service.claim(id,'threads',day,tomorrow+1000).awarded,0)
 assert.equal(service.view(id,tomorrow+1000).carryover.length,0)
 const notification=store.db.prepare("SELECT link FROM notifications WHERE recipient_user_id=? AND title='Rương vàng Threads đã mở khóa'").all(id)
 assert.deepEqual(notification.map(row=>row.link),['/missions?tab=daily#daily-threads-carryover'])
})

test('failed wallet credit rolls back cleanly and previous rewards retain their amount',t=>{
 const f=fixture();t.after(f.store.close)
 const {store,service,user,id,balance,completeOthers}=f
 completeOthers()
 store.db.prepare('INSERT INTO daily_mission_claims VALUES(?,?,?,?,?)').run(id,day,'theory',20000,now)
 creditGardenCoins(store.db,id,{event:`arena:daily-mission:${day}:theory`,amount:20000,label:'Legacy mission'},now)
 const before=balance()
 assert.equal(mission(service.view(id,now),'theory').amount,20000)
 assert.equal(service.claim(id,'theory',day,now).awarded,0)
 assert.equal(mission(service.view(id,now),'practice').amount,undefined)
 store.db.exec("CREATE TRIGGER fail_daily BEFORE INSERT ON garden_coin_events WHEN NEW.event LIKE 'arena:daily-mission:%' BEGIN SELECT RAISE(ABORT,'credit failed'); END")
 assert.throws(()=>service.claim(id,'practice',day,now),/credit failed/)
 assert.equal(balance(),before)
 assert.equal(mission(service.view(id,now),'practice').claimed,false)
 store.db.exec('DROP TRIGGER fail_daily')
 inRange(service.claim(id,'practice',day,now).awarded,'silver')
 store.setRole(user.user.email,'admin')
 assert.throws(()=>service.claim(id,'xp',day,now),/Admin/)
 store.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(id)
 assert.throws(()=>service.view(id,now),/đăng nhập/)
})

test('garden progress and opened chests survive a restart',()=>{
 const dir=mkdtempSync(join(tmpdir(),'daily-mission-')),path=join(dir,'auth.sqlite'),f=fixture(path)
 try{
  f.care()
  const amount=f.service.claim(f.id,'garden',day,now).awarded
  f.store.close()
  const store=createStore(path)
  try{
   const m=createDailyMissions(store.db,catalog)
   assert.equal(mission(m.view(f.id,now),'garden').amount,amount)
   assert.equal(m.claim(f.id,'garden',day,now).awarded,0)
  }finally{store.close()}
 }finally{rmSync(dir,{recursive:true,force:true})}
})

test('mission APIs authorize sessions, credit submitted quizzes, moderate Threads and prevent concurrent payout',async t=>{
 const f=fixture(),{store,user,admin,id}=f
 const origin='http://localhost',server=createAuthServer({origin,store,provider:{},configured:false,advancedRunner:null})
 t.after(async()=>{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));store.close()})
 await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve))
 const api=`http://127.0.0.1:${server.address().port}/api`,daily='/learning/daily-missions'
 const send=(path,body,{method=body?'POST':'GET',session=user,from=origin}={})=>fetch(api+path,{
  method,headers:{Origin:from,Cookie:session?`datalab_session=${session.sessionToken}`:'','Content-Type':'application/json'},
  ...(body?{body:JSON.stringify(body)}:{}),
 })
 const state=async()=>await (await send(daily)).json()
 assert.equal((await send(daily,null,{session:null})).status,401)
 assert.equal((await send(daily+'/threads',{}, {from:'http://other.test'})).status,403)
 const {day:today}=await state()
 assert.equal((await send(daily+'/claim',{mission:'garden',day:today})).status,409)
 assert.equal(mission(await (await send(daily+'/visit-garden',{})).json(),'garden').complete,false)
 const {garden}=await (await send('/learning/garden')).json()
 assert.equal((await send('/learning/garden',{type:'plant',plot:0,flower:'daisy',version:garden.version})).status,200)
 assert.equal(mission(await state(),'garden').complete,true)
 const duplicate=await Promise.all([send(daily+'/claim',{mission:'garden',day:today,amount:99999999}),send(daily+'/claim',{mission:'garden',day:today})])
 const amounts=(await Promise.all(duplicate.map(async response=>(await response.json()).awarded))).sort((a,b)=>a-b)
 assert.equal(amounts[0],0);inRange(amounts[1],'silver')

 const quizId='biz-sales',answers=createQuizBank(store.db).get(quizId).questions.map(q=>(q.correct+1)%q.options.length)
 assert.equal((await send('/learning/quiz',{id:quizId,action:'enroll'})).status,200)
 assert.equal(mission(await state(),'quiz').complete,false)
 assert.equal((await send('/learning/quiz',{id:quizId,action:'submit',revision:0,answers})).status,200)
 assert.equal(mission(await state(),'quiz').complete,true)

 const submitted=await send(daily+'/threads',{day:today,accepted:true,postUrl:'https://www.threads.com/@demo/post/mission_api'})
 assert.equal((await submitted.json()).thread.status,'pending')
 const queue='/admin/community-missions?scope=daily&status=pending'
 assert.equal((await send(queue)).status,403)
 const {claims}=await (await send(queue,null,{session:admin})).json()
 assert.equal(claims.length,1)
 const post=claims[0]
 assert.equal((await send(`/admin/community-missions/${post.id}?scope=daily`,{status:'approved',requestedAt:post.requestedAt},{method:'PATCH',session:admin})).status,200)
 assert.equal(mission(await state(),'threads').complete,true)
 const gold=await (await send(daily+'/claim',{mission:'threads',day:today})).json()
 inRange(gold.awarded,'gold')
 assert.equal(store.db.prepare("SELECT COUNT(*) n FROM garden_coin_events WHERE user_id=? AND event=?").get(id,`arena:daily-mission:${today}:threads`).n,1)
})
