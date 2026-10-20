import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'

test('only admins can delete an exact enrollment; account, other courses and progress survive',async()=>{
  const store=createStore(':memory:')
  const admin=store.signIn({sub:'delete-admin',email:'admin@delete.test',email_verified:true},60000)
  const learner=store.signIn({sub:'delete-learner',email:'learner@delete.test',email_verified:true},60000)
  store.setRole(admin.user.email,'admin')
  const course='classes/binh-dan-hoc-data',other='theory/sql',origin='http://localhost:5173'
  store.enroll(learner.user.id,course,'0912345678')
  store.reviewEnrollment(course,learner.user.id,'approved',admin.user.id)
  store.enroll(learner.user.id,other)
  store.saveProgress(learner.user.id,{course,lesson:'lesson-1',completed:true,code:null})
  const server=createAuthServer({store,origin,provider:{}})
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const base=`http://127.0.0.1:${server.address().port}/api/admin/enrollments`
  const headers={Origin:origin,Cookie:`datalab_session=${admin.sessionToken}`,'Content-Type':'application/json'}
  const remove=(body={course,userId:learner.user.id},h=headers)=>fetch(base,{method:'DELETE',headers:h,body:JSON.stringify(body)})
  try {
    assert.equal((await remove(undefined,{})).status,401)
    assert.equal((await remove(undefined,{...headers,Cookie:`datalab_session=${learner.sessionToken}`})).status,403)
    assert.equal((await remove(undefined,{...headers,Origin:'https://other.test'})).status,403)
    for(const body of [null,{}, {course:'unknown',userId:learner.user.id},{course,userId:3}]) assert.equal((await remove(body)).status,400)
    assert.equal((await remove({course,userId:'missing'})).status,404)
    assert.equal(store.hasCourseAccess(learner.user,course),true)
    assert.equal((await remove()).status,200)
    assert.equal(store.hasCourseAccess(learner.user,course),false)
    assert.equal(store.hasCourseAccess(learner.user,other),true)
    assert.equal(store.progress(learner.user.id).length,1)
    assert.equal(store.session(learner.sessionToken).id,learner.user.id)
    assert.equal(store.publicCourseCommunity().find(item=>item.id===course).participantCount,0)
    assert.equal(store.adminEvents().events[0].action,'enrollment.deleted')
    assert.equal((await remove()).status,404)
    assert.equal(store.enroll(learner.user.id,course,'0912345678').status,'pending')
  } finally {await new Promise(resolve=>server.close(resolve));store.close()}
})
