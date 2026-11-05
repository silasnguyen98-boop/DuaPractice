import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
for(const [name,prefix,count] of [['domain-knowledge','marketing',25],['financial-analytics','finance',15],['banking-analytics','banking',16],['ecommerce-analytics','ecommerce',16],['operations-analytics','operations',17],['product-analytics','product',18]]) {
const course=`theory/${name}`,lesson=`${prefix}-01`,endpoint=`/api/admin/${name}`
test(`${name} admits enrolled Plus/Pro, retains admin access and rejects free or downgraded accounts`,async()=>{
 const store=createStore(':memory:'),origin='http://localhost:5173'
 const people=Object.fromEntries(['guest','plus','student','admin'].map(role=>{
  const signed=store.signIn({sub:`financial-${role}`,email:`financial-${role}@test.local`,email_verified:true},60000)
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
  assert.equal((await request(endpoint)).status,401)
  for(const role of ['plus','student']){
   const person=people[role]
   assert.equal((await request(endpoint,person)).status,403)
   const enrolled=await request('/api/learning/enrollments',person,'PUT',{course})
   assert.equal(enrolled.status,200);assert.equal((await enrolled.json()).enrollment.status,'approved')
   const content=await request(endpoint,person)
   assert.equal(content.status,200);assert.equal((await content.json()).lessons.length,count)
   assert.equal((await request('/api/learning/progress',person,'PUT',{course,lesson,completed:true})).status,200)
   assert.equal((await request('/api/learning/lesson-content?course='+encodeURIComponent(course),person)).status,200)
   assert.equal((await request('/api/admin/lesson-content?course='+encodeURIComponent(course),person)).status,403)
   store.setRole(person.user.email,'guest')
   assert.equal((await request(endpoint,person)).status,403)
   assert.equal((await request('/api/learning/progress',person,'PUT',{course,lesson,completed:true})).status,403)
  }
  assert.equal((await request('/api/learning/enrollments',people.guest,'PUT',{course})).status,403)
  store.db.prepare("INSERT INTO course_enrollments(user_id,course,enrolled_at,status) VALUES(?,?,?,'approved')").run(people.guest.user.id,course,Date.now())
  assert.equal((await request(endpoint,people.guest)).status,403)
  assert.equal((await request('/api/learning/lesson-content?course='+encodeURIComponent(course),people.guest)).status,403)
  assert.equal((await request(endpoint,people.admin)).status,200)
  store.enroll(people.admin.user.id,course)
  assert.equal((await request('/api/learning/progress',people.admin,'PUT',{course,lesson,completed:true})).status,200)
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r));store.close()}
})

}

test('existing domain course policies migrate from free/open to members/approval',async()=>{
 const {mkdtempSync,rmSync}=await import('node:fs')
 const {tmpdir}=await import('node:os')
 const {join}=await import('node:path')
 const directory=mkdtempSync(join(tmpdir(),'domain-members-')),database=join(directory,'auth.sqlite')
 let store
 try{
  store=createStore(database)
  const domain=store.theoryCourses().filter(c=>c.group==='domain').map(c=>c.course)
  assert.equal(domain.length,6)
  for(const course of domain)store.db.prepare("UPDATE course_policies SET mode='open',pricing='free' WHERE course=?").run(course)
  store.close();store=createStore(database)
  for(const course of domain){const policy=store.coursePolicies().find(c=>c.id===course);assert.equal(policy.pricing,'members',course);assert.equal(policy.mode,'approval',course)}
 }finally{store?.close();rmSync(directory,{recursive:true,force:true})}
})
