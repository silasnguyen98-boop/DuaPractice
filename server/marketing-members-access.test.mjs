import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
const course='theory/domain-knowledge',lesson='marketing-01'
test('Marketing Analytics admits enrolled Plus/Pro, retains admin access and rejects free or downgraded accounts',async()=>{
 const store=createStore(':memory:'),origin='http://localhost:5173'
 const people=Object.fromEntries(['guest','plus','student','admin'].map(role=>{
  const signed=store.signIn({sub:`marketing-${role}`,email:`marketing-${role}@test.local`,email_verified:true},60000)
  if(role!=='guest')store.setRole(signed.user.email,role)
  return [role,signed]
 }))
 const server=createAuthServer({store,origin,provider:{},advancedRunner:null})
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`
 const request=(path,person,method='GET',body)=>fetch(base+path,{method,headers:{...(person?{Cookie:`datalab_session=${person.sessionToken}`}:{}) ,...(method==='GET'?{}:{Origin:origin,'Content-Type':'application/json'})},...(body?{body:JSON.stringify(body)}:{})})
 try{
  const catalog=await(await request('/api/learning/courses')).json(),policy=catalog.courses.find(c=>c.id===course)
  assert.equal(policy.mode,'approval');assert.equal(policy.pricing,'members')
  assert.notEqual(catalog.theoryCards.find(c=>c.course===course).status,'updating')
  assert.equal((await request('/api/admin/domain-knowledge')).status,401)
  for(const role of ['plus','student']){
   const person=people[role]
   assert.equal((await request('/api/admin/domain-knowledge',person)).status,403)
   const enrolled=await request('/api/learning/enrollments',person,'PUT',{course})
   assert.equal(enrolled.status,200);assert.equal((await enrolled.json()).enrollment.status,'approved')
   const content=await request('/api/admin/domain-knowledge',person)
   assert.equal(content.status,200);assert.equal((await content.json()).lessons.length,25)
   assert.equal((await request('/api/learning/progress',person,'PUT',{course,lesson,completed:true})).status,200)
   assert.equal((await request('/api/learning/lesson-content?course='+encodeURIComponent(course),person)).status,200)
   assert.equal((await request('/api/admin/financial-analytics',person)).status,403)
   assert.equal((await request('/api/admin/lesson-content?course='+encodeURIComponent(course),person)).status,403)
   store.setRole(person.user.email,'guest')
   assert.equal((await request('/api/admin/domain-knowledge',person)).status,403)
   assert.equal((await request('/api/learning/progress',person,'PUT',{course,lesson,completed:true})).status,403)
  }
  assert.equal((await request('/api/learning/enrollments',people.guest,'PUT',{course})).status,403)
  store.db.prepare("INSERT INTO course_enrollments(user_id,course,enrolled_at,status) VALUES(?,?,?,'approved')").run(people.guest.user.id,course,Date.now())
  assert.equal((await request('/api/admin/domain-knowledge',people.guest)).status,403)
  assert.equal((await request('/api/learning/lesson-content?course='+encodeURIComponent(course),people.guest)).status,403)
  assert.equal((await request('/api/admin/domain-knowledge',people.admin)).status,200)
  assert.equal((await request('/api/learning/progress',people.admin,'PUT',{course,lesson,completed:true})).status,200)
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r));store.close()}
})
