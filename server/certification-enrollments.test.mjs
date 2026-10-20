import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
test('certificate classes require individual admin approval, including protected guide assets',async()=>{
 const store=createStore(':memory:')
 const learner=store.signIn({sub:'learner',email:'learner@cert.test',email_verified:true},60000)
 const admin=store.signIn({sub:'admin',email:'admin@cert.test',email_verified:true},60000);store.setRole(admin.user.email,'admin')
 const origin='http://localhost:5173',server=createAuthServer({store,origin,provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}`,headers={Cookie:`datalab_session=${learner.sessionToken}`,Origin:origin,'Content-Type':'application/json'}
 try{
  for(const [course,action] of [['certification/hackerrank-sql','hackerrank-guide'],['certification/power-bi','certificate-guide'],['certification/hackerrank-sql-advanced','certificate-guide']]){
   assert.equal(store.coursePolicies().find(c=>c.id===course).mode,'approval')
   const check=()=>fetch(base+`/api/auth/check?action=${action}&course=${course}`,{headers})
   assert.equal((await check()).status,403)
   const response=await fetch(base+'/api/learning/enrollments',{method:'PUT',headers,body:JSON.stringify({course})})
   assert.equal(response.status,200);assert.equal((await response.json()).enrollment.status,'pending')
   assert.equal((await check()).status,403)
   assert.ok(store.pendingEnrollments('',1,course).requests.some(item=>item.id===learner.user.id))
   store.reviewEnrollment(course,learner.user.id,'approved',admin.user.id)
   assert.equal((await check()).status,204)
   const ranking=JSON.parse(readFileSync(new URL('./ranking-catalog.json',import.meta.url),'utf8'))
   const saved=await fetch(base+'/api/learning/progress',{method:'PUT',headers,body:JSON.stringify({course,lesson:ranking[course][0],completed:true})})
   assert.equal(saved.status,200)
   assert.equal(store.progress(learner.user.id).find(item=>item.course===course).completed,true)
   assert.equal((await fetch(base+'/api/auth/access',{method:'POST',headers,body:JSON.stringify({action,course})})).status,200)
   store.reviewEnrollment(course,learner.user.id,'rejected',admin.user.id)
   assert.equal((await check()).status,403)
  }
 }finally{await new Promise(resolve=>server.close(resolve));store.close()}
})
