import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createStore } from './store.mjs'
import { createAuthServer } from './auth.mjs'
function student(store, sub, name = sub, role = 'student') {
  const signed = store.signIn({ sub, name, email: `${sub}@test.local`, email_verified: true }, 60000)
  store.setRole(signed.user.email, role)
  return signed
}
const complete = (store, user, course, lesson) => store.saveProgress(user.user.id, { course, lesson, completed: true, code: 'private draft' })
test('learning counts remain valid while DUA ranks share ties across all account roles', () => {
  const store = createStore(':memory:')
  try {
    const a = student(store, 'a'), b = student(store, 'b'), c = student(store, 'c')
    const admin = student(store, 'admin', 'Admin', 'admin'), guest = student(store, 'guest', 'Guest', 'guest')
    for (const person of [a, b, admin, guest]) complete(store, person, 'practice/sql', 'sql-basic-select-01')
    complete(store, a, 'practice/sql', 'sql-basic-select-01')
    complete(store, a, 'practice/python', 'py-basic-print-variables-01')
    complete(store, b, 'practice/sql', 'sql-basic-order-02')
    complete(store, c, 'practice/sql', 'sql-basic-select-01')
    complete(store, a, 'practice/sql', 'fabricated-lesson')
    complete(store, a, 'theory/python', 'py-zero-01-01')
    complete(store, a, 'certification/power-bi', 'dax-fundamentals')
    complete(store, b, 'theory/python', 'py-zero-01-01')
    complete(store, b, 'certification/power-bi', 'dax-fundamentals')
    complete(store, a, 'theory/python', 'not-a-real-lesson')
    store.saveProgress(a.user.id, { course: 'practice/sql', lesson: 'sql-basic-aggregate-02', completed: false })
    const board = store.leaderboard(a.user.id)
    assert.equal(board.total, 5)
    assert.deepEqual(board.entries.map(row => row.rank), [1, 1, 1, 1, 1])
    assert.equal(board.currentUser.points, 0)
    assert.equal(board.currentUser.completed, 4)
    assert.equal(board.currentUser.sqlCompleted, 1)
    assert.equal(board.currentUser.pythonCompleted, 1)
    assert.equal(store.leaderboard(a.user.id, 'sql').currentUser.rank, 1)
    assert.equal(store.leaderboard(a.user.id, 'python').currentUser.points, 0)
    assert.equal(store.leaderboard(admin.user.id).currentUser.points, 0)
    assert.equal(store.leaderboard(guest.user.id).currentUser.points, 0)
    const serialized = JSON.stringify(board)
    for (const privateValue of [a.user.email, a.user.id, 'private draft', 'sessionToken']) assert.equal(serialized.includes(privateValue), false)
  } finally { store.close() }
})
test('current learner rank is returned even beyond the top 100', () => {
  const store = createStore(':memory:')
  try {
    for (let i = 0; i < 101; i++) {
      const person = student(store, `top-${i}`)
      complete(store, person, 'practice/sql', 'sql-basic-select-01')
      complete(store, person, 'practice/sql', 'sql-basic-order-02')
      store.db.prepare('INSERT INTO garden_coin_events VALUES(?,?,?,?)').run(person.user.id,'earned',18,Date.now())
    }
    const last = student(store, 'last')
    complete(store, last, 'practice/sql', 'sql-basic-select-01')
    const board = store.leaderboard(last.user.id)
    assert.equal(board.entries.length, 100)
    assert.equal(board.total, 102)
    assert.equal(board.currentUser.rank, 102)
    assert.equal(board.currentUser.isCurrentUser, true)
  } finally { store.close() }
})
test('leaderboard API requires a valid session and rejects invalid filters', async () => {
  const store = createStore(':memory:')
  const person = student(store, 'viewer')
  const server = createAuthServer({ store, origin: 'http://localhost:5173', provider: {} })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const url = `http://127.0.0.1:${server.address().port}/api/learning/leaderboard`
  const headers = { Cookie: `datalab_session=${person.sessionToken}` }
  try {
    assert.equal((await fetch(url)).status, 401)
    assert.equal((await fetch(url + '?subject=invalid', { headers })).status, 400)
    const response = await fetch(url, { headers })
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    assert.equal((await response.json()).entries[0].points, 0)
    store.logout(person.sessionToken)
    assert.equal((await fetch(url, { headers })).status, 401)
  } finally { await new Promise(resolve => server.close(resolve)); store.close() }
})

