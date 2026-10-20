import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createStore } from './store.mjs'
import { createAuthServer } from './auth.mjs'
const catalog = JSON.parse(readFileSync(new URL('./course-catalog.json', import.meta.url)))
test('enrollments persist, are unique per account and course, and never change access roles', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'course-enrollments-'))
  let store = createStore(join(dir, 'auth.sqlite'))
  try {
    const a = store.signIn({sub:'a',email:'a@test.local',name:'An',email_verified:true},60000)
    const b = store.signIn({sub:'b',email:'b@test.local',name:'Bình',email_verified:true},60000)
    const first = store.enroll(a.user.id, 'theory/sql')
    assert.deepEqual(store.enroll(a.user.id, 'theory/sql'), first)
    store.enroll(b.user.id, 'theory/sql')
    store.enroll(a.user.id, 'practice/sql-advanced')
    assert.equal(store.session(a.sessionToken).role, 'guest')
    store.saveProgress(a.user.id, {course:'theory/sql',lesson:'sql-intro',completed:true})
    store.close(); store = createStore(join(dir, 'auth.sqlite'))
    assert.equal(store.enrollments(a.user.id).length, 2)
    assert.equal(store.enrollments(b.user.id).length, 1)
    const counts = new Map(store.enrollmentCounts().map(c=>[c.course,c.count]))
    assert.equal(counts.get('theory/sql'), 2)
    assert.equal(counts.get('practice/sql-advanced'), 1)
    const roster = store.enrolledLearners('theory/sql', 'a@test.local')
    assert.equal(roster.total, 1)
    assert.equal(roster.learners[0].completedLessons, 1)
    assert.ok(roster.learners[0].lastStudiedAt)
    assert.equal(store.enrolledLearners('theory/sql', '%').total, 0)
    assert.equal(store.enrolledLearners('theory/sql', "' OR 1=1 --").total, 0)
    assert.equal(store.enrolledLearners('theory/sql', '', 2).learners.length, 0)
    for (let i = 0; i < 54; i++) {
      const extra = store.signIn({sub:`extra-${i}`,email:`extra-${i}@test.local`,email_verified:true},60000)
      store.enroll(extra.user.id, 'theory/sql')
    }
    const pageOne = store.enrolledLearners('theory/sql', '', 1), pageTwo = store.enrolledLearners('theory/sql', '', 2)
    assert.equal(pageOne.total, 56)
    assert.equal(pageOne.learners.length, 50)
    assert.equal(pageTwo.learners.length, 6)
    assert.equal(new Set([...pageOne.learners,...pageTwo.learners].map(u=>u.id)).size,56)
  } finally { store.close(); rmSync(dir,{recursive:true,force:true}) }
})
test('API authenticates enrollment, enforces origin and validates courses; only admins see rosters', async () => {
  const store = createStore(':memory:')
  const one = store.signIn({sub:'one',email:'one@test.local',email_verified:true},60000)
  const two = store.signIn({sub:'two',email:'two@test.local',email_verified:true},60000)
  const admin = store.signIn({sub:'admin',email:'admin@test.local',email_verified:true},60000)
  store.setRole(admin.user.email, 'admin')
  const origin = 'http://localhost:5173'
  const server = createAuthServer({store,origin,provider:{},advancedRunner:null})
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const base = `http://127.0.0.1:${server.address().port}`
  const headers = token => ({Cookie:`datalab_session=${token}`,Origin:origin,'Content-Type':'application/json'})
  const enroll = (body, h=headers(one.sessionToken)) => fetch(base+'/api/learning/enrollments',{method:'PUT',headers:h,body:JSON.stringify(body)})
  try {
    assert.equal((await fetch(base+'/api/learning/enrollments')).status,401)
    assert.equal((await enroll({course:'theory/sql'},{})).status,401)
    assert.equal((await enroll({course:'theory/sql'},{...headers(one.sessionToken),Origin:'https://other.example'})).status,403)
    assert.equal((await enroll({course:'theory/sql'},{...headers(one.sessionToken),'Sec-Fetch-Site':'cross-site'})).status,403)
    for (const body of [null,{}, {course:'unknown'}, {course:{id:'theory/sql'}}]) assert.equal((await enroll(body)).status,400)
    assert.equal((await fetch(base+'/api/learning/enrollments',{method:'PUT',headers:headers(one.sessionToken),body:'broken'})).status,400)
    for (const course of catalog) assert.equal((await enroll({course:course.id,userId:two.user.id,...(course.id.startsWith('classes/')?{zaloPhone:'0912345678'}:{})})).status,200)
    const classCourse = 'classes/binh-dan-hoc-data'
    assert.equal((await enroll({course:classCourse,zaloPhone:'0912345678',availability:'unknown'})).status,400)
    assert.equal((await enroll({course:classCourse,zaloPhone:'0912345678',availability:'Thứ 2 + Thứ 5'})).status,200)
    assert.equal(store.enrolledLearners(classCourse).learners[0].availability,'Thứ 2 + Thứ 5')
    const first = await (await enroll({course:'theory/sql'})).json()
    const repeat = await (await enroll({course:'theory/sql'})).json()
    assert.deepEqual(first, repeat)
    assert.equal((await (await fetch(base+'/api/learning/enrollments',{headers:headers(one.sessionToken)})).json()).enrollments.length,catalog.length)
    assert.deepEqual((await (await fetch(base+'/api/learning/enrollments',{headers:headers(two.sessionToken)})).json()).enrollments,[])
    assert.equal((await fetch(base+'/api/admin/enrollments')).status,401)
    assert.equal((await fetch(base+'/api/admin/enrollments',{headers:headers(one.sessionToken)})).status,403)
    const response = await fetch(base+'/api/admin/enrollments?course=theory/sql',{headers:headers(admin.sessionToken)})
    assert.equal(response.status,200)
    const roster = await response.json()
    assert.equal(roster.courses.length,catalog.length)
    assert.equal(roster.courses.find(c=>c.id==='theory/sql').count,1)
    assert.equal(roster.learners[0].email,one.user.email)
    assert.equal(roster.learners[0].lastStudiedAt,null)
    assert.equal(roster.learners[0].completedLessons,0)
    for (const query of ['course=unknown','page=-1','page=1.5']) assert.equal((await fetch(base+'/api/admin/enrollments?'+query,{headers:headers(admin.sessionToken)})).status,400)
    assert.equal((await (await fetch(base+'/api/admin/enrollments?course=theory/sql&search=missing',{headers:headers(admin.sessionToken)})).json()).total,0)
    assert.equal(store.session(one.sessionToken).role,'guest')
    store.logout(one.sessionToken)
    assert.equal((await enroll({course:'theory/sql'})).status,401)
  } finally { await new Promise(resolve=>server.close(resolve)); store.close() }
})

