import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {applyClassOffer} from './class-pricing.mjs'
import {createStore} from './store.mjs'
const classes=JSON.parse(readFileSync(new URL('./class-catalog.json',import.meta.url)))

test('monthly offers end before the 15th in Vietnam and respect changed admin prices',()=>{
  for(const course of classes.filter(item=>item.discountBefore)) {
    const cutoff=Date.parse(`${course.discountBefore}T00:00:00+07:00`)
    assert.equal(applyClassOffer(course,cutoff-1).priceVnd,course.earlyPriceVnd)
    assert.equal(applyClassOffer(course,cutoff).priceVnd,5000000)
    assert.equal(applyClassOffer(course,cutoff).offerActive,false)
    assert.equal(applyClassOffer({...course,priceVnd:4000000},cutoff-1).priceVnd,4000000)
  }
})

test('new cohorts seed paid tuition and keep enrollment rosters separate',()=>{
  const store=createStore(':memory:')
  try {
    const {user}=store.signIn({sub:'monthly',email:'monthly@test.local',email_verified:true},60000)
    const november=classes[1],december=classes[2]
    assert.equal(store.coursePolicies().find(c=>c.id===november.id).priceVnd,5000000)
    assert.equal(store.coursePolicies().find(c=>c.id===december.id).pricing,'paid')
    store.enroll(user.id,november.id,'0912345678')
    store.reviewEnrollment(november.id,user.id,'approved',null)
    store.enroll(user.id,december.id,'0912345678')
    assert.equal(store.enrollments(user.id).length,2)
    assert.equal(store.enrolledLearners(november.id).learners[0].status,'approved')
    assert.equal(store.enrolledLearners(december.id).learners[0].status,'pending')
  } finally {store.close()}
})

test('DA08 costs 3.9 million before October 31 in Vietnam',()=>{
  const course=classes.find(item=>item.id==='classes/binh-dan-hoc-data')
  assert.equal(course.discountBefore,'2026-10-31')
  assert.equal(applyClassOffer(course,Date.parse('2026-10-30T23:59:59+07:00')).priceVnd,3900000)
  assert.equal(applyClassOffer(course,Date.parse('2026-10-31T00:00:00+07:00')).offerActive,false)
})

test('Zoom cohort settings are editable and public registration uses current database prices', async () => {
  const {createAuthServer} = await import('./auth.mjs')
  const {mkdtempSync, rmSync} = await import('node:fs')
  const {tmpdir} = await import('node:os')
  const {join} = await import('node:path')
  const dir = mkdtempSync(join(tmpdir(),'dua-class-cohorts-'))
  const dbPath = join(dir, 'auth.sqlite')
  let store = createStore(dbPath)
  const login = name => store.signIn({sub:name,email:name+'@test.local',email_verified:true},60000)
  const admin = login('zoom-admin')
  const learner = login('zoom-learner')
  const [november, december] = classes.slice(1)
  store.setRole(admin.user.email,'admin')
  store.setCoursePricing(december.id,'paid',5000000)
  store.enroll(learner.user.id, november.id, '0912345678')
  // Simulate production coming from a version that only stored the price.
  store.db.exec('DROP TABLE class_cohorts')
  store.close()
  store = createStore(dbPath)
  const origin = 'http://localhost:5173'
  const server = createAuthServer({store,origin,provider:{}})
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const call = (path, {method='GET',person=learner,body}={}) => fetch(`http://127.0.0.1:${server.address().port}`+path, {
    method, headers:{Cookie:`datalab_session=${person.sessionToken}`,Origin:origin,'Content-Type':'application/json'},
    body:body === undefined ? undefined : JSON.stringify(body),
  })
  try {
    const adminPath = '/api/admin/class-cohorts'
    const publicClasses = async () => (await (await call('/api/learning/courses')).json()).courses.filter(c=>c.id.startsWith('classes/'))
    assert.deepEqual((await publicClasses()).map(c=>[c.id,c.priceVnd]),[[december.id,3500000]])
    assert.equal((await call(adminPath)).status,403)
    const managed = (await (await call(adminPath,{person:admin})).json()).courses
    assert.equal(managed.find(c=>c.id===november.id).visible,false)
    assert.equal(store.enrollments(learner.user.id).find(c=>c.course===november.id).status,'pending')
    assert.equal((await call('/api/learning/enrollments',{method:'PUT',person:admin,body:{course:november.id,zaloPhone:'0912345678'}})).status,409)
    const next = {id:'classes/binh-dan-hoc-data-2027-01',title:'Lớp DA11',startDate:'2027-01-22',scheduleLabel:'Tháng 01/2027',timeLabel:'20:00 - 22:00',priceVnd:3500000,visible:true}
    assert.equal((await call(adminPath,{method:'POST',body:next})).status,403)
    assert.equal((await call(adminPath,{method:'POST',person:admin,body:{...next,startDate:'2027-02-30'}})).status,400)
    assert.equal((await call(adminPath,{method:'POST',person:admin,body:next})).status,201)
    assert.equal((await call(adminPath,{method:'POST',person:admin,body:next})).status,409)
    assert.equal((await call(adminPath,{method:'PATCH',person:admin,body:{...next,priceVnd:3600000}})).status,200)
    assert.equal((await publicClasses()).find(c=>c.id===next.id).priceVnd,3600000)
    assert.equal((await call('/api/learning/enrollments',{method:'PUT',body:{course:next.id,zaloPhone:'0912345678'}})).status,200)
    const email = store.db.prepare('SELECT payload FROM zoom_enrollment_emails WHERE course=?').get(next.id)
    assert.equal(JSON.parse(email.payload).priceVnd,3600000)
    assert.equal((await call('/api/admin/enrollments',{method:'PATCH',person:admin,body:{course:next.id,userId:learner.user.id,status:'approved'}})).status,200)
    assert.equal((await call(adminPath,{method:'PATCH',person:admin,body:{...december,visible:false, priceVnd:3400000}})).status,200)
  } finally {
    await new Promise(resolve=>server.close(resolve))
    store.close()
  }
  try {
    store = createStore(dbPath)
    const saved = store.coursePolicies().find(c=>c.id===december.id)
    assert.equal(saved.visible,false)
    assert.equal(saved.priceVnd,3400000)
  } finally {
    store.close()
    rmSync(dir,{recursive:true,force:true})
  }
})
