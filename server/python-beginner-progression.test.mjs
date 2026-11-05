import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const lessons=JSON.parse(readFileSync(new URL('../src/pythonBasicLessons.json',import.meta.url)))
test('Python beginners save new lessons while old drafts, completion and XP survive restart',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'dua-py-intro-')),file=join(dir,'auth.sqlite');let store=createStore(file)
 const account=store.signIn({sub:'py-intro',email:'py-intro@test.local',email_verified:true},60000)
 store.enroll(account.user.id,'practice/python')
 const policy=store.coursePolicies().find(c=>c.id==='practice/python');assert.equal(policy.mode,'open');assert.equal(policy.pricing,'free')
 store.saveProgress(account.user.id,{course:'practice/python',lesson:'py-basic-print-variables-07',code:'a, b = b, a',completed:true})
 const origin='http://localhost',server=createAuthServer({store,origin,provider:{}});await new Promise(r=>server.listen(0,'127.0.0.1',r))
 try{
  for(const l of lessons.slice(0,8)){
   const response=await fetch(`http://127.0.0.1:${server.address().port}/api/learning/progress`,{method:'PUT',headers:{Origin:origin,Cookie:`datalab_session=${account.sessionToken}`,'Content-Type':'application/json'},body:JSON.stringify({course:'practice/python',lesson:l.id,code:l.answer,completed:true})})
   assert.equal(response.status,200)
  }
  assert.equal(store.practiceLeaderboard(account.user.id,'practice/python').currentUser.completed,9)
  await new Promise(r=>server.close(r));store.close();store=createStore(file)
  assert.equal(store.progress(account.user.id).filter(p=>p.completed).length,9)
  assert.equal(store.progress(account.user.id).find(p=>p.lesson==='py-basic-print-variables-07').code,'a, b = b, a')
  assert.equal(store.practiceLeaderboard(account.user.id,'practice/python').currentUser.completed,9)
 }finally{if(server.listening)await new Promise(r=>server.close(r));store.close();rmSync(dir,{recursive:true,force:true})}
})
