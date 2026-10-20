import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
const course='theory/python-data-analyst-advanced'
test('advanced Python is Pro-only; free accounts cannot enroll or regain access from an old approval',async()=>{
 const store=createStore(':memory:')
 const server=createAuthServer({store,origin:'http://localhost:4173',provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 try{
  const free=store.signIn({sub:'advanced-free',email:'advanced-free@example.test',email_verified:true},60000)
  const pro=store.signIn({sub:'advanced-pro',email:'advanced-pro@example.test',email_verified:true},60000)
  const admin=store.signIn({sub:'advanced-admin',email:'advanced-admin@example.test',email_verified:true},60000)
  store.setRole(pro.user.email,'student');store.setRole(admin.user.email,'admin')
  const policy=store.coursePolicies().find(c=>c.id===course)
  assert.equal(policy.mode,'approval');assert.equal(policy.pricing,'members')
  const url=`http://127.0.0.1:${server.address().port}`
  const headers=account=>({'Content-Type':'application/json',Origin:'http://localhost:4173',Cookie:`datalab_session=${account.sessionToken}`})
  const enroll=account=>fetch(url+'/api/learning/enrollments',{method:'PUT',headers:headers(account),body:JSON.stringify({course})})
  assert.equal((await enroll(free)).status,403)
  assert.throws(()=>store.enroll(free.user.id,course),/PRO_REQUIRED/)
  for(const account of [pro,admin])assert.equal((await (await enroll(account)).json()).enrollment.status,'approved')
  store.db.prepare("INSERT INTO course_enrollments(user_id,course,enrolled_at,status) VALUES(?,?,1,'approved')").run(free.user.id,course)
  assert.equal(store.hasCourseAccess(free.user,course),false)
  assert.equal(store.reviewEnrollment(course,free.user.id,'approved',admin.user.id),false)
  assert.equal(store.setCoursePolicy(course,'open',admin.user.id),false)
  store.setRole(pro.user.email,'guest')
  assert.equal(store.hasCourseAccess({...pro.user,role:'guest'},course),false)
 }finally{await new Promise(resolve=>server.close(resolve));store.close()}
})
