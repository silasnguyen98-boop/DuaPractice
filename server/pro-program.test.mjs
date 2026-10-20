import {test} from 'node:test'
import assert from 'node:assert/strict'
import {proParticipantMilestone} from './pro-program.mjs'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
test('participant milestones round down through 10, 20, 50 and subsequent magnitudes',()=>{
 for(const [count,expected] of [[0,0],[9,0],[10,10],[19,10],[20,20],[49,20],[50,50],[99,50],[100,100],[199,100],[200,200],[499,200],[500,500],[999,500],[1000,1000],[2999,2000],[9999,5000]])assert.equal(proParticipantMilestone(count),expected)
})
test('public program stats count current Pro accounts only, reflect role changes and expose no account data',async()=>{
 const store=createStore(':memory:')
 const server=createAuthServer({store,origin:'http://localhost:4173',provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 try {
  const users=[]
  for(let i=0;i<21;i++){const {user}=store.signIn({sub:`participant-${i}`,email:`participant-${i}@example.test`,email_verified:true},60000);users.push(user);if(i<20)store.setRole(user.email,'student')}
  store.setRole(users[20].email,'admin')
  const response=await fetch(`http://127.0.0.1:${server.address().port}/api/pro-program/stats`)
  assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store')
  assert.deepEqual(await response.json(),{participantMilestone:20})
  store.setRole(users[0].email,'guest')
  assert.deepEqual(store.proProgramStats(),{participantMilestone:10})
  store.setRole(users[0].email,'student')
  assert.deepEqual(store.proProgramStats(),{participantMilestone:20})
 }finally{await new Promise(resolve=>server.close(resolve));store.close()}
})
