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
