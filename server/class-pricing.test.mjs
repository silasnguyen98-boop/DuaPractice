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
