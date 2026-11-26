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
test('empty 4-5 star ratings are aggregated without queue entries or admin notifications; low ratings remain visible',async()=>{
 const f=await fixture();try{
  const course=f.input.course,lesson=f.input.lesson,time=Date.now()
  for(const [i,stars] of [5,5,4,2].entries()){
   const {user}=f.store.signIn({sub:'summary-user-'+i,email:`summary-${i}@test.example`,email_verified:true},86400000)
   f.store.db.prepare('INSERT INTO lesson_feedback(id,user_id,course,lesson,stars,comment,tags,created_at,updated_at) VALUES(?,?,?,?,?,\'\',\'[]\',?,?)').run('aggregate-'+i,user.id,course,lesson,stars,time+i,time+i)
  }
  let feed=(await f.call(2,'/api/admin/lesson-feedback')).data
  assert.equal(feed.total,1);assert.equal(feed.items[0].stars,2)
  assert.equal(feed.summary.total,4);assert.equal(feed.summary.average,4);assert.equal(feed.summary.ratingsOnly,4);assert.equal(feed.summary.ratingsOnlyAverage,4);assert.equal(feed.summary.pending,1)
  assert.deepEqual(feed.summary.distribution,[{stars:5,count:2},{stars:4,count:1},{stars:2,count:1}])
  feed=(await f.call(2,'/api/admin/lesson-feedback?view=summary&status=resolved&low=true')).data
  assert.equal(feed.items.length,0);assert.equal(feed.lessonTotal,1);assert.equal(feed.lessonSummaries[0].count,4);assert.equal(feed.lessonSummaries[0].average,4);assert.equal(feed.lessonSummaries[0].ratingsOnly,4)
  assert.equal(f.store.db.prepare("SELECT COUNT(*) AS n FROM notifications WHERE audience='admin'").get().n,0)
  // Ratings submitted through the real API follow the same notification policy.
  f.complete();await f.call(0,'/api/learning/lesson-feedback','POST',{...f.input,stars:5,comment:'   ',tags:[]})
  assert.equal(f.store.db.prepare("SELECT COUNT(*) AS n FROM notifications WHERE audience='admin'").get().n,0)
  feed=(await f.call(2,'/api/admin/lesson-feedback')).data;assert.equal(feed.total,1);assert.equal(feed.summary.total,5);assert.equal(feed.summary.average,4.2)
  const scoped=(await f.call(2,'/api/admin/lesson-feedback?course=theory%2Fsql')).data;assert.equal(scoped.summary.total,0);assert.equal(scoped.summary.average,null)
 }finally{await f.close()}
})

test('low ratings can record one optional step and admin measurement can start on a Vietnam calendar date',async()=>{
 const f=await fixture()
 try{
  f.complete()
  const submit=tags=>f.call(0,'/api/learning/lesson-feedback','POST',{...f.input,comment:'',tags})
  const step='Bước vướng: Ví dụ'
  assert.equal((await submit(['Bước vướng: Giải thích',step])).status,400)
  assert.equal((await submit(['Diễn đạt khó hiểu',step])).status,200)
  f.store.db.prepare('UPDATE lesson_feedback SET created_at=?').run(Date.parse('2026-11-19T00:00:00+07:00'))
  const api='/api/admin/lesson-feedback'
  const sameDay=await f.call(2,api+'?from=2026-11-19')
  assert.deepEqual(sameDay.data.items[0].tags,['Diễn đạt khó hiểu',step])
  assert.equal(sameDay.data.summary.pending,1)
  const lessonSummary=await f.call(2,api+'?from=2026-11-19&view=summary')
  assert.equal(lessonSummary.data.lessonSummaries[0].lowCount,1)
  assert.equal(lessonSummary.data.lessonSummaries[0].confusingCount,1)
  assert.equal((await f.call(2,api+'?from=2026-11-20&view=summary')).data.summary.total,0)
  assert.equal((await f.call(2,api+'?from=2026-02-30')).status,400)
 }finally{await f.close()}
})
