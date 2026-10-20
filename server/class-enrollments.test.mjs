import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'

test('cohort enrollments persist, require approval and count only approved participants',async()=>{
  const store=createStore(':memory:')
  const admin=store.signIn({sub:'class-admin',email:'admin@class.test',email_verified:true},60000)
  store.setRole(admin.user.email,'admin')
  const learner=store.signIn({sub:'class-learner',email:'learner@class.test',email_verified:true},60000)
  const origin='http://localhost:5173', course='classes/binh-dan-hoc-data'
  const server=createAuthServer({store,origin,provider:{}})
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const base=`http://127.0.0.1:${server.address().port}`
  const headers={Origin:origin,Cookie:`datalab_session=${learner.sessionToken}`,'Content-Type':'application/json'}
  const participants=()=>store.publicCourseCommunity().find(item=>item.id===course).participantCount
  try {
    assert.equal((await fetch(base+'/api/learning/enrollments',{method:'PUT',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({course})})).status,401)
    assert.equal((await fetch(base+'/api/learning/enrollments',{method:'PUT',headers:{...headers,Origin:'https://other.test'},body:JSON.stringify({course})})).status,403)
    for(const zaloPhone of [undefined, '', '123', 'abc', '0123456789', '091234567890', 912345678]) {
      const invalid=await fetch(base+'/api/learning/enrollments',{method:'PUT',headers,body:JSON.stringify({course,zaloPhone})})
      assert.equal(invalid.status,400)
    }
    assert.equal(store.enrollments(learner.user.id).length,0)
    for(let i=0;i<2;i++) {
      const response=await fetch(base+'/api/learning/enrollments',{method:'PUT',headers,body:JSON.stringify({course,zaloPhone:'+84 912 345 678'})})
      assert.equal(response.status,200)
      assert.equal((await response.json()).enrollment.status,'pending')
    }
    assert.equal(store.enrollments(learner.user.id).length,1)
    assert.equal(store.pendingEnrollments().requests.find(item=>item.course===course).zaloPhone,'0912345678')
    assert.equal(store.enrolledLearners(course).learners[0].zaloPhone,'0912345678')
    const publicInfo=await (await fetch(base+'/api/learning/courses')).text()
    assert.equal(publicInfo.includes('0912345678'),false)
    assert.equal((await fetch(base+'/api/admin/enrollments?course='+encodeURIComponent(course),{headers})).status,403)
    assert.equal(participants(),0)
    assert.equal(store.hasCourseAccess(learner.user,course),false)
    const review=await fetch(base+'/api/admin/enrollments',{method:'PATCH',headers:{...headers,Cookie:`datalab_session=${admin.sessionToken}`},body:JSON.stringify({course,userId:learner.user.id,status:'approved'})})
    assert.equal(review.status,200)
    assert.equal(store.enrollments(learner.user.id)[0].status,'approved')
    assert.equal(participants(),1)
    assert.equal(store.hasCourseAccess(learner.user,course),true)
    assert.equal(store.pendingEnrollments().requests.some(item=>item.course===course),false)
  } finally {await new Promise(resolve=>server.close(resolve));store.close()}
})

test('legacy approved enrollment can add Zalo without changing approval or enrollment date',async()=>{
  const store=createStore(':memory:')
  const learner=store.signIn({sub:'legacy',email:'legacy@class.test',email_verified:true},60000)
  const course='classes/binh-dan-hoc-data', origin='http://localhost:5173'
  store.enroll(learner.user.id,course)
  store.reviewEnrollment(course,learner.user.id,'approved',null)
  const before=store.enrollments(learner.user.id)[0]
  assert.equal(before.needsZaloPhone,true)
  const server=createAuthServer({store,origin,provider:{}})
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const base=`http://127.0.0.1:${server.address().port}`
  try {
    const response=await fetch(base+'/api/learning/enrollments',{method:'PUT',headers:{Origin:origin,Cookie:`datalab_session=${learner.sessionToken}`,'Content-Type':'application/json'},body:JSON.stringify({course,zaloPhone:'0912345678'})})
    assert.equal(response.status,200)
    const {enrollment}=await response.json()
    assert.equal(enrollment.needsZaloPhone,false)
    assert.equal(enrollment.status,'approved')
    assert.equal(enrollment.enrolledAt,before.enrolledAt)
    assert.equal(enrollment.reviewedAt,before.reviewedAt)
    assert.equal(store.enrolledLearners(course).learners[0].zaloPhone,'0912345678')
    assert.equal(store.enrollments(learner.user.id).length,1)
    assert.equal(JSON.stringify(store.enrollments(learner.user.id)).includes('0912345678'),false)
  } finally {await new Promise(resolve=>server.close(resolve));store.close()}
})
