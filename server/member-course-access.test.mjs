import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
const courses=JSON.parse(readFileSync(new URL('./pro-only-courses.json',import.meta.url),'utf8'))
test('every member course rejects Free enrollment, legacy access and manual approval; Pro can enroll',async()=>{
 const store=createStore(':memory:')
 const server=createAuthServer({store,origin:'http://localhost:4173',provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 try{
  const free=store.signIn({sub:'member-free',email:'member-free@example.test',email_verified:true},60000)
  const pro=store.signIn({sub:'member-pro',email:'member-pro@example.test',email_verified:true},60000)
  store.setRole(pro.user.email,'student')
  for(const course of courses){
   const response=await fetch(`http://127.0.0.1:${server.address().port}/api/learning/enrollments`,{method:'PUT',headers:{'Content-Type':'application/json',Origin:'http://localhost:4173',Cookie:`datalab_session=${free.sessionToken}`},body:JSON.stringify({course})})
   assert.equal(response.status,403,course)
   assert.throws(()=>store.enroll(free.user.id,course),/PRO_REQUIRED/,course)
   store.db.prepare("INSERT INTO course_enrollments(user_id,course,enrolled_at,status) VALUES(?,?,1,'approved')").run(free.user.id,course)
   assert.equal(store.hasCourseAccess(free.user,course),false,course)
   assert.equal(store.reviewEnrollment(course,free.user.id,'approved',pro.user.id),false,course)
   assert.equal(store.enroll(pro.user.id,course).status,'approved',course)
   store.setRole(pro.user.email,'guest')
   assert.equal(store.hasCourseAccess({...pro.user,role:'guest'},course),false,course)
   store.setRole(pro.user.email,'student')
  }
 }finally{await new Promise(resolve=>server.close(resolve));store.close()}
})
