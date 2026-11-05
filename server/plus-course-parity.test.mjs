import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
import {isAdminOnlyCourse} from './admin-only-courses.mjs'
import {hasCourseTier} from '../src/courseMembership.mjs'
const catalog=JSON.parse(readFileSync(new URL('./course-catalog.json',import.meta.url),'utf8'))
const lessons=JSON.parse(readFileSync(new URL('./ranking-catalog.json',import.meta.url),'utf8'))
test('Plus matches Pro for self-study; E-learning stays exclusive to Pro and admin',{timeout:30000},async()=>{
 const store=createStore(':memory:'),origin='http://localhost:4173'
 const people=Object.fromEntries(['plus','student','admin'].map(role=>{const account=store.signIn({sub:`parity-${role}`,email:`${role}@parity.test`,email_verified:true},60000);store.setRole(account.user.email,role);return [role,account]}))
 const server=createAuthServer({store,origin,provider:{},advancedRunner:null})
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`
 const request=(path,role='plus',body)=>fetch(base+path,{method:body?'PUT':'GET',headers:{Cookie:`datalab_session=${people[role].sessionToken}`,Origin:origin,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})
 const access=(course,action='view-answer')=>fetch(base+'/api/auth/access',{method:'POST',headers:{Cookie:`datalab_session=${people.plus.sessionToken}`,Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({action,course})})
 try{
  const published=catalog.filter(c=>['theory/','practice/','certification/'].some(p=>c.id.startsWith(p))&&!isAdminOnlyCourse(c.id))
  assert.ok(published.length>20)
  for(const {id:course} of published){
   assert.equal(store.enroll(people.student.user.id,course).status,'approved',course)
   assert.equal(hasCourseTier('plus',course),true,course)
   const response=await request('/api/learning/enrollments','plus',{course})
   assert.equal(response.status,200,course);assert.equal((await response.json()).enrollment.status,'approved',course)
   assert.equal(store.hasCourseAccess(people.plus.user,course),true,course)
   assert.equal((await access(course)).status,200,course)
   if(lessons[course]?.length)assert.equal((await request('/api/learning/progress','plus',{course,lesson:lessons[course][0],completed:true})).status,200,course)
  }
  assert.equal((await access('certification/hackerrank-sql','hackerrank-guide')).status,200)
  assert.equal((await access('certification/power-bi','certificate-guide')).status,200)
  for(const {id:course} of catalog.filter(c=>c.id.startsWith('elearning/'))){
   assert.equal(hasCourseTier('plus',course),false,course)
   const enrolled=await request('/api/learning/enrollments','plus',{course})
   assert.equal(enrolled.status,403,course)
   // A legacy approved enrollment must not bypass the Pro restriction.
   store.db.prepare("INSERT INTO course_enrollments(user_id,course,enrolled_at,status) VALUES(?,?,1,'approved')").run(people.plus.user.id,course)
   assert.equal(store.reviewEnrollment(course,people.plus.user.id,'approved',people.admin.user.id),false,course)
   assert.equal(store.hasCourseAccess(people.plus.user,course),false,course)
   assert.equal((await request(`/api/elearning/courses/${course.slice('elearning/'.length)}`)).status,403,course)
   assert.equal((await access(course)).status,403,course)
   assert.equal((await request('/api/learning/progress','plus',{course,lesson:lessons[course][0],completed:true})).status,403,course)
   store.enroll(people.student.user.id,course);store.reviewEnrollment(course,people.student.user.id,'approved',people.admin.user.id)
   assert.equal((await request(`/api/elearning/courses/${course.slice('elearning/'.length)}`,'student')).status,200,course)
  }
  for(const {id:course} of catalog.filter(c=>isAdminOnlyCourse(c.id)))for(const role of ['plus','student'])assert.equal((await request('/api/learning/enrollments',role,{course})).status,403,course)
  const live=catalog.find(c=>c.id.startsWith('classes/'))
  if(live)for(const role of ['plus','student']){
   const response=await request('/api/learning/enrollments',role,{course:live.id,zaloPhone:'0912345678'})
   assert.equal(response.status,200);assert.equal((await response.json()).enrollment.status,'pending')
  }
  store.setRole(people.plus.user.email,'guest')
  for(const course of ['theory/sql-advanced','practice/sql-advanced','certification/power-bi']){
   assert.equal((await access(course)).status,403,course)
   assert.equal((await request('/api/learning/progress','plus',{course,lesson:lessons[course][0],completed:true})).status,403,course)
  }
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r));store.close()}
})
