import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
const catalog=JSON.parse(readFileSync(new URL('./ranking-catalog.json',import.meta.url),'utf8'))
test('practice board is per class, top ten only, with current position outside top ten',async()=>{
 const store=createStore(':memory:'),course='practice/python',users=[]
 for(let i=0;i<12;i++){
  const account=store.signIn({sub:`rank-${i}`,email:`rank-${i}@test.local`,name:`Learner ${i}`,email_verified:true},60000);users.push(account)
  for(const lesson of catalog[course].slice(0,12-i)) store.saveProgress(account.user.id,{course,lesson,completed:true})
 }
 const current=users[11]
 store.saveProgress(current.user.id,{course:'practice/sql',lesson:catalog['practice/sql'][0],completed:true})
 const board=store.practiceLeaderboard(current.user.id,course)
 assert.equal(board.total,12);assert.equal(board.entries.length,10)
 assert.equal(board.entries[0].completed,12);assert.equal(board.entries[0].points,240)
 assert.equal(board.currentUser.rank,12);assert.equal(board.currentUser.points,20)
 store.saveProgress(current.user.id,{course,lesson:catalog[course][0],completed:true})
 assert.equal(store.practiceLeaderboard(current.user.id,course).currentUser.points,20)
 const newUser=store.signIn({sub:'new',email:'new@test.local',email_verified:true},60000)
 assert.equal(store.practiceLeaderboard(newUser.user.id,course).currentUser,null)
 const origin='http://localhost:5173',server=createAuthServer({store,origin,provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}/api/learning/practice-leaderboard`
 try {
  assert.equal((await fetch(base+'?course='+course)).status,401)
  const headers={Cookie:`datalab_session=${current.sessionToken}`}
  assert.equal((await fetch(base+'?course=theory/sql',{headers})).status,400)
  const response=await fetch(base+'?course='+course,{headers});assert.equal(response.status,200)
  const data=await response.json();assert.equal(data.entries.length,10);assert.equal(data.currentUser.rank,12)
  assert.equal(JSON.stringify(data).includes('@test.local'),false)
 } finally {await new Promise(resolve=>server.close(resolve));store.close()}
})
