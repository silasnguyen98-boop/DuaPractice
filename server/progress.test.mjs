import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createStore } from './store.mjs'
import { createAuthServer } from './auth.mjs'
test('progress is private, persists drafts, keeps completion and checks write origin and role', async () => {
  const store = createStore(':memory:')
  const first = store.signIn({ sub: 'one', email: 'one@test.local', email_verified: true }, 60000)
  const second = store.signIn({ sub: 'two', email: 'two@test.local', email_verified: true }, 60000)
  store.setRole(first.user.email, 'student')
  for (const course of ['practice/sql', 'certification/power-bi', 'practice/python-data-analyst', 'practice/python-thinking', 'practice/python-visualization', 'practice/sql-advanced']) {
    store.enroll(first.user.id, course)
    store.reviewEnrollment(course, first.user.id, 'approved', null)
  }
  for (const course of ['theory/python', 'theory/python-data-analyst', 'theory/python-intermediate', 'theory/python-data-analyst-intermediate', 'theory/python-data-analyst-advanced']) {
    store.enroll(second.user.id, course)
  }
  const origin = 'http://localhost:5173'
  const server = createAuthServer({ store, origin, provider: {}, isHackerRankStudent: async () => false })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const url = `http://127.0.0.1:${server.address().port}/api/learning/progress`
  const headers = { Origin: origin, Cookie: `datalab_session=${first.sessionToken}`, 'Content-Type': 'application/json' }
  const write = (body, custom = headers) => fetch(url, { method: 'PUT', headers: custom, body: JSON.stringify(body) })
  try {
    assert.equal((await fetch(url)).status, 401)
    const value = { course: 'practice/sql', lesson: 'sql-intro', completed: true, code: 'SELECT 1;' }
    assert.equal((await write(value, { ...headers, Origin: 'https://evil.example' })).status, 403)
    assert.equal((await write(value, { ...headers, Cookie: `datalab_session=${second.sessionToken}` })).status, 403)
    assert.equal((await write({ ...value, course: '../../users' })).status, 400)
    assert.equal((await write({ ...value, code: 'a'.repeat(80001) })).status, 400)
    const unenrolled = store.signIn({ sub: 'three', email: 'three@test.local', email_verified: true }, 60000)
    store.setRole(unenrolled.user.email, 'student')
    assert.equal((await write(value, { ...headers, Cookie: `datalab_session=${unenrolled.sessionToken}` })).status, 403)
    assert.equal((await write(value)).status, 200)
    assert.equal((await write({ course: value.course, lesson: value.lesson, completed: false })).status, 200)
    const saved = (await (await fetch(url, { headers })).json()).progress
    assert.equal(saved.length, 1)
    assert.equal(saved[0].completed, true)
    assert.equal(saved[0].code, 'SELECT 1;')
    assert.deepEqual((await (await fetch(url, { headers: { Cookie: `datalab_session=${second.sessionToken}` } })).json()).progress, [])
    assert.equal((await write({ course: 'theory/python', lesson: 'py-zero-01-01', completed: true }, { ...headers, Cookie: `datalab_session=${second.sessionToken}` })).status, 200)
    const analystTheory = { course: 'theory/python-data-analyst', lesson: 'py-da-basic-01-01', completed: true }
    const guestHeaders = { ...headers, Cookie: `datalab_session=${second.sessionToken}` }
    assert.equal((await write(analystTheory, guestHeaders)).status, 200)
    const guestProgress = (await (await fetch(url, { headers: guestHeaders })).json()).progress
    assert.ok(guestProgress.some(entry => entry.course === analystTheory.course && entry.completed))
    assert.ok(guestProgress.some(entry => entry.course === 'theory/python' && entry.completed))
    assert.equal((await write({ ...analystTheory, course: 'theory/python-data-analyst-invalid' })).status, 400)
    const intermediate = { course: 'theory/python-intermediate', lesson: 'py-intermediate-01-01', completed: true }
    assert.equal((await write(intermediate, guestHeaders)).status, 200)
    const independent = (await (await fetch(url, { headers: guestHeaders })).json()).progress
    assert.ok(independent.some(entry => entry.course === intermediate.course && entry.completed))
    assert.ok(independent.some(entry => entry.course === analystTheory.course && entry.completed))
    assert.equal((await write({ ...intermediate, course: 'theory/python-intermediate-invalid' })).status, 400)
    const analystIntermediate = { course: 'theory/python-data-analyst-intermediate', lesson: 'py-da-intermediate-01-01', completed: true }
    assert.equal((await write(analystIntermediate, guestHeaders)).status, 200)
    const allPython = (await (await fetch(url, { headers: guestHeaders })).json()).progress
    assert.ok(allPython.some(entry => entry.course === analystIntermediate.course && entry.completed))
    assert.ok(allPython.some(entry => entry.course === intermediate.course && entry.completed))
    assert.equal((await write({ ...analystIntermediate, course: 'theory/python-data-analyst-intermediate-invalid' })).status, 400)
    const advancedTheory = { course: 'theory/python-data-analyst-advanced', lesson: 'py-da-advanced-01-01', completed: true }
    assert.equal((await write(advancedTheory, guestHeaders)).status, 200)
    const advancedHistory = (await (await fetch(url, { headers: guestHeaders })).json()).progress
    assert.ok(advancedHistory.some(entry => entry.course === advancedTheory.course && entry.completed))
    assert.ok(advancedHistory.some(entry => entry.course === analystIntermediate.course && entry.completed))
    assert.equal((await write({ ...advancedTheory, course: 'theory/python-data-analyst-advanced-invalid' })).status, 400)
    const cert = { course: 'certification/power-bi', lesson: 'dax-fundamentals', completed: true }
    assert.equal((await write(cert)).status, 200)
    assert.equal((await write(cert, { ...headers, Cookie: `datalab_session=${second.sessionToken}` })).status, 403)
    const da = { course: 'practice/python-data-analyst', lesson: 'py-da-metrics-08', completed: true, code: 'result = 100' }
    assert.equal((await write(da)).status, 200)
    assert.equal((await write(da, { ...headers, Cookie: `datalab_session=${second.sessionToken}` })).status, 403)
    assert.equal((await write({ ...da, course: 'theory/python-data-analyst-invalid' })).status, 400)
    const daProgress = (await (await fetch(url, { headers })).json()).progress.find(entry => entry.course === da.course)
    assert.equal(daProgress.code, da.code)
    assert.equal(daProgress.completed, true)
    const thinking = { course: 'practice/python-thinking', lesson: 'py-thinking-prefix-01', completed: true, code: 'def solve(data): return [0]' }
    assert.equal((await write(thinking)).status, 200)
    assert.equal((await write(thinking, { ...headers, Cookie: `datalab_session=${second.sessionToken}` })).status, 403)
    assert.equal((await write({ ...thinking, course: 'theory/python-thinking' })).status, 400)
    const thinkingProgress = (await (await fetch(url, { headers })).json()).progress.find(entry => entry.course === thinking.course)
    assert.equal(thinkingProgress.code, thinking.code)
    assert.equal(thinkingProgress.completed, true)
    const viz = { course: 'practice/python-visualization', lesson: 'py-viz-fundamentals-01', completed: true, code: 'fig, ax = plt.subplots()' }
    assert.equal((await write(viz)).status, 200)
    assert.equal((await write(viz, { ...headers, Cookie: `datalab_session=${second.sessionToken}` })).status, 403)
    assert.equal((await write({ ...viz, course: 'theory/python-visualization' })).status, 400)
    const vizProgress = (await (await fetch(url, { headers })).json()).progress.find(entry => entry.course === viz.course)
    assert.equal(vizProgress.code, viz.code)
    assert.equal(vizProgress.completed, true)
    const advanced = { course: 'practice/sql-advanced', lesson: 'sql-adv-procedures-01', completed: true, code: 'EXEC dbo.GetOrdersByDate;' }
    assert.equal((await write(advanced)).status, 200)
    assert.equal((await write(advanced, { ...headers, Cookie: `datalab_session=${second.sessionToken}` })).status, 403)
    assert.equal((await write({ ...advanced, course: 'theory/sql-advanced' })).status, 403)
    assert.ok((await (await fetch(url, { headers })).json()).progress.some(entry => entry.course === advanced.course && entry.completed))
    store.logout(first.sessionToken)
    assert.equal((await write(value)).status, 401)
  } finally { await new Promise(resolve => server.close(resolve)); store.close() }
})