test('learning completions do not grant DUA ranking points by themselves', () => {
  const store = createStore(':memory:')
  try {
    const learner = student(store, 'reading-only')
    complete(store, learner, 'theory/python', 'py-zero-01-01')
    complete(store, learner, 'theory/python', 'py-zero-01-01')
    const board = store.leaderboard(learner.user.id)
    assert.equal(board.currentUser.points, 0)
    assert.equal(board.currentUser.rank, 1)
    assert.equal(board.currentUser.completed, 1)
    assert.equal(store.leaderboard(learner.user.id, 'sql').currentUser.points, 0)
  } finally { store.close() }
})

test('top ten includes real accounts with zero DUA', () => {
  const store = createStore(':memory:')
  try {
    for (let i = 0; i < 12; i++) student(store, `zero-${i}`)
    const board = store.leaderboard('')
    assert.equal(board.total, 12)
    assert.equal(board.entries.slice(0, 10).length, 10)
    assert.ok(board.entries.every(entry => entry.points === 0 && entry.completed === 0 && entry.rank === 1))
  } finally { store.close() }
})

test('Data Analyst exercises count as Python and keep course progress separate', () => {
  const store = createStore(':memory:')
  try {
    const learner = student(store, 'python-da')
    complete(store, learner, 'practice/python', 'py-basic-print-variables-01')
    complete(store, learner, 'practice/python-data-analyst', 'py-da-metrics-08')
    complete(store, learner, 'practice/python-data-analyst', 'py-da-metrics-08')
    complete(store, learner, 'practice/python-data-analyst', 'fake-lesson')
    const board = store.leaderboard(learner.user.id, 'python')
    assert.equal(board.currentUser.pythonCompleted, 2)
    assert.equal(board.currentUser.points, 0)
    assert.equal(store.leaderboard(learner.user.id, 'sql').currentUser.points, 0)
    assert.equal(store.progress(learner.user.id).filter(entry => entry.lesson === 'py-da-metrics-08').length, 1)
  } finally { store.close() }
})


test('thinking lessons add Python completion credit once and ignore unknown lessons', () => {
  const store = createStore(':memory:')
  try {
    const learner = student(store, 'python-thinking')
    complete(store, learner, 'practice/python', 'py-basic-print-variables-01')
    complete(store, learner, 'practice/python-thinking', 'py-thinking-prefix-01')
    complete(store, learner, 'practice/python-thinking', 'py-thinking-prefix-01')
    complete(store, learner, 'practice/python-thinking', 'fake-lesson')
    const board = store.leaderboard(learner.user.id, 'python')
    assert.equal(board.currentUser.pythonCompleted, 2)
    assert.equal(board.currentUser.points, 0)
    assert.equal(store.leaderboard(learner.user.id, 'all').currentUser.points, 0)
    assert.equal(store.leaderboard(learner.user.id, 'sql').currentUser.points, 0)
  } finally { store.close() }
})


test('visualization counts Python completion credit once and preserves other course scores', () => {
  const store=createStore(':memory:')
  try {
    const learner=student(store,'python-visualization')
    complete(store,learner,'practice/python-thinking','py-thinking-prefix-01')
    complete(store,learner,'practice/python-visualization','py-viz-fundamentals-01')
    complete(store,learner,'practice/python-visualization','py-viz-fundamentals-01')
    complete(store,learner,'practice/python-visualization','fake-lesson')
    const board=store.leaderboard(learner.user.id,'python')
    assert.equal(board.currentUser.pythonCompleted,2)
    assert.equal(board.currentUser.points,0)
    assert.equal(store.leaderboard(learner.user.id,'all').currentUser.points,0)
    assert.equal(store.leaderboard(learner.user.id,'sql').currentUser.points,0)
  } finally { store.close() }
})

