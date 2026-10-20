import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createStore } from './store.mjs'
import { createAuthServer } from './auth.mjs'

test('attendance counts once per Vietnam day, resets after gaps and preserves longest and total', () => {
  const store=createStore(':memory:')
  try {
    const {user}=store.signIn({sub:'streak',email:'streak@test.local',email_verified:true},60000)
    const at=date=>store.attendance(user.id,Date.parse(date))
    assert.deepEqual(at('2026-10-10T16:59:00Z'),{today:'2026-10-10',current:1,longest:1,total:1,days:['2026-10-10']})
    assert.equal(at('2026-10-10T16:59:59Z').total,1)
    assert.equal(at('2026-10-10T17:00:00Z').current,2)
    assert.equal(at('2026-10-11T17:00:00Z').current,3)
    const reset=at('2026-10-14T03:00:00Z')
    assert.equal(reset.current,1)
    assert.equal(reset.longest,3)
    assert.equal(reset.total,4)
    const second=store.signIn({sub:'other',email:'other@test.local',email_verified:true},60000)
    assert.equal(store.attendance(second.user.id).total,1)
  } finally {store.close()}
})

test('session checks record attendance for authenticated users only',async()=>{
  const store=createStore(':memory:')
  const {sessionToken}=store.signIn({sub:'one',email:'one@test.local',email_verified:true},60000)
  const server=createAuthServer({store,origin:'http://localhost:5173',provider:{}})
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const url=`http://127.0.0.1:${server.address().port}/api/auth/session`
  try {
    assert.equal((await (await fetch(url)).json()).user,null)
    for(let i=0;i<2;i++) {
      const session=await (await fetch(url,{headers:{Cookie:`datalab_session=${sessionToken}`}})).json()
      assert.equal(session.user.attendance.current,1)
      assert.equal(session.user.attendance.total,1)
    }
  } finally {await new Promise(resolve=>server.close(resolve));store.close()}
})
