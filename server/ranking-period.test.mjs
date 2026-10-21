import { test } from 'node:test'
import assert from 'node:assert/strict'
import { rankingPeriod } from './ranking-period.mjs'
import { createStore } from './store.mjs'
test('calendar periods use Vietnam time and Monday weeks across year boundaries', () => {
  const now = Date.parse('2026-01-01T00:00:00+07:00')
  assert.deepEqual(rankingPeriod('week', now), { start: Date.parse('2025-12-29T00:00:00+07:00'), end: Date.parse('2026-01-05T00:00:00+07:00') })
  assert.deepEqual(rankingPeriod('month', now), { start: Date.parse('2026-01-01T00:00:00+07:00'), end: Date.parse('2026-02-01T00:00:00+07:00') })
  assert.deepEqual(rankingPeriod('year', now), { start: Date.parse('2026-01-01T00:00:00+07:00'), end: Date.parse('2027-01-01T00:00:00+07:00') })
})
test('period XP uses first completion, includes start and excludes end, and keeps zero-point users', () => {
  const store = createStore(':memory:')
  try {
    const { user } = store.signIn({ sub: 'period', email: 'period@test.local', email_verified: true }, 60000)
    const now = Date.parse('2026-10-14T12:00:00+07:00')
    const dates = ['2026-10-12T00:00:00+07:00', '2026-10-19T00:00:00+07:00', '2026-10-01T00:00:00+07:00', '2026-01-01T00:00:00+07:00', '2025-12-31T23:59:59+07:00']
    const ids = ['sql-basic-select-01', 'sql-basic-order-02', 'sql-basic-aggregate-02', 'sql-basic-group-having-04', 'sql-basic-join-01']
    for (let i = 0; i < ids.length; i++) {
      store.saveProgress(user.id, { course: 'practice/sql', lesson: ids[i], completed: true })
      store.db.prepare('UPDATE learning_progress SET completed_at = ? WHERE user_id = ? AND lesson = ?').run(Date.parse(dates[i]), user.id, ids[i])
    }
    assert.equal(store.leaderboard(user.id, 'all', 'week', now).currentUser.points, 20)
    assert.equal(store.leaderboard(user.id, 'all', 'month', now).currentUser.points, 60)
    assert.equal(store.leaderboard(user.id, 'all', 'year', now).currentUser.points, 80)
    assert.equal(store.leaderboard(user.id).currentUser.points, 100)
    store.saveProgress(user.id, { course: 'practice/sql', lesson: ids[4], completed: true, code: 'new draft' })
    assert.equal(store.leaderboard(user.id, 'all', 'year', now).currentUser.points, 80)
  } finally { store.close() }
})

test('weekly rollover keeps the final Sunday millisecond and previous week crosses years',()=>{
 const end=Date.parse('2026-01-05T00:00:00+07:00')
 const before=rankingPeriod('week',end-1)
 assert.equal(before.end,end)
 assert.equal(rankingPeriod('week',end).start,end)
 assert.deepEqual(rankingPeriod('previous-week',end),before)
 assert.deepEqual(rankingPeriod('previous-week',Date.parse('2026-01-01T12:00:00+07:00')),{
  start:Date.parse('2025-12-22T00:00:00+07:00'),end:Date.parse('2025-12-29T00:00:00+07:00')
 })
})

test('previous week returns ten scorers, excludes zero XP and retains own rank outside top ten',()=>{
 const store=createStore(':memory:')
 try {
  const now=Date.parse('2026-10-19T00:00:00+07:00')
  const users=Array.from({length:12},(_,i)=>store.signIn({sub:`previous-${i}`,email:`previous-${i}@test.local`,name:`Learner ${String(i).padStart(2,'0')}`,email_verified:true},60000).user)
  const lesson='sql-basic-select-01'
  for (const user of users.slice(0,11)) {
   store.saveProgress(user.id,{course:'practice/sql',lesson,completed:true})
   store.db.prepare('UPDATE learning_progress SET completed_at=? WHERE user_id=?').run(now-1,user.id)
  }
  const board=store.leaderboard(users[10].id,'all','previous-week',now)
  assert.equal(board.entries.length,10)
  assert.equal(board.total,11)
  assert.equal(board.currentUser.points,20)
  assert.ok(board.entries.every(entry=>entry.points>0))
  assert.equal(store.leaderboard(users[11].id,'all','previous-week',now).currentUser,null)
  assert.equal(store.leaderboard(users[0].id,'all','week',now).currentUser.points,0)
 }finally{store.close()}
})

test('monthly rollover includes last millisecond and previous month handles leap years and January',()=>{
 for(const date of ['2024-03-01T00:00:00+07:00','2026-01-01T00:00:00+07:00']) {
  const now=Date.parse(date)
  assert.deepEqual(rankingPeriod('previous-month',now),rankingPeriod('month',now-1))
  assert.equal(rankingPeriod('month',now-1).end,now)
  assert.equal(rankingPeriod('month',now).start,now)
 }
 assert.equal(rankingPeriod('previous-month',Date.parse('2024-03-01T00:00:00+07:00')).start,Date.parse('2024-02-01T00:00:00+07:00'))
 const store=createStore(':memory:')
 try {
  const {user}=store.signIn({sub:'month',email:'month@test.local',email_verified:true},60000)
  const now=Date.parse('2026-11-01T00:00:00+07:00')
  store.saveProgress(user.id,{course:'practice/sql',lesson:'sql-basic-select-01',completed:true})
  store.db.prepare('UPDATE learning_progress SET completed_at=? WHERE user_id=?').run(now-1,user.id)
  assert.equal(store.leaderboard(user.id,'all','previous-month',now).currentUser.points,20)
  assert.equal(store.leaderboard(user.id,'all','month',now).currentUser.points,0)
 }finally {store.close()}
})