test('replaced SQL lessons do not count toward the new curriculum and historical records remain', () => {
  const store=createStore(':memory:')
  try {
    const learner=student(store,'sql-basic-replacement')
    complete(store,learner,'practice/sql','sql-select')
    complete(store,learner,'practice/sql','sql-basic-select-01')
    complete(store,learner,'practice/sql','sql-basic-select-01')
    complete(store,learner,'practice/sql','sql-basic-join-05')
    const board=store.leaderboard(learner.user.id,'sql')
    assert.equal(board.currentUser.sqlCompleted,2)
    assert.equal(board.currentUser.points,0)
    assert.ok(store.progress(learner.user.id).some(entry=>entry.lesson==='sql-select'))
  } finally { store.close() }
})


test('advanced SQL adds SQL completion credit once and stays distinct from basic SQL', () => {
  const store=createStore(':memory:')
  try {
    const learner=student(store,'advanced-sql')
    complete(store,learner,'practice/sql','sql-basic-select-01')
    complete(store,learner,'practice/sql-advanced','sql-adv-procedures-01')
    complete(store,learner,'practice/sql-advanced','sql-adv-procedures-01')
    complete(store,learner,'practice/sql-advanced','fake-lesson')
    assert.equal(store.leaderboard(learner.user.id,'sql').currentUser.sqlCompleted,2)
    assert.equal(store.leaderboard(learner.user.id,'sql').currentUser.points,0)
    assert.equal(store.leaderboard(learner.user.id,'python').currentUser.points,0)
  } finally {store.close()}
})

test('analyst theory contributes completion credit once and keeps foundation progress separate', () => {
  const store = createStore(':memory:')
  try {
    const learner = student(store, 'analyst-theory')
    complete(store, learner, 'theory/python', 'py-zero-01-01')
    complete(store, learner, 'theory/python-data-analyst', 'py-da-basic-01-01')
    complete(store, learner, 'theory/python-data-analyst', 'py-da-basic-01-01')
    complete(store, learner, 'theory/python-data-analyst', 'unknown-lesson')
    assert.equal(store.leaderboard(learner.user.id).currentUser.points, 0)
    assert.equal(store.leaderboard(learner.user.id).currentUser.completed, 2)
  } finally { store.close() }
})

test('intermediate theory has independent completion credit and completion counts only once', () => {
  const store = createStore(':memory:')
  try {
    const learner = student(store, 'intermediate')
    complete(store, learner, 'theory/python', 'py-zero-01-01')
    complete(store, learner, 'theory/python-intermediate', 'py-intermediate-01-01')
    complete(store, learner, 'theory/python-intermediate', 'py-intermediate-01-01')
    complete(store, learner, 'theory/python-intermediate', 'unknown')
    assert.equal(store.leaderboard(learner.user.id).currentUser.points, 0)
    assert.equal(store.leaderboard(learner.user.id).currentUser.completed, 2)
  } finally { store.close() }
})

test('analyst intermediate theory contributes completion credit once with independent course history', () => {
  const store = createStore(':memory:')
  try {
    const learner = student(store, 'analyst-intermediate')
    complete(store, learner, 'theory/python-data-analyst', 'py-da-basic-01-01')
    complete(store, learner, 'theory/python-data-analyst-intermediate', 'py-da-intermediate-01-01')
    complete(store, learner, 'theory/python-data-analyst-intermediate', 'py-da-intermediate-01-01')
    complete(store, learner, 'theory/python-data-analyst-intermediate', 'unknown')
    assert.equal(store.leaderboard(learner.user.id).currentUser.points, 0)
    assert.equal(store.leaderboard(learner.user.id).currentUser.completed, 2)
  } finally { store.close() }
})

test('advanced analyst theory counts valid completion once and stays separate from intermediate', () => {
  const store = createStore(':memory:')
  try {
    const learner = student(store, 'analyst-advanced')
    complete(store, learner, 'theory/python-data-analyst-intermediate', 'py-da-intermediate-01-01')
    complete(store, learner, 'theory/python-data-analyst-advanced', 'py-da-advanced-01-01')
    complete(store, learner, 'theory/python-data-analyst-advanced', 'py-da-advanced-01-01')
    complete(store, learner, 'theory/python-data-analyst-advanced', 'unknown')
    assert.equal(store.leaderboard(learner.user.id).currentUser.points, 0)
    assert.equal(store.leaderboard(learner.user.id).currentUser.completed, 2)
  } finally { store.close() }
})
