import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore} from './store.mjs'
import {createAnswerAccess} from './answer-access.mjs'
import {initialGardenState} from './garden.mjs'
import {redactSolutions,solutionEdit} from './answer-content-policy.mjs'
import {createAuthServer} from './auth.mjs'
const catalog=[{id:'theory/test',lessons:[{id:'one',exercise:'Question',answer:'private-one',worked:{steps:['private-step']}},{id:'two',answer:'private-two'}]}]
function fixture(path=':memory:'){
 const s=createStore(path),login=id=>s.signIn({sub:id,email:`${id}@example.test`,name:id,email_verified:true},86400000)
 const user=login('user'),other=login('other'),service=createAnswerAccess(s.db,{catalog})
 const wallet=(u,coins)=>s.db.prepare('INSERT INTO gardens(user_id,state) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET state=excluded.state').run(u.user.id,JSON.stringify({...initialGardenState(),coins}))
 const balance=u=>JSON.parse(s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(u.user.id).state).coins
 return {s,user,other,service,login,wallet,balance}
}
test('Free receives no solution; one confirmed purchase costs 10,000 DUA, unlocks the entire lesson and never charges twice',()=>{
 const {s,user,other,service,wallet,balance}=fixture()
 try{
  wallet(user,200000)
  const locked=service.view(user.user.id,'theory/test','one')
  assert.equal(locked.allowed,false);assert.equal(locked.price,100000);assert.ok(!('content'in locked))
  assert.throws(()=>service.purchase(user.user.id,'theory/test','one',false),/Xác nhận/)
  const first=service.purchase(user.user.id,'theory/test','one',true)
  assert.equal(first.charged,100000);assert.equal(first.content.answer,'private-one');assert.equal(first.content.worked.steps[0],'private-step');assert.equal(balance(user),100000)
  assert.equal(service.purchase(user.user.id,'theory/test','one',true).charged,0)
  assert.equal(balance(user),100000)
  assert.equal(service.view(user.user.id,'theory/test','two').allowed,false)
  assert.equal(service.view(other.user.id,'theory/test','one').allowed,false)
  assert.equal(s.db.prepare("SELECT COUNT(*) AS n,SUM(amount) AS amount FROM garden_coin_events WHERE event LIKE 'answer:%'").get().amount,-100000)
  service.purchase(user.user.id,'theory/test','two',true);assert.equal(balance(user),0)
 }finally{s.close()}
})
test('Plus, Pro and admin reveal at no cost; expired membership is locked and paid unlocks survive expiry and restart',()=>{
 const dir=mkdtempSync(join(tmpdir(),'dua-answer-')),path=join(dir,'auth.sqlite')
 const f=fixture(path);let s=f.s
 try{
  for(const role of ['plus','student','admin']){
   const u=f.login(role);s.setRole(u.user.email,role);f.wallet(u,120000)
   assert.equal(f.service.view(u.user.id,'theory/test','one').allowed,true)
   assert.equal(f.service.purchase(u.user.id,'theory/test','one',true).charged,0);assert.equal(f.balance(u),120000)
  }
  const expired=f.login('expired');s.setRole(expired.user.email,'plus');s.db.prepare('UPDATE users SET plus_expires_at=? WHERE id=?').run(Date.now()-1,expired.user.id)
  assert.equal(f.service.view(expired.user.id,'theory/test','one').allowed,false)
  f.wallet(f.user,100000);f.service.purchase(f.user.user.id,'theory/test','one',true)
  s.setRole(f.user.user.email,'plus');s.db.prepare('UPDATE users SET plus_expires_at=1 WHERE id=?').run(f.user.user.id)
  s.close();s=createStore(path)
  const service=createAnswerAccess(s.db,{catalog})
  const reopened=service.view(f.user.user.id,'theory/test','one')
  assert.equal(reopened.allowed,true);assert.equal(reopened.purchased,true)
  assert.equal(service.purchase(f.user.user.id,'theory/test','one',true).charged,0)
 }finally{s.close();rmSync(dir,{recursive:true,force:true})}
})
test('insufficient funds, inaccessible lessons, disabled accounts and invalid IDs never charge',()=>{
 const {s,user,service,wallet,balance}=fixture()
 try{
  wallet(user,4999)
  assert.throws(()=>service.purchase(user.user.id,'theory/test','one',true),/chưa đủ/)
  assert.throws(()=>service.purchase(user.user.id,'theory/test','missing',true),/Không tìm/)
  const blocked=createAnswerAccess(s.db,{catalog,hasAccess:()=>false})
  assert.throws(()=>blocked.purchase(user.user.id,'theory/test','one',true),/quyền học/)
  s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(user.user.id)
  assert.throws(()=>service.purchase(user.user.id,'theory/test','one',true),/đăng nhập/)
  assert.equal(balance(user),4999);assert.equal(s.db.prepare('SELECT COUNT(*) AS n FROM answer_unlocks').get().n,0)
 }finally{s.close()}
})
test('a failed debit rolls back the entitlement and wallet together',()=>{
 const {s,user,service,wallet,balance}=fixture()
 try{
  wallet(user,120000)
  s.db.exec("CREATE TRIGGER fail_answer_debit BEFORE INSERT ON garden_coin_events WHEN NEW.event LIKE 'answer:%' BEGIN SELECT RAISE(ABORT,'debit failed'); END")
  assert.throws(()=>service.purchase(user.user.id,'theory/test','one',true),/debit failed/)
  assert.equal(balance(user),120000);assert.equal(service.view(user.user.id,'theory/test','one').allowed,false)
  s.db.exec('DROP TRIGGER fail_answer_debit')
  assert.equal(service.purchase(user.user.id,'theory/test','one',true).charged,100000)
 }finally{s.close()}
})
test('public sources retain exercises and numeric checking inputs while removing code and written solutions',()=>{
 const redacted=redactSolutions({id:'math',answer:6,formula:'12 / 2000 * 1000',note:'private',application:{context:'public context',interpretation:'private conclusion'},reading:{exercise:'public exercise',answer:'private-answer',worked:{title:'Public title',steps:['private worked step'],conclusion:'private'}},story:{question:'public',answer:'teaching dialogue'}})
 assert.equal(redacted.answer,null);assert.equal(redacted.formula,'');assert.equal(redacted.reading.answer,'');assert.deepEqual(redacted.reading.worked.steps,[]);assert.equal(redacted.application.context,'public context');assert.equal(redacted.application.interpretation,'');assert.equal(redacted.story.answer,'teaching dialogue')
 assert.equal(solutionEdit(['reading','answer']),true)
 const modules=JSON.parse(readFileSync(new URL('./public-answer-modules.json',import.meta.url),'utf8'))
 assert.ok(!modules['src/lessons.ts'].includes('"answer":"print('))
 const sql=awaitImportData(modules['src/sqlLessons.ts'])
 return sql.then(module=>{assert.ok(module.sqlLessons.every(l=>l.answer===''));assert.ok(module.sqlLessons.every(l=>l.expectedResults?.length));assert.ok(module.sqlLessons[0].expectedResults[0].columns.length>0)})
})
const awaitImportData=code=>import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
test('Free can check math without buying solutions; written and numeric answers stay private',()=>{
 const {s,user}=fixture()
 try{
  const service=createAnswerAccess(s.db),courses=JSON.parse(readFileSync(new URL('./answer-content-catalog.json',import.meta.url),'utf8'))
  const math=courses.find(c=>c.id==='theory/applied-math').lessons.find(l=>l.id.endsWith('-3'))
  assert.deepEqual(service.check(user.user.id,{course:'theory/applied-math',lesson:math.id,stage:'foundation',value:String(math.answer)}),{correct:true})
  assert.deepEqual(service.check(user.user.id,{course:'theory/applied-math',lesson:math.id,stage:'case',value:String(math.depth.answer),choice:math.depth.correctChoice}),{correct:true,numericCorrect:true})
  assert.equal(service.view(user.user.id,'theory/applied-math',math.id).allowed,false)
  const redacted=redactSolutions(math);assert.equal(redacted.answer,null);assert.equal(redacted.depth.answer,null);assert.equal(redacted.depth.correctChoice,null)
 }finally{s.close()}
})
test('answer API requires session and origin, prevents duplicate debits and keeps solutions out of public edits',async()=>{
 const s=createStore(':memory:'),u=s.signIn({sub:'api',email:'api@example.test',email_verified:true},86400000)
 s.enroll(u.user.id,'practice/sql');s.db.prepare("UPDATE course_enrollments SET status='approved' WHERE user_id=?").run(u.user.id)
 s.db.prepare('INSERT INTO gardens(user_id,state) VALUES(?,?)').run(u.user.id,JSON.stringify({...initialGardenState(),coins:100000}))
 const server=createAuthServer({origin:'http://localhost',store:s,provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}`
 const course='practice/sql',lesson=JSON.parse(readFileSync(new URL('./ranking-catalog.json',import.meta.url),'utf8'))[course][0]
 const call=(body,origin='http://localhost',auth=true)=>fetch(base+'/api/learning/answers'+(body?'':`?course=${course}&lesson=${lesson}`),{method:body?'POST':'GET',headers:{origin,cookie:auth?'datalab_session='+u.sessionToken:'','Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})
 try{
  assert.equal((await call(null,'http://localhost',false)).status,401)
  const locked=await(await call()).json();assert.equal(locked.allowed,false);assert.ok(!locked.content)
  assert.equal((await call({course,lesson,confirmed:true,expectedPrice:100000},'http://evil.test')).status,403)
  assert.equal((await call({course,lesson,confirmed:true})).status,409)
  assert.equal((await call({course,lesson,confirmed:true,expectedPrice:50000})).status,409)
  const responses=await Promise.all([call({course,lesson,confirmed:true,expectedPrice:100000}),call({course,lesson,confirmed:true,expectedPrice:100000})])
  const purchases=await Promise.all(responses.map(r=>r.json()))
  assert.deepEqual(purchases.map(p=>p.charged).sort((a,b)=>a-b),[0,100000]);assert.ok(purchases.every(p=>p.content.answer))
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));s.close()}
})
