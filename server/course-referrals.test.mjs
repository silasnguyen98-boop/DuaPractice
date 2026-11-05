import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
const login=(store,id)=>store.signIn({sub:id,email:`${id}@referral.test`,name:id,email_verified:true},60000)
test('referral attribution is course-scoped, unique, rejects self referrals and counts approved participation',()=>{
 const store=createStore(':memory:')
 try {
  const owner=login(store,'owner'),other=login(store,'other'),learner=login(store,'learner')
  const course='theory/sql',second='theory/python'
  store.setCoursePolicy(course,'approval',owner.user.id)
  const link=store.referralLink(owner.user.id,course)
  assert.equal(store.referralLink(owner.user.id,course).code,link.code)
  assert.equal(store.referralLink(owner.user.id,'classes/binh-dan-hoc-data'),null)
  assert.equal(store.referralLink(owner.user.id,'invalid'),null)
  store.enroll(owner.user.id,course,null,null,link.code)
  assert.equal(store.referralLink(owner.user.id,course).total,0)
  store.enroll(learner.user.id,course,null,null,link.code)
  assert.equal(store.referralLink(owner.user.id,course).count,0)
  store.reviewEnrollment(course,learner.user.id,'approved',owner.user.id)
  assert.equal(store.referralLink(owner.user.id,course).count,1)
  const competing=store.referralLink(other.user.id,course)
  store.enroll(learner.user.id,course,null,null,competing.code)
  assert.equal(store.referralLink(owner.user.id,course).count,1)
  assert.equal(store.referralLink(other.user.id,course).count,0)
  store.enroll(other.user.id,second,null,null,link.code)
  assert.equal(store.referralLink(owner.user.id,course).total,1)
  store.enroll(other.user.id,course)
  store.enroll(other.user.id,course,null,null,link.code)
  store.reviewEnrollment(course,other.user.id,'approved',owner.user.id)
  assert.equal(store.referralLink(owner.user.id,course).total,1)
  store.reviewEnrollment(course,learner.user.id,'rejected',owner.user.id)
  assert.equal(store.referralLink(owner.user.id,course).count,0)
 } finally {store.close()}
})
test('referral API requires authentication, validates origin and credits enrollment through the API',async()=>{
 const store=createStore(':memory:'),origin='http://localhost:5173'
 const owner=login(store,'api-owner'),learner=login(store,'api-learner')
 const server=createAuthServer({store,origin,provider:{}})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}`
 const call=(path,person,body,source=origin,method='POST')=>fetch(base+path,{method,headers:{Origin:source,'Content-Type':'application/json',...(person?{Cookie:`datalab_session=${person.sessionToken}`}:{})},body:JSON.stringify(body)})
 try {
  assert.equal((await call('/api/learning/referral',null,{course:'theory/sql'})).status,401)
  assert.equal((await call('/api/learning/referral',owner,{course:'theory/sql'},'https://foreign.test')).status,403)
  assert.equal((await call('/api/learning/referral',owner,{course:'invalid'})).status,400)
  assert.equal((await call('/api/learning/referral',owner,null)).status,400)
  const response=await call('/api/learning/referral',owner,{course:'theory/sql'})
  assert.equal(response.status,200)
  const link=await response.json()
  assert.equal(link.path,'/theory/sql')
  const enrolled=await call('/api/learning/enrollments',learner,{course:'theory/sql',referral:link.code},origin,'PUT')
  assert.equal(enrolled.status,200)
  assert.equal((await enrolled.json()).enrollment.status,'approved')
  assert.equal(store.referralLink(owner.user.id,'theory/sql').count,1)
 } finally {await new Promise(resolve=>server.close(resolve));store.close()}
})
