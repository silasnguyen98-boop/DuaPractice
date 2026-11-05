import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
import {createLessonFeedback} from './lesson-feedback.mjs'
const origin='https://feedback.example.test'
async function fixture(){
 const store=createStore(':memory:')
 const accounts=['learner','other','admin'].map(name=>store.signIn({sub:'feedback-'+name,email:name+'@feedback.test',email_verified:true,name},86400000))
 store.setRole(accounts[0].user.email,'student');store.setRole(accounts[2].user.email,'admin')
 const server=createAuthServer({origin,store,provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}`
 const call=async(index,path,method='GET',body,requestOrigin=origin)=>{
  const response=await fetch(base+path,{method,headers:{...(index!==null?{Cookie:'__Host-datalab_session='+accounts[index].sessionToken}:{}),Origin:requestOrigin,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined})
  return {status:response.status,data:await response.json()}
 }
 const input={course:'theory/data-driven',lesson:'data-driven-01',stars:2,comment:'Ví dụ cần rõ hơn',tags:['Thiếu ví dụ']}
 const complete=()=>store.db.prepare('INSERT INTO learning_progress(user_id,course,lesson,completed,updated_at) VALUES(?,?,?,1,?)').run(accounts[0].user.id,input.course,input.lesson,Date.now())
 return {store,accounts,call,input,complete,async close(){await new Promise(resolve=>server.close(resolve));store.close()}}
}
test('feedback requires a real self-study lesson, completed progress, authentication and same-origin writes',async()=>{
 const f=await fixture();try{
  assert.equal((await f.call(null,'/api/learning/lesson-feedback','POST',f.input)).status,401)
  assert.equal((await f.call(0,'/api/admin/lesson-feedback')).status,403)
  assert.equal((await f.call(0,'/api/learning/lesson-feedback','POST',f.input,'https://evil.test')).status,403)
  assert.equal((await f.call(0,'/api/learning/lesson-feedback','POST',f.input)).status,409)
  f.complete()
  for(const change of [{stars:0},{stars:6},{stars:1.5},{comment:'a'.repeat(2001)},{tags:['unknown']},{tags:null}])assert.equal((await f.call(0,'/api/learning/lesson-feedback','POST',{...f.input,...change})).status,400)
  assert.equal((await f.call(0,'/api/learning/lesson-feedback','POST',{...f.input,course:'practice/sql'})).status,404)
  assert.equal((await f.call(0,'/api/learning/lesson-feedback','POST',f.input)).status,200)
  assert.equal((await f.call(1,'/api/learning/lesson-feedback?course=theory%2Fdata-driven&lesson=data-driven-01')).data.feedback,null)
 }finally{await f.close()}
})
test('ratings update one record, admin filtering and review work, only actionable feedback notifies once',async()=>{
 const f=await fixture();try{
  f.complete()
  const put=body=>f.call(0,'/api/learning/lesson-feedback','POST',{...f.input,...body})
  assert.equal((await put({stars:5,comment:'',tags:[]})).status,200)
  assert.equal(f.store.db.prepare("SELECT COUNT(*) AS n FROM notifications WHERE title='Phản hồi bài học cần xem'").get().n,0)
  await put({})
  let listing=await f.call(2,'/api/admin/lesson-feedback?status=new&low=true&course=theory%2Fdata-driven')
  assert.equal(listing.data.total,1);assert.equal(listing.data.average,2);assert.ok(listing.data.items[0].lessonTitle)
  const id=listing.data.items[0].id
  assert.equal((await f.call(2,'/api/admin/lesson-feedback','PATCH',{id,status:'resolved'})).status,200)
  assert.equal((await f.call(2,'/api/admin/lesson-feedback?status=new')).data.total,0)
  await put({comment:'Có thêm ví dụ giúp mình nhé'})
  assert.equal((await f.call(2,'/api/admin/lesson-feedback?status=new')).data.total,1)
  await put({comment:'Có thêm ví dụ giúp mình nhé'})
  assert.equal(f.store.db.prepare('SELECT COUNT(*) AS n FROM lesson_feedback').get().n,1)
  assert.equal(f.store.db.prepare("SELECT COUNT(*) AS n FROM notifications WHERE title='Phản hồi bài học cần xem' AND audience='admin'").get().n,1)
  assert.equal(f.store.db.prepare('SELECT COUNT(*) AS n FROM inbox_messages').get().n,0)
  createLessonFeedback(f.store.db)
  assert.equal((await f.call(2,'/api/admin/lesson-feedback')).data.total,1)
  const value=(await f.call(0,'/api/learning/lesson-feedback?course=theory%2Fdata-driven&lesson=data-driven-01')).data.feedback
  assert.equal(value.comment,'Có thêm ví dụ giúp mình nhé')
 }finally{await f.close()}
})
test('technical issue alone notifies admins while low-star tag-only feedback stays in the dashboard',async()=>{
 const f=await fixture();try{
  f.complete()
  await f.call(0,'/api/learning/lesson-feedback','POST',{...f.input,comment:'',tags:['Diễn đạt khó hiểu']})
  assert.equal(f.store.db.prepare("SELECT COUNT(*) AS n FROM notifications WHERE audience='admin'").get().n,0)
  await f.call(0,'/api/learning/lesson-feedback','POST',{...f.input,comment:'',tags:['Lỗi kỹ thuật']})
  assert.equal(f.store.db.prepare("SELECT COUNT(*) AS n FROM notifications WHERE audience='admin'").get().n,1)
 }finally{await f.close()}
})
