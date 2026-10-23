import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore,publicMemberId} from './store.mjs'
import {createAuthServer} from './auth.mjs'
test('member profiles expose only display data and visiting never changes garden or rewards',()=>{
 const s=createStore(':memory:')
 try{
 const owner=s.signIn({sub:'owner',email:'owner@example.test',name:'Chủ vườn',email_verified:true},86400000).user
 s.garden(owner.id)
 const before=s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(owner.id).state
 const rewards=s.db.prepare('SELECT COUNT(*) AS n FROM garden_rewards').get().n
 const profile=s.memberProfile(publicMemberId(owner.id))
 assert.deepEqual(Object.keys(profile.member).sort(),['completed','earned','id','image','level','name','xp'])
 assert.equal(profile.member.name,'Chủ vườn')
 assert.ok(profile.garden.plots.length>=3)
 assert.deepEqual(profile.garden.history,[])
 assert.deepEqual(profile.garden.seeds,{})
 assert.equal(s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(owner.id).state,before)
 assert.equal(s.db.prepare('SELECT COUNT(*) AS n FROM garden_rewards').get().n,rewards)
 assert.equal(s.wealthLeaderboard(owner.id).entries[0].memberId,publicMemberId(owner.id))
 assert.equal(s.leaderboard(owner.id).entries[0].memberId,publicMemberId(owner.id))
 assert.equal(s.memberProfile('unknown'),null)
 s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(owner.id)
 assert.equal(s.memberProfile(publicMemberId(owner.id)),null)
 }finally{s.close()}
})
test('member API requires sign-in and rejects writes and missing members',async()=>{
 const s=createStore(':memory:')
 const login=s.signIn({sub:'viewer',email:'viewer@example.test',name:'Viewer',email_verified:true},86400000)
 const server=createAuthServer({origin:'http://localhost',store:s,provider:{},log:{error:console.error}})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url=`http://127.0.0.1:${server.address().port}/api/members/`
 const headers={cookie:`datalab_session=${login.sessionToken}`}
 try{
 assert.equal((await fetch(url+publicMemberId(login.user.id))).status,401)
 assert.equal((await fetch(url+publicMemberId(login.user.id),{headers})).status,200)
 assert.equal((await fetch(url+'missing',{headers})).status,404)
 assert.equal((await fetch(url+publicMemberId(login.user.id),{headers,method:'POST'})).status,405)
 }finally{await new Promise(resolve=>server.close(resolve));s.close()}
})
