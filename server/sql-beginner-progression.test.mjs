import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const lessons=JSON.parse(readFileSync(new URL('../src/sqlBasicLessons.json',import.meta.url)))
test('SQL beginners save new lessons through the API and retain old drafts, completion and XP across restart',async()=>{
 const directory=mkdtempSync(join(tmpdir(),'dua-sql-intro-')),file=join(directory,'auth.sqlite');let store=createStore(file)
 const signed=store.signIn({sub:'sql-first',email:'sql-first@test.local',email_verified:true},60000)
 store.enroll(signed.user.id,'practice/sql')
 store.saveProgress(signed.user.id,{course:'practice/sql',lesson:'sql-basic-select-08',completed:true,code:'old SQL draft'})
 const origin='http://localhost',server=createAuthServer({store,origin,provider:{}})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}`
 try{
  for(const lesson of lessons.slice(0,8)){
   const response=await fetch(base+'/api/learning/progress',{method:'PUT',headers:{Origin:origin,Cookie:`datalab_session=${signed.sessionToken}`,'Content-Type':'application/json'},body:JSON.stringify({course:'practice/sql',lesson:lesson.id,completed:true,code:lesson.answer})})
   assert.equal(response.status,200)
  }
  assert.equal(store.practiceLeaderboard(signed.user.id,'practice/sql').currentUser.completed,9)
  await new Promise(resolve=>server.close(resolve));store.close();store=createStore(file)
  assert.equal(store.progress(signed.user.id).filter(p=>p.completed).length,9)
  assert.equal(store.progress(signed.user.id).find(p=>p.lesson==='sql-basic-select-08').code,'old SQL draft')
  assert.equal(store.practiceLeaderboard(signed.user.id,'practice/sql').currentUser.completed,9)
 }finally{if(server.listening)await new Promise(resolve=>server.close(resolve));store.close();rmSync(directory,{recursive:true,force:true})}
})
