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
    assert.equal(store.leaderboard(user.id, 'all', 'week', now).currentUser.points, 10)
    assert.equal(store.leaderboard(user.id, 'all', 'month', now).currentUser.points, 30)
    assert.equal(store.leaderboard(user.id, 'all', 'year', now).currentUser.points, 40)
    assert.equal(store.leaderboard(user.id).currentUser.points, 50)
    store.saveProgress(user.id, { course: 'practice/sql', lesson: ids[4], completed: true, code: 'new draft' })
    assert.equal(store.leaderboard(user.id, 'all', 'year', now).currentUser.points, 40)
  } finally { store.close() }
})
