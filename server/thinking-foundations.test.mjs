import{test}from'node:test'
import assert from'node:assert/strict'
import{readFileSync}from'node:fs'
import{createStore}from'./store.mjs'
import{createAuthServer}from'./auth.mjs'
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const courses=read('../src/thinkingFoundationCourses.json')
test('three foundation courses publish complete, distinct lesson content in Học tư duy',()=>{
 const rank=read('./ranking-catalog.json'),policy=read('./course-catalog.json'),cards=read('./theory-catalog.json'),content=read('./lesson-content-catalog.json')
 assert.equal(new Set(courses.flatMap(c=>c.lessons.map(l=>l.id))).size,36)
 for(const course of courses){
  assert.equal(course.lessons.length,12)
  assert.equal(new Set(course.lessons.map(l=>l.category)).size,4)
  assert.deepEqual(rank[course.id],course.lessons.map(l=>l.id))
  assert.equal(policy.find(c=>c.id===course.id).mode,'open')
  const card=cards.find(c=>c.course===course.id);assert.equal(card.group,'mindset');assert.equal(card.title,course.title)
  assert.deepEqual(content.find(c=>c.id===course.id).lessons,course.lessons)
  for(const lesson of course.lessons){
   assert.equal(lesson.goals.length,2)
   assert.ok(lesson.sections[0].text.length>250)
   assert.ok(lesson.detail.worked.text.length>300)
   assert.ok(lesson.detail.pitfall&&lesson.detail.conclusion&&lesson.story.question&&lesson.story.answer)
  }
 }
})
test('Free user enrolls in all three courses, reads editable content and saves progress without collisions',async()=>{
 const store=createStore(':memory:'),origin='http://localhost:5173'
 const signed=store.signIn({sub:'thinking-foundations',email:'foundation@test.example',name:'Reader',email_verified:true},60000)
 const server=createAuthServer({store,origin,provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const call=(path,method='GET',body)=>fetch(`http://127.0.0.1:${server.address().port}${path}`,{method,headers:{Cookie:`datalab_session=${signed.sessionToken}`,Origin:origin,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})
 try{
  for(const course of courses){
   assert.equal(store.hasCourseAccess(signed.user,course.id),false)
   const enrollment=await call('/api/learning/enrollments','PUT',{course:course.id})
   assert.equal(enrollment.status,200);assert.equal((await enrollment.json()).enrollment.status,'approved')
   assert.equal(store.coursePolicies().find(c=>c.id===course.id).pricing,'free')
   assert.equal((await call(`/api/learning/lesson-content?course=${encodeURIComponent(course.id)}`)).status,200)
   for(const lesson of course.lessons)assert.equal((await call('/api/learning/progress','PUT',{course:course.id,lesson:lesson.id,completed:true})).status,200)
  }
  const progress=await(await call('/api/learning/progress')).json()
  assert.equal(progress.progress.filter(p=>p.completed).length,36)
  for(const course of courses)assert.equal(progress.progress.filter(p=>p.course===course.id).length,12)
 }finally{await new Promise(resolve=>server.close(resolve));store.close()}
})
