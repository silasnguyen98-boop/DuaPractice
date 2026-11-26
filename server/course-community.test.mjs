import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'

test('community ranks globally, requires 50 approved learners and exposes only limited photos', () => {
  const store = createStore(':memory:')
  try {
    const ids = store.coursePolicies().slice(0, 5).map(course => course.id)
    for (let i = 0; i < 55; i++) {
      const {user} = store.signIn({sub:`u${i}`, email:`u${i}@test.local`, name:'Learner', picture:`https://lh3.googleusercontent.com/photo-${i}`, email_verified:true}, 60000)
      for (const [index, total] of [55, 53, 50, 50, 49].entries()) {
        if (i >= total) continue
        store.enroll(user.id, ids[index])
        store.reviewEnrollment(ids[index], user.id, 'approved', user.id)
      }
    }
    let courses = store.publicCourseCommunity()
    assert.equal(courses.filter(course => course.isPopular).length, 3)
    assert.ok(courses.find(course => course.id === ids[0]).isPopular)
    assert.equal(courses.find(course => course.id === ids[4]).isPopular, false)
    for (const course of courses.filter(course => ids.includes(course.id))) {
      assert.equal(course.participantAvatars.length, 3)
      assert.ok(course.participantAvatars.every(image => image.startsWith('https://lh3.googleusercontent.com/')))
      assert.equal(JSON.stringify(course).includes('@test.local'), false)
    }
    const learner = store.signIn({sub:'pending', email:'pending@test.local', picture:'https://example.com/pending', email_verified:true},60000).user
    store.enroll(learner.id, ids[4])
    store.reviewEnrollment(ids[4],learner.id,'pending',learner.id)
    courses = store.publicCourseCommunity()
    assert.equal(courses.find(course => course.id === ids[4]).participantCount, 49)
    assert.equal(courses.find(course => course.id === ids[4]).isPopular, false)
    assert.equal(courses.find(course => course.id === ids[4]).participantAvatars.includes('https://example.com/pending'),false)
  } finally {store.close()}
})

test('community statistics reuse reads but invalidate on enrollment/photo writes and gift expiry',async()=>{
 const store=createStore(':memory:');try{
  const user=store.signIn({sub:'cache-reader',email:'cache@test.local',name:'Learner',picture:'https://example.test/original.png',email_verified:true},60000).user,course='theory/sql'
  let queries=0;const original=store.enrollmentCounts.bind(store);store.enrollmentCounts=()=>{queries++;return original()}
  store.publicCourseCommunity();store.publicCourseCommunity();assert.equal(queries,1)
  store.db.prepare("INSERT INTO course_enrollments(user_id,course,enrolled_at,status) VALUES(?,?,?,'approved')").run(user.id,course,Date.now())
  const approved=store.publicCourseCommunity().find(c=>c.id===course);assert.equal(approved.participantCount,1);assert.equal(queries,2)
  approved.participantAvatars.push('https://example.test/mutated.png');assert.equal(store.publicCourseCommunity().find(c=>c.id===course).participantAvatars.length,1);assert.equal(queries,2)
  store.db.prepare('UPDATE users SET image=? WHERE id=?').run('https://example.test/new.png',user.id);assert.deepEqual(store.publicCourseCommunity().find(c=>c.id===course).participantAvatars,['https://example.test/new.png']);assert.equal(queries,3)
  store.db.prepare("UPDATE course_enrollments SET status='pending' WHERE user_id=? AND course=?").run(user.id,course)
  store.db.prepare('INSERT INTO promo_course_grants(user_id,course,expires_at,granted_at) VALUES(?,?,?,?)').run(user.id,course,Date.now()+200,Date.now())
  assert.equal(store.publicCourseCommunity().find(c=>c.id===course).participantCount,1);const before=queries
  await new Promise(resolve=>setTimeout(resolve,230));assert.equal(store.publicCourseCommunity().find(c=>c.id===course).participantCount,0);assert.equal(queries,before+1)
 }finally{store.close()}
})