test('public participant totals count approved people only and expose no roster', async () => {
  const store = createStore(':memory:')
  const a = store.signIn({sub:'count-a',email:'a@count.test',email_verified:true},60000)
  const b = store.signIn({sub:'count-b',email:'b@count.test',email_verified:true},60000)
  store.setCoursePolicy('theory/sql','approval',a.user.id)
  store.enroll(a.user.id,'theory/sql')
  store.enroll(b.user.id,'theory/sql')
  const server=createAuthServer({store,origin:'http://localhost:5173',provider:{},advancedRunner:null})
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const url=`http://127.0.0.1:${server.address().port}/api/learning/courses`
  const count=async()=>{
    const response=await fetch(url)
    assert.equal(response.status,200)
    const body=await response.json()
    assert.equal(JSON.stringify(body).includes('a@count.test'),false)
    assert.equal(body.courses.find(c=>c.id==='practice/python').participantCount,0)
    return body.courses.find(c=>c.id==='theory/sql').participantCount
  }
  try {
    assert.equal(await count(),0)
    store.reviewEnrollment('theory/sql',a.user.id,'approved',a.user.id)
    store.reviewEnrollment('theory/sql',b.user.id,'rejected',a.user.id)
    assert.equal(await count(),1)
    store.enroll(a.user.id,'theory/sql')
    assert.equal(await count(),1)
    store.reviewEnrollment('theory/sql',b.user.id,'approved',a.user.id)
    assert.equal(await count(),2)
    store.reviewEnrollment('theory/sql',a.user.id,'rejected',a.user.id)
    assert.equal(await count(),1)
  } finally { await new Promise(resolve=>server.close(resolve));store.close() }
})

test('class availability persists without changing enrollment status or leaking into public participants', () => {
 const dir=mkdtempSync(join(tmpdir(),'class-availability-'))
 let store=createStore(join(dir,'auth.sqlite'))
 try {
  const {user}=store.signIn({sub:'availability',email:'availability@test.local',email_verified:true},60000)
  const course='classes/binh-dan-hoc-data'
  const first=store.enroll(user.id,course,'0912345678','Tất cả buổi tối!')
  store.enroll(user.id,course,'0912345678')
  store.close();store=createStore(join(dir,'auth.sqlite'))
  const learner=store.enrolledLearners(course).learners[0]
  assert.equal(learner.availability,'Tất cả buổi tối!')
  assert.equal(store.pendingEnrollments().requests.find(item=>item.id===user.id)?.availability,'Tất cả buổi tối!')
  assert.equal(learner.status,first.status)
  assert.equal(learner.enrolledAt,first.enrolledAt)
  assert.equal(JSON.stringify(store.enrollmentCounts()).includes('Tất cả buổi tối!'),false)
 } finally {store.close();rmSync(dir,{recursive:true,force:true})}
})
