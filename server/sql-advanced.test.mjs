import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createStore } from './store.mjs'
import { createAuthServer } from './auth.mjs'
import { splitBatches } from './sql-advanced-runner.mjs'
test('GO splitting preserves multiline strings and block comments',()=>{
 assert.equal(splitBatches("SELECT N'first\nGO\nlast';\nGO\n/*\nGO\n*/\nSELECT 2;").length,2)
 assert.equal(splitBatches('SELECT 1;\nGO -- next\nSELECT 2;').length,2)
 assert.throws(()=>splitBatches("SELECT 'missing"))
 assert.throws(()=>splitBatches(Array(26).fill('SELECT 1;').join('\nGO\n')))
})
test('advanced execution enforces session, course approval, same origin and body limits before calling runner',async()=>{
 const store=createStore(':memory:')
 const student=store.signIn({sub:'adv-student',email:'adv@student.test',email_verified:true},60000)
 const guest=store.signIn({sub:'adv-guest',email:'adv@guest.test',email_verified:true},60000)
 store.setRole(student.user.email,'student')
 store.enroll(student.user.id,'practice/sql-advanced')
 store.reviewEnrollment('practice/sql-advanced',student.user.id,'approved',student.user.id)
 const calls=[]
 const runner={async run(body){calls.push(body);if(body.lessonId==='busy')throw Object.assign(new Error('busy'),{status:429});return {result:{columns:['n'],values:[[1]]},tests:null}},async close(){}}
 const origin='http://localhost:4173'
 const server=createAuthServer({origin,store,provider:{},advancedRunner:runner})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url=`http://127.0.0.1:${server.address().port}/api/practice/sql-advanced/execute`
 const headers={Origin:origin,Cookie:`datalab_session=${student.sessionToken}`,'Content-Type':'application/json'}
 const send=(body,custom=headers)=>fetch(url,{method:'POST',headers:custom,body:JSON.stringify(body)})
 const input={lessonId:'sql-adv-join-01',code:'SELECT 1;',check:false}
 try{
  assert.equal((await send(input,{'Content-Type':'application/json'})).status,401)
  assert.equal((await send(input,{...headers,Cookie:`datalab_session=${guest.sessionToken}`})).status,403)
  assert.equal((await send(input,{...headers,Origin:'https://evil.example'})).status,403)
  assert.equal((await send({...input,check:'yes'})).status,400)
  assert.equal((await send({...input,code:'x'.repeat(60000)})).status,400)
  assert.equal(calls.length,0)
  assert.equal((await send(input)).status,200)
  assert.equal(calls.length,1)
  assert.equal((await send({...input,lessonId:'busy'})).status,429)
 }finally{await new Promise(resolve=>server.close(resolve));store.close()}
})
