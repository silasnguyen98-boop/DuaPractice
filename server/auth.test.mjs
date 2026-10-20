import {requiresProAccount} from './pro-only-courses.mjs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { generateKeyPairSync, createSign, createHash } from 'node:crypto'
import * as oidc from 'openid-client'
import { createStore, hash } from './store.mjs'
import { createAuthServer, safeReturnTo, protectedActions } from './auth.mjs'
import { createGoogleProvider } from './google.mjs'
const origin = 'https://learn.example.test'
const identity = { sub: 'google-user-1', email: 'learner@example.test', email_verified: true, name: 'Người học' }
const listen = server => new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(`http://127.0.0.1:${server.address().port}`)))
const close = server => new Promise(resolve => server.close(resolve))
function cookieHeader(response, name) { return response.headers.getSetCookie().find(value => value.startsWith(name + '='))?.split(';')[0] }
async function fixture(provider, configured = true, isHackerRankStudent = async () => false, log = { error() {} }) {
  const store = createStore(':memory:')
  const server = createAuthServer({ origin, store, provider, configured, isHackerRankStudent, log })
  const base = await listen(server)
  return { store, base, stop: async () => { await close(server); store.close() } }
}
async function begin(base, returnTo = '/practice/sql?lesson=one#editor') {
  const response = await fetch(base + '/api/auth/google?return_to=' + encodeURIComponent(returnTo), { redirect: 'manual' })
  const location = new URL(response.headers.get('location'))
  return { response, state: location.searchParams.get('state'), cookie: cookieHeader(response, '__Host-datalab_oauth') }
}
const fakeProvider = {
  async authorize({ state }) { return `https://accounts.google.com/authorize?state=${state}` },
  async callback() { return identity },
}
test('return URL cannot redirect outside the application', () => {
  for (const value of ['https://evil.test', '//evil.test', '/\\evil.test', '/api/auth/google', '/%0d%0aLocation:evil']) {
    const result = safeReturnTo(value, origin)
    assert.equal(new URL(result, origin).origin, origin)
    assert.ok(!result.startsWith('/api/'))
  }
  assert.equal(safeReturnTo('/theory/python?lesson=pandas#knowledge-example', origin), '/theory/python?lesson=pandas#knowledge-example')
})
test('anonymous and forged sessions cannot authorize any protected action', async () => {
  const f = await fixture(fakeProvider)
  try {
    assert.deepEqual(await (await fetch(f.base + '/api/auth/session')).json(), { user: null, configured: true })
    for (const action of protectedActions) {
      const response = await fetch(f.base + '/api/auth/access', { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', Cookie: '__Host-datalab_session=forged' }, body: JSON.stringify({ action }) })
      assert.equal(response.status, 401)
    }
    assert.equal((await fetch(f.base + '/api/auth/check')).status, 401)
  } finally { await f.stop() }
})
test('login persists a stable user, rotates sessions and returns to the original page', async () => {
  const f = await fixture(fakeProvider)
  try {
    const start = await begin(f.base)
    assert.equal(start.response.status, 303)
    assert.match(start.response.headers.get('set-cookie'), /HttpOnly; SameSite=Lax; Max-Age=600; Secure/)
    const callbackPath = '/api/auth/google/callback?code=ok&state=' + start.state
    const response = await fetch(f.base + callbackPath, { redirect: 'manual', headers: { Cookie: start.cookie } })
    assert.equal(response.headers.get('location'), '/practice/sql?lesson=one#editor')
    const cookie = cookieHeader(response, '__Host-datalab_session')
    assert.ok(cookie)
    const session = await (await fetch(f.base + '/api/auth/session', { headers: { Cookie: cookie } })).json()
    assert.equal(session.user.email, identity.email)
    assert.equal(session.user.role, 'guest')
    const stored = f.store.db.prepare('SELECT * FROM sessions').get()
    assert.equal(stored.token_hash, hash(cookie.split('=')[1]))
    assert.ok(!JSON.stringify(stored).includes(cookie.split('=')[1]))
    for (const action of protectedActions) {
      const response = await fetch(f.base + '/api/auth/access', { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', Cookie: cookie }, body: JSON.stringify({ action }) })
      assert.equal(response.status, ['practice', 'certificate-guide', 'hackerrank-guide'].includes(action) ? 403 : 200)
    }
    assert.equal((await fetch(f.base + '/api/auth/check', { headers: { Cookie: cookie } })).status, 204)
    assert.equal((await fetch(f.base + '/api/auth/check?action=practice', { headers: { Cookie: cookie } })).status, 403)
    assert.equal((await fetch(f.base + '/api/auth/check?action=basic-practice', { headers: { Cookie: cookie } })).status, 204)
    for (const course of ['practice/python', 'practice/sql', 'theory/sql-advanced', 'practice/python-thinking', 'practice/python-data-analyst', 'practice/sql-advanced']) {
      if(requiresProAccount(course)){assert.throws(()=>f.store.enroll(session.user.id,course),/PRO_REQUIRED/);continue}
      f.store.enroll(session.user.id, course)
      const response = await fetch(f.base + '/api/learning/progress', {
        method: 'PUT', headers: { Origin: origin, 'Content-Type': 'application/json', Cookie: cookie },
        body: JSON.stringify({ course, lesson: 'test-lesson', completed: true, code: 'print(1)' }),
      })
      assert.equal(response.status, ['practice/python', 'practice/sql', 'theory/sql-advanced'].includes(course) ? 200 : 403, course)
    }

    assert.equal(f.store.setRole(identity.email, 'student'), 1)
    for (const action of protectedActions) {
      const allowed = await fetch(f.base + '/api/auth/access', { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', Cookie: cookie }, body: JSON.stringify({ action }) })
      assert.equal(allowed.status, action === 'hackerrank-guide' ? 403 : 200)
    }
    assert.equal((await fetch(f.base + '/api/auth/check', { headers: { Cookie: cookie } })).status, 204)
    assert.equal(f.store.setRole(identity.email, 'admin'), 1)
    assert.equal(f.store.session(cookie.split('=')[1]).role, 'admin')
    assert.throws(() => f.store.setRole(identity.email, 'owner'), /INVALID_ROLE/)
    const replay = await fetch(f.base + callbackPath, { redirect: 'manual', headers: { Cookie: start.cookie } })
    assert.match(replay.headers.get('location'), /auth_error=expired/)
    const second = await begin(f.base)
    const again = await fetch(f.base + '/api/auth/google/callback?code=ok&state=' + second.state, { redirect: 'manual', headers: { Cookie: second.cookie + '; ' + cookie } })
    const newCookie = cookieHeader(again, '__Host-datalab_session')
    assert.notEqual(newCookie, cookie)
    assert.equal(f.store.db.prepare('SELECT COUNT(*) AS n FROM users').get().n, 1)
    assert.equal(f.store.session(cookie.split('=')[1]), null)
    const blockedLogout = await fetch(f.base + '/api/auth/logout', { method: 'POST', headers: { Origin: 'https://evil.test', Cookie: newCookie } })
    assert.equal(blockedLogout.status, 403)
    const logout = await fetch(f.base + '/api/auth/logout', { method: 'POST', headers: { Origin: origin, Cookie: newCookie } })
    assert.equal(logout.status, 200)
    assert.equal(f.store.session(newCookie.split('=')[1]), null)
  } finally { await f.stop() }
})
test('missing state binding, expired attempts, cancellation and unverified email fail closed', async () => {
  const f = await fixture({ ...fakeProvider, async callback() { return { ...identity, email_verified: false } } })
  try {
    const start = await begin(f.base)
    const path = '/api/auth/google/callback?code=ok&state=' + start.state
    const missing = await fetch(f.base + path, { redirect: 'manual' })
    assert.match(missing.headers.get('location'), /auth_error=expired/)
    const unverified = await fetch(f.base + path, { redirect: 'manual', headers: { Cookie: start.cookie } })
    assert.match(unverified.headers.get('location'), /auth_error=failed/)
    assert.equal(cookieHeader(unverified, '__Host-datalab_session'), undefined)
    const cancelled = await begin(f.base)
    const declined = await fetch(f.base + '/api/auth/google/callback?error=access_denied&state=' + cancelled.state, { redirect: 'manual', headers: { Cookie: cancelled.cookie } })
    assert.match(declined.headers.get('location'), /auth_error=cancelled/)
    const expired = await begin(f.base)
    f.store.db.prepare('UPDATE oauth_attempts SET expires_at=0 WHERE state=?').run(expired.state)
    const old = await fetch(f.base + '/api/auth/google/callback?code=ok&state=' + expired.state, { redirect: 'manual', headers: { Cookie: expired.cookie } })
    assert.match(old.headers.get('location'), /auth_error=expired/)
    assert.equal(f.store.db.prepare('SELECT COUNT(*) AS n FROM users').get().n, 0)
  } finally { await f.stop() }
})
test('database survives restart; expired sessions fail and cleanup removes expired rows', () => {
  const directory = mkdtempSync(join(tmpdir(), 'dua-auth-'))
  try {
    const path = join(directory, 'auth.sqlite')
    let store = createStore(path)
    const { user, sessionToken } = store.signIn(identity, 1000, null, 100)
    store.close()
    store = createStore(path)
    assert.equal(store.session(sessionToken, 500).id, user.id)
    assert.equal(store.session(sessionToken, 1100), null)
    store.cleanup(1100)
    assert.equal(store.db.prepare('SELECT COUNT(*) AS n FROM sessions').get().n, 0)
    store.close()
  } finally { rmSync(directory, { recursive: true, force: true }) }
})
test('existing users migrate to guest without losing their account', () => {
  const directory = mkdtempSync(join(tmpdir(), 'dua-auth-migration-'))
  try {
    const path = join(directory, 'auth.sqlite')
    const legacyDb = new DatabaseSync(path)
    legacyDb.exec(`CREATE TABLE users (
      id TEXT PRIMARY KEY, google_sub TEXT NOT NULL UNIQUE, email TEXT NOT NULL,
      name TEXT NOT NULL, image TEXT, created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL, last_login_at INTEGER NOT NULL
    )`)
    legacyDb.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run('legacy-id', 'legacy-sub', 'legacy@example.test', 'Legacy', null, 1, 1, 1)
    legacyDb.close()
    const store = createStore(path)
    assert.equal(store.db.prepare('SELECT role FROM users WHERE id = ?').get('legacy-id').role, 'guest')
    assert.equal(store.setRole('LEGACY@example.test', 'student'), 1)
    assert.equal(store.db.prepare('SELECT role FROM users WHERE id = ?').get('legacy-id').role, 'student')
    store.close()
  } finally { rmSync(directory, { recursive: true, force: true }) }
})
test('not configured and database write failures never create a session', async () => {
  const f = await fixture(fakeProvider, false)
  try {
    const response = await fetch(f.base + '/api/auth/google', { redirect: 'manual' })
    assert.match(response.headers.get('location'), /auth_error=unavailable/)
    assert.equal(f.store.db.prepare('SELECT COUNT(*) AS n FROM sessions').get().n, 0)
  } finally { await f.stop() }
  const broken = await fixture(fakeProvider)
  try {
    const start = await begin(broken.base)
    broken.store.signIn = () => { throw new Error('SIMULATED_DISK_FAILURE') }
    const response = await fetch(broken.base + '/api/auth/google/callback?code=ok&state=' + start.state, { redirect: 'manual', headers: { Cookie: start.cookie } })
    assert.match(response.headers.get('location'), /auth_error=failed/)
    assert.equal(cookieHeader(response, '__Host-datalab_session'), undefined)
  } finally { await broken.stop() }
})
test('login diagnostics identify provider errors without logging credentials', async () => {
  const messages = []
  const provider = { ...fakeProvider, async callback() {
    throw Object.assign(new Error('secret-code-and-token'), { code: 'OAUTH_RESPONSE_BODY_ERROR', error: 'invalid_client' })
  } }
  const f = await fixture(provider, true, async () => false, { error: value => messages.push(value) })
  try {
    const start = await begin(f.base)
    const response = await fetch(f.base + '/api/auth/google/callback?code=secret-code&state=' + start.state, { redirect: 'manual', headers: { Cookie: start.cookie } })
    assert.match(response.headers.get('location'), /auth_error=failed/)
    assert.deepEqual(messages, ['Google login failed: stage=provider code=OAUTH_RESPONSE_BODY_ERROR provider=invalid_client'])
    assert.equal(cookieHeader(response, '__Host-datalab_session'), undefined)
  } finally { await f.stop() }
})
test('OIDC verifies PKCE, nonce, audience, expiry and JWT signature against the provider JWKS', async () => {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
  const { privateKey: wrongKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
  const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'test-key', use: 'sig', alg: 'RS256' }
  let issuer
  const attempts = new Map()
  const mock = createServer(async (request, response) => {
    response.setHeader('Content-Type', 'application/json')
    if (request.url === '/jwks') return response.end(JSON.stringify({ keys: [jwk] }))
    if (request.url !== '/token') { response.statusCode = 404; return response.end('{}') }
    let body = ''
    for await (const chunk of request) body += chunk
    const form = new URLSearchParams(body)
    const code = form.get('code')
    const attempt = attempts.get(code)
    if (!attempt || createHash('sha256').update(form.get('code_verifier') || '').digest('base64url') !== attempt.challenge) { response.statusCode = 400; return response.end(JSON.stringify({ error: 'invalid_grant' })) }
    const now = Math.floor(Date.now() / 1000)
    const claims = { ...identity, iss: issuer, aud: code === 'audience' ? 'other-client' : 'test-client', iat: now, exp: code === 'expired' ? now - 3600 : now + 3600, nonce: code === 'nonce' ? 'wrong-nonce' : attempt.nonce }
    const header = Buffer.from(JSON.stringify({ alg: 'RS256', kid: 'test-key' })).toString('base64url')
    const payload = Buffer.from(JSON.stringify(claims)).toString('base64url')
    const input = header + '.' + payload
    const signature = createSign('RSA-SHA256').update(input).sign(code === 'signature' ? wrongKey : privateKey, 'base64url')
    response.end(JSON.stringify({ access_token: 'not-persisted', token_type: 'Bearer', expires_in: 3600, id_token: input + '.' + signature }))
  })
  issuer = await listen(mock)
  try {
    const configuration = new oidc.Configuration({ issuer, authorization_endpoint: issuer + '/authorize', token_endpoint: issuer + '/token', jwks_uri: issuer + '/jwks', id_token_signing_alg_values_supported: ['RS256'] }, 'test-client', 'test-secret')
    oidc.allowInsecureRequests(configuration) // Local mock only; production discovery requires HTTPS.
    oidc.enableNonRepudiationChecks(configuration)
    const provider = createGoogleProvider({ configuration })
    for (const code of ['valid', 'nonce', 'audience', 'expired', 'signature', 'pkce', 'state']) {
      const attempt = { state: 'state-' + code, nonce: 'nonce-' + code, verifier: oidc.randomPKCECodeVerifier() }
      const authorize = new URL(await provider.authorize({ ...attempt, redirectUri: origin + '/api/auth/google/callback' }))
      assert.equal(authorize.searchParams.get('code_challenge_method'), 'S256')
      assert.equal(authorize.searchParams.get('scope'), 'openid email profile')
      attempts.set(code, { challenge: authorize.searchParams.get('code_challenge'), nonce: attempt.nonce })
      const callback = new URL(origin + '/api/auth/google/callback?code=' + code + '&state=' + (code === 'state' ? 'wrong-state' : attempt.state))
      const actualAttempt = code === 'pkce' ? { ...attempt, verifier: oidc.randomPKCECodeVerifier() } : attempt
      if (code === 'valid') assert.equal((await provider.callback(callback, actualAttempt)).sub, identity.sub)
      else await assert.rejects(provider.callback(callback, actualAttempt), undefined, code)
    }
  } finally { await close(mock) }
})

test('admin endpoints require the current admin role and shared login session', async () => {
  const f = await fixture(fakeProvider)
  try {
    const paths = ['/api/auth/check?action=admin', '/api/admin/overview']
    for (const path of paths) {
      assert.equal((await fetch(f.base + path)).status, 401)
      assert.equal((await fetch(f.base + path, { headers: { Cookie: '__Host-datalab_session=forged' } })).status, 401)
    }
    const start = await begin(f.base, '/admin')
    const callback = await fetch(f.base + '/api/auth/google/callback?code=ok&state=' + start.state, { redirect: 'manual', headers: { Cookie: start.cookie } })
    assert.equal(callback.headers.get('location'), '/admin')
    const cookie = cookieHeader(callback, '__Host-datalab_session')
    for (const role of ['guest', 'student', 'admin']) {
      f.store.setRole(identity.email, role)
      for (const path of paths) assert.equal((await fetch(f.base + path, { headers: { Cookie: cookie } })).status, role === 'admin' ? path.includes('overview') ? 200 : 204 : 403)
    }
    const overview=await (await fetch(f.base + '/api/admin/overview', { headers: { Cookie: cookie } })).json()
    assert.deepEqual(overview.counts,{admin:1})
    assert.equal(overview.summary.pending,0)
    f.store.setRole(identity.email, 'student')
    assert.equal((await fetch(f.base + '/api/admin/overview', { headers: { Cookie: cookie } })).status, 403)
    f.store.logout(cookie.split('=')[1])
    assert.equal((await fetch(f.base + '/api/admin/overview', { headers: { Cookie: cookie } })).status, 401)
  } finally { await f.stop() }
})

test('only admins can list users and change roles with same-origin requests', async () => {
  const f = await fixture(fakeProvider)
  try {
    const actor = f.store.signIn(identity, 60000)
    const target = f.store.signIn({ ...identity, sub: 'second', email: 'second@example.test', name: 'Second' }, 60000)
    const headers = { Cookie: '__Host-datalab_session=' + actor.sessionToken, Origin: origin, 'Content-Type': 'application/json' }
    const path = '/api/admin/users/' + target.user.id + '/role'
    const change = (role, customHeaders = headers, customPath = path) => fetch(f.base + customPath, { method: 'PATCH', headers: customHeaders, body: JSON.stringify({ role }) })
    assert.equal((await fetch(f.base + '/api/admin/users')).status, 401)
    assert.equal((await change('admin', { Origin: origin })).status, 401)
    for (const role of ['guest', 'student']) {
      f.store.setRole(identity.email, role)
      assert.equal((await fetch(f.base + '/api/admin/users', { headers })).status, 403)
      assert.equal((await change('admin')).status, 403)
    }
    f.store.setRole(identity.email, 'admin')
    assert.equal((await change('admin', { ...headers, Origin: 'https://evil.test' })).status, 403)
    assert.equal((await change('owner')).status, 400)
    assert.equal((await change('admin', headers, '/api/admin/users/missing/role')).status, 404)
    const listing = await (await fetch(f.base + '/api/admin/users?search=SECOND', { headers })).json()
    assert.equal(listing.total, 1)
    assert.equal(listing.users[0].email, 'second@example.test')
    assert.equal(listing.users[0].google_sub, undefined)
    assert.equal((await (await fetch(f.base + '/api/admin/users?search=%25', { headers })).json()).total, 0)
    assert.equal((await fetch(f.base + '/api/admin/users?page=-1', { headers })).status, 400)
    for (const role of ['student', 'admin', 'guest']) {
      assert.equal((await change(role)).status, 200)
      assert.equal(f.store.session(target.sessionToken).role, role)
    }
    assert.equal((await change('student', headers, '/api/admin/users/' + actor.user.id + '/role')).status, 409)
    assert.equal(f.store.session(actor.sessionToken).role, 'admin')
    await change('admin')
    assert.equal((await change('student', headers, '/api/admin/users/' + actor.user.id + '/role')).status, 200)
    assert.equal((await change('guest')).status, 403)
  } finally { await f.stop() }
})
test('user listings paginate without skipping accounts', () => {
  const store = createStore(':memory:')
  try {
    for (let index = 0; index < 51; index++) store.signIn({ ...identity, sub: 'user-' + index, email: 'user' + index + '@example.test' }, 60000)
    const first = store.listUsers('', 1)
    const second = store.listUsers('', 2)
    assert.equal(first.total, 51)
    assert.equal(first.users.length, 50)
    assert.equal(second.users.length, 1)
    assert.equal(new Set([...first.users, ...second.users].map(user => user.id)).size, 51)
  } finally { store.close() }
})

test('HackerRank access requires an approved enrollment regardless of role', async () => {
  const f = await fixture(fakeProvider)
  try {
    const signed = f.store.signIn(identity, 60000)
    const headers = { Cookie: '__Host-datalab_session=' + signed.sessionToken, Origin: origin, 'Content-Type': 'application/json' }
    const course = 'certification/hackerrank-sql'
    f.store.setRole(identity.email,'student')
    f.store.enroll(signed.user.id,course)
    const check = () => fetch(f.base + '/api/auth/check?action=hackerrank-guide', { headers })
    for (const role of ['guest', 'student', 'admin']) {
      f.store.setRole(identity.email, role)
      f.store.reviewEnrollment(course,signed.user.id,'pending',signed.user.id)
      assert.equal((await check()).status,403)
      assert.equal((await (await fetch(f.base+'/api/auth/session',{headers})).json()).user.hackerRankAccess,false)
      if(role==='guest'){assert.equal(f.store.reviewEnrollment(course,signed.user.id,'approved',signed.user.id),false);continue}
      f.store.reviewEnrollment(course,signed.user.id,'approved',signed.user.id)
      assert.equal((await check()).status,204)
      const allowed=await fetch(f.base+'/api/auth/access',{method:'POST',headers,body:JSON.stringify({action:'hackerrank-guide',course})})
      assert.equal(allowed.status,200)
    }
    f.store.logout(signed.sessionToken)
    assert.equal((await check()).status,401)
  } finally {await f.stop()}
})
