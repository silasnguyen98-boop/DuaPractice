import test from 'node:test'
import assert from 'node:assert/strict'
import {learningCalendarSummary,vietnamDay} from '../src/learningCalendarModel.mjs'
const entry=(lesson,time)=>({course:'practice/sql',lesson,completed:true,completedAt:Date.parse(time)})
test('groups first completions by Vietnam day and ignores duplicates and undated entries',()=>{
 const a=entry('a','2026-11-01T17:00:00Z')
 const result=learningCalendarSummary([a,a,entry('b','2026-11-02T16:59:59Z'),{...a,lesson:'draft',completed:false},{...a,lesson:'unknown',completedAt:null}], '2026-11-03')
 assert.equal(vietnamDay(a.completedAt),'2026-11-02')
 assert.deepEqual(result,{counts:{'2026-11-02':2},streak:1,longest:1})
})
test('streak survives today, expires after missed day and preserves longest run across months',()=>{
 const entries=['2026-10-30','2026-10-31','2026-11-01','2026-11-04'].map(day=>entry(day,`${day}T12:00:00+07:00`))
 assert.equal(learningCalendarSummary(entries,'2026-11-02').streak,3)
 assert.equal(learningCalendarSummary(entries,'2026-11-03').streak,0)
 const result=learningCalendarSummary(entries,'2026-11-04')
 assert.equal(result.streak,1);assert.equal(result.longest,3)
 assert.equal(learningCalendarSummary([],'2026-11-04').streak,0)
})
test('progress exposes first completion timestamp unchanged after editing an old exercise',async()=>{
 const {createStore}=await import('./store.mjs')
 const store=createStore(':memory:')
 try {
  const {user}=store.signIn({sub:'calendar',email:'calendar@test.local',email_verified:true},60000)
  const value={course:'practice/sql',lesson:'calendar-test',completed:true}
  store.saveProgress(user.id,value)
  const first=store.progress(user.id)[0].completedAt
  assert.ok(first>0)
  store.db.prepare('UPDATE learning_progress SET completed_at=? WHERE user_id=?').run(first-86400000,user.id)
  store.saveProgress(user.id,{...value,code:'SELECT 1',completed:false})
  const saved=store.progress(user.id)[0]
  assert.equal(saved.completedAt,first-86400000)
  assert.equal(saved.completed,true)
  assert.equal(saved.code,'SELECT 1')
 }finally{store.close()}
})
