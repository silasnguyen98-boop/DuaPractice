import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore} from './store.mjs'
import {welcomeMessage,popularWelcomeCourses,createWelcomeMailer,createWelcomeWorker} from './welcome-mail.mjs'
const claims={sub:'welcome-user',email:'welcome@example.test',name:'Dừa',email_verified:true}
const login=(store,identity=claims)=>store.signIn(identity,60000)
test('first login queues exactly one durable welcome, repeat logins do not queue again',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'dua-welcome-')),file=join(dir,'auth.sqlite')
 let store=createStore(file)
 try {
  const first=login(store);login(store)
  assert.equal(store.db.prepare('SELECT COUNT(*) AS n FROM welcome_emails').get().n,1)
  store.close();store=createStore(file)
  const sent=[]
  const worker=createWelcomeWorker({store,send:async(user,id)=>{sent.push({user,id});return 'smtp-id'}})
  await Promise.all([worker.run(),worker.run()]);login(store);await worker.run()
  assert.equal(sent.length,1);assert.equal(sent[0].user.email,claims.email)
  assert.equal(sent[0].id,`welcome-${first.user.id}`)
  assert.equal(store.db.prepare('SELECT status,message_id FROM welcome_emails').get().status,'sent')
 } finally {store.close();rmSync(dir,{recursive:true,force:true})}
})
test('mail failure retries later and does not break login; disabled users are skipped',async()=>{
 const store=createStore(':memory:');let time=1000,calls=0
 try {
  const user=login(store).user
  const worker=createWelcomeWorker({store,now:()=>time,log:{error(){}},send:async()=>{if(++calls===1)throw Error('password must not appear in logs');return 'ok'}})
  await worker.run();login(store);await worker.run();assert.equal(calls,1)
  time+=60000;await worker.run();assert.equal(calls,2)
  assert.equal(store.db.prepare('SELECT status FROM welcome_emails WHERE user_id=?').get(user.id).status,'sent')
  const other=login(store,{...claims,sub:'disabled',email:'disabled@example.test'}).user
  store.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(other.id)
  await worker.run();assert.equal(calls,2)
  assert.throws(()=>login(store,{...claims,sub:'unverified',email_verified:false}))
  assert.equal(store.db.prepare('SELECT COUNT(*) AS n FROM welcome_emails').get().n,2)
 }finally{store.close()}
})
test('old accounts are not backfilled and SMTP absence preserves pending jobs',async()=>{
 const store=createStore(':memory:')
 try {
  login(store);store.db.exec('DELETE FROM welcome_emails');login(store)
  assert.equal(store.db.prepare('SELECT COUNT(*) AS n FROM welcome_emails').get().n,0)
  login(store,{...claims,sub:'new'})
  await createWelcomeWorker({store,send:null}).run()
  assert.equal(store.db.prepare('SELECT attempts FROM welcome_emails').get().attempts,0)
  assert.equal(createWelcomeMailer({}),null)
 }finally{store.close()}
})
test('leases prevent concurrent workers and abandoned jobs can resume',async()=>{
 const store=createStore(':memory:');let release,calls=0,time=1000
 try {
  login(store)
  const a=createWelcomeWorker({store,now:()=>time,send:async()=>{calls++;await new Promise(resolve=>{release=resolve});return 'ok'}})
  const b=createWelcomeWorker({store,now:()=>time,send:async()=>{calls++;return 'ok'}})
  const first=a.run();await b.run();assert.equal(calls,1);release();await first
  store.db.prepare("UPDATE welcome_emails SET status='sending',locked_until=?,lease='abandoned'").run(time+100)
  await b.run();assert.equal(calls,1);time+=101;await b.run();assert.equal(calls,2)
 }finally{store.close()}
})
test('welcome is branded, escapes user input, has plain text and fixed sender',()=>{
 const message=welcomeMessage({email:'silasnguyen98@gmail.com',name:'<img src=x> & Dừa',courses:['sql','da101','applied-math'].map(id=>({title:id,path:`/theory/${id}`,description:'Học miễn phí'}))},'https://learn.duadata.net','test-id')
 assert.ok(message.text.includes('Theo dõi fanpage DUA Edu'))
 assert.ok(message.text.includes('https://www.facebook.com/dua.edu/'))
 assert.ok(message.html.includes('href="https://www.facebook.com/dua.edu/"'))
 assert.ok(message.html.includes('Theo dõi DUA Edu trên Facebook'))
 assert.equal((message.html.match(/display:inline-block/g)||[]).length,1)
 assert.ok(!message.html.includes('>Vào học</a>'))
 assert.equal(message.from.address,'noreply@duaedu.net')
 assert.equal(message.replyTo,'datalab@duaedu.net')
 assert.equal(message.to.address,'silasnguyen98@gmail.com')
 assert.ok(message.html.includes('&lt;img src=x&gt; &amp; Dừa'))
 assert.ok(!message.html.includes('<img src=x>'))
 for(const path of ['sql','da101','applied-math']){
  assert.ok(message.text.includes(`https://learn.duadata.net/theory/${path}`))
  assert.ok(message.html.includes(`https://learn.duadata.net/theory/${path}`))
 }
 assert.throws(()=>welcomeMessage({email:'x@example.test\r\nBcc:bad@example.test'}))
 assert.throws(()=>createWelcomeMailer({SMTP_HOST:'smtp.test',SMTP_USER:'x',SMTP_PASS:'x',SMTP_PORT:'25'}))
})

test('welcome selects three most enrolled visible free courses and follows pricing changes',()=>{
 const store=createStore(':memory:')
 try {
  const ids=['theory/sql','theory/da101','theory/applied-math','theory/python']
  for(const id of ids)store.setCoursePricing(id,'free',null)
  for(let i=0;i<4;i++){
   const user=login(store,{...claims,sub:`popular-${i}`,email:`popular-${i}@example.test`}).user
   ids.forEach((id,j)=>{if(i<=j){store.enroll(user.id,id);store.reviewEnrollment(id,user.id,'approved',user.id)}})
  }
  assert.deepEqual(popularWelcomeCourses(store).map(c=>c.id),[...ids].reverse().slice(0,3))
  store.setCoursePricing('theory/python','paid',100000)
  assert.deepEqual(popularWelcomeCourses(store).map(c=>c.id),ids.slice(0,3).reverse())
  store.db.prepare('UPDATE theory_courses SET visible=0 WHERE id=?').run('da101')
  assert.ok(!popularWelcomeCourses(store).some(c=>c.id==='theory/da101'))
 }finally{store.close()}
})
