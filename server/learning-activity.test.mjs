import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
const catalog=JSON.parse(readFileSync(new URL('./ranking-catalog.json',import.meta.url)))
const sign=(s,id)=>s.signIn({sub:id,email:`${id}@test.local`,name:'Minh Anh',email_verified:true},86400000).user

test('enrollment activity is real, deduplicated, recent, public and hides disabled users',()=>{
 const s=createStore(':memory:')
 try{
  const user=sign(s,'activity')
  assert.equal(s.learningActivity.list().events.length,0)
  s.enroll(user.id,'theory/sql');s.enroll(user.id,'theory/sql')
  const feed=s.learningActivity.list()
  assert.equal(feed.events.length,1);assert.equal(feed.events[0].kind,'enrolled');assert.equal(feed.events[0].name,'Minh Anh')
  assert.ok(!JSON.stringify(feed).includes('@test.local'));assert.ok(!JSON.stringify(feed).includes(user.id))
  assert.equal(s.learningActivity.list(feed.cursor).events.length,0)
  assert.equal(s.learningActivity.list(null,Date.now()+11*60000).events.length,0)
  s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(user.id)
  assert.equal(s.learningActivity.list().events.length,0)
 }finally{s.close()}
})
test('completion activity requires every valid lesson and is emitted only on new completion',()=>{
 const s=createStore(':memory:')
 try{
  const user=sign(s,'finisher'),other=sign(s,'historic'),course='theory/sql',lessons=catalog[course]
  assert.ok(lessons.length>1)
  s.saveProgress(user.id,{course,lesson:lessons[0],completed:true})
  assert.equal(s.learningActivity.list().events.length,0)
  const insert=s.db.prepare('INSERT OR IGNORE INTO learning_progress(user_id,course,lesson,completed,updated_at) VALUES(?,?,?,?,?)')
  for(const lesson of lessons.slice(0,-1))insert.run(user.id,course,lesson,1,Date.now())
  s.saveProgress(user.id,{course,lesson:lessons.at(-1),completed:true})
  s.saveProgress(user.id,{course,lesson:lessons.at(-1),completed:true})
  let feed=s.learningActivity.list();assert.equal(feed.events.length,1);assert.equal(feed.events[0].kind,'completed')
  for(const lesson of lessons)insert.run(other.id,course,lesson,1,Date.now())
  s.saveProgress(other.id,{course,lesson:lessons[0],completed:true})
  s.saveProgress(other.id,{course,lesson:'unknown-lesson',completed:true})
  feed=s.learningActivity.list();assert.equal(feed.events.length,1)
 }finally{s.close()}
})
test('activity API supports guests and rejects invalid cursor and writes',async()=>{
 const s=createStore(':memory:'),server=createAuthServer({store:s,origin:'http://localhost',provider:{}})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=`http://127.0.0.1:${server.address().port}`
 try{
  const user=sign(s,'api-activity');s.enroll(user.id,'theory/sql')
  const response=await fetch(base+'/api/learning/activity');assert.equal(response.status,200);assert.equal((await response.json()).events.length,1)
  assert.equal((await fetch(base+'/api/learning/activity?after=-1')).status,400)
  assert.equal((await fetch(base+'/api/learning/activity',{method:'POST'})).status,405)
 }finally{await new Promise(resolve=>server.close(resolve));s.close()}
})
