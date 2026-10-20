import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'

const resource = {title:'Orders dataset', description:'Dữ liệu đơn hàng để thực hành.', category:'dataset', source:'DUA Edu', viewUrl:'https://example.org/orders', downloadUrl:'https://example.org/orders.csv', visible:true, sortOrder:0}
test('resources persist across restart, filter before pagination, and preserve existing account data', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dua-resources-')), file = join(dir, 'auth.sqlite')
  let store = createStore(file)
  try {
    const person = store.signIn({sub:'resource-user', email:'user@resource.test', email_verified:true}, 60000)
    store.enroll(person.user.id, 'theory/python')
    for (let i=0; i<26; i++) store.saveResource({...resource, title:`Dataset ${i}`, sortOrder:i})
    const hidden = store.saveResource({...resource, title:'Hidden book', category:'book', visible:false})
    store.close(); store = createStore(file)
    assert.equal(store.listResources().total, 26)
    assert.equal(store.listResources().resources.length, 24)
    assert.equal(store.listResources({page:2}).resources.length, 2)
    assert.equal(store.listResources({admin:true}).total, 27)
    assert.equal(store.listResources({category:'book'}).total, 0)
    assert.equal(store.listResources({category:'book', admin:true}).resources[0].id, hidden)
    assert.equal(store.listResources({search:'Dataset 25'}).total, 1)
    assert.equal(store.listResources({search:'%'}).total, 0)
    assert.equal(store.enrollments(person.user.id).length, 1)
    assert.ok(store.session(person.sessionToken))
  } finally {store.close(); rmSync(dir, {recursive:true, force:true})}
})

test('only admins manage resources; published links are readable publicly and unsafe URLs are rejected', async () => {
  const store = createStore(':memory:')
  const admin = store.signIn({sub:'resource-admin', email:'admin@resource.test', email_verified:true}, 60000)
  const guest = store.signIn({sub:'resource-guest', email:'guest@resource.test', email_verified:true}, 60000)
  store.setRole(admin.user.email, 'admin')
  const origin = 'http://localhost:5173', server = createAuthServer({store, origin, provider:{}, advancedRunner:null})
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const base = `http://127.0.0.1:${server.address().port}`
  const call = (path, method='GET', body, person=admin, extra={}) => fetch(base+path, {method, headers:{...(person ? {Cookie:`datalab_session=${person.sessionToken}`} : {}), Origin:origin, 'Content-Type':'application/json', ...extra}, ...(body ? {body:JSON.stringify(body)} : {})})
  try {
    assert.equal((await call('/api/admin/resources', 'GET', null, null)).status, 401)
    assert.equal((await call('/api/admin/resources', 'GET', null, guest)).status, 403)
    assert.equal((await call('/api/admin/resources', 'POST', resource, guest)).status, 403)
    assert.equal((await call('/api/admin/resources', 'POST', resource, admin, {Origin:'https://other.test'})).status, 403)
    assert.equal((await call('/api/resources', 'POST', resource, null)).status, 405)
    for (const link of ['javascript:alert(1)', 'data:text/html,test', 'file:///tmp/data', '//example.org/file', 'https://user:secret@example.org/file']) {
      assert.equal((await call('/api/admin/resources', 'POST', {...resource, viewUrl:link})).status, 400)
    }
    assert.equal((await call('/api/admin/resources', 'POST', {...resource, downloadUrl:'', viewUrl:''})).status, 400)
    assert.equal((await call('/api/admin/resources', 'POST', {...resource, category:'toString'})).status, 400)
    assert.equal((await call('/api/resources?category=unknown')).status, 400)
    assert.equal((await call('/api/resources?page=0')).status, 400)
    const created = await call('/api/admin/resources', 'POST', resource)
    assert.equal(created.status, 201)
    const {id} = await created.json()
    let published = await (await call('/api/resources', 'GET', null, null)).json()
    assert.equal(published.resources[0].downloadUrl, resource.downloadUrl)
    assert.equal((await call(`/api/admin/resources/${id}`, 'PATCH', {...resource, visible:false, title:'Hidden dataset'})).status, 200)
    published = await (await call('/api/resources', 'GET', null, null)).json()
    assert.equal(published.total, 0)
    assert.equal((await (await call('/api/admin/resources')).json()).total, 1)
    assert.equal((await call(`/api/admin/resources/${id}`, 'PATCH', {...resource, viewUrl:'', category:'cheatsheet'})).status, 200)
    assert.equal((await (await call('/api/resources?category=cheatsheet&search=Orders')).json()).total, 1)
    assert.equal((await call(`/api/admin/resources/${id}`, 'DELETE', null, admin, {Origin:'https://other.test'})).status, 403)
    assert.equal((await call(`/api/admin/resources/${id}`, 'DELETE')).status, 200)
    assert.equal((await (await call('/api/resources')).json()).total, 0)
    assert.equal((await call(`/api/admin/resources/${id}`, 'DELETE')).status, 404)
    assert.equal((await call(`/api/admin/resources/${id}`, 'PATCH', resource)).status, 404)
    assert.equal(store.adminEvents().total, 4)
  } finally {await new Promise(resolve => server.close(resolve)); store.close()}
})
