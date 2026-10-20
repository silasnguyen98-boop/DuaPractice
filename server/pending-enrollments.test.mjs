import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'

test('pending queue spans courses, paginates, searches and reviews only the selected enrollment', async () => {
  const store = createStore(':memory:')
  const admin = store.signIn({sub:'queue-admin', email:'admin@queue.test', email_verified:true}, 60000)
  store.setRole(admin.user.email, 'admin')
  const courses = ['theory/python', 'theory/sql']
  courses.forEach(course => store.setCoursePolicy(course, 'approval', admin.user.id))
  const users = Array.from({length:52}, (_, i) => store.signIn({sub:`queue-${i}`, name:`Learner ${i}`, email:`learner-${i}@queue.test`, email_verified:true}, 60000))
  users.forEach(person => store.enroll(person.user.id, courses[0]))
  store.setRole(users[0].user.email, 'student')
  store.enroll(users[0].user.id, courses[1])
  store.enroll(admin.user.id, courses[0])
  store.reviewEnrollment(courses[0], admin.user.id, 'approved', admin.user.id)
  const origin = 'http://localhost:5173'
  const server = createAuthServer({store, origin, provider:{}, advancedRunner:null})
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const base = `http://127.0.0.1:${server.address().port}`
  const headers = person => person ? {Cookie:`datalab_session=${person.sessionToken}`} : {}
  const get = (query = '', person = admin) => fetch(`${base}/api/admin/pending-enrollments${query}`, {headers:headers(person)})
  const review = (status, extra = {}) => fetch(`${base}/api/admin/enrollments`, {method:'PATCH', headers:{...headers(admin), Origin:origin, 'Content-Type':'application/json', ...extra}, body:JSON.stringify({course:courses[0], userId:users[0].user.id, status})})
  try {
    assert.equal((await get('', null)).status, 401)
    assert.equal((await get('', users[0])).status, 403)
    for (const page of ['0', '-1', '1.5', 'NaN', '1000001']) assert.equal((await get(`?page=${page}`)).status, 400)
    assert.equal((await get('?course=invalid')).status, 400)
    const scoped = await (await get('?course=theory%2Fpython')).json()
    assert.equal(scoped.total, 52)
    assert.ok(scoped.requests.every(row => row.course === courses[0]))
    assert.equal(scoped.courses.find(item => item.id === courses[0]).pending, 52)
    assert.equal(scoped.courses.find(item => item.id === courses[1]).pending, 1)
    assert.equal((await (await get('?course=theory%2Fpython&page=2')).json()).requests.length, 2)
    assert.equal((await (await get('?course=theory%2Fpython&search=learner-0%40queue.test')).json()).total, 1)
    const first = await (await get()).json(), second = await (await get('?page=2')).json()
    assert.equal(first.total, 53)
    assert.equal(first.requests.length, 50)
    assert.equal(second.requests.length, 3)
    const all = [...first.requests, ...second.requests]
    assert.equal(new Set(all.map(row => `${row.id}:${row.course}`)).size, 53)
    assert.ok(all.every((row, i) => !i || row.enrolledAt >= all[i-1].enrolledAt))
    assert.ok(all.some(row => row.course === courses[1]))
    const found = await (await get('?search=learner-0%40queue.test')).json()
    assert.equal(found.total, 2)
    assert.ok(found.requests.every(row => row.email === users[0].user.email))
    assert.ok(found.requests.every(row => row.role === 'student'))
    assert.equal((await (await get('?search=%25')).json()).total, 0)
    assert.equal((await review('approved', {Origin:'https://other.test'})).status, 403)
    assert.equal((await review('approved')).status, 200)
    const remaining = await (await get('?search=learner-0%40queue.test')).json()
    assert.equal(remaining.total, 1)
    assert.equal(remaining.requests[0].course, courses[1])
    store.reviewEnrollment(courses[1], users[0].user.id, 'rejected', admin.user.id)
    assert.equal((await (await get('?search=learner-0%40queue.test')).json()).total, 0)
    assert.equal((await (await get()).json()).total, 51)
    const empty = await (await get('?course=theory%2Fsql')).json()
    assert.equal(empty.total, 0)
    assert.equal(empty.courses.find(item => item.id === courses[1]).pending, 0)
  } finally { await new Promise(resolve => server.close(resolve)); store.close() }
})
