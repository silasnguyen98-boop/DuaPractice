import {isUpcomingDomainCourse} from './admin-only-courses.mjs'
import {popularWelcomeCourses} from './welcome-mail.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
for (const {course,title,group,exerciseCount,lessonCount=13} of [
 {course:'theory/product-analytics',title:'Digital Product Analytics - Phân tích dữ liệu sản phẩm số cho Data Analyst',group:'domain',exerciseCount:7,lessonCount:16},
 {course:'theory/operations-analytics',title:'Operations Data Analytics - Phân tích dữ liệu vận hành doanh nghiệp cho Data Analyst',group:'domain',exerciseCount:7,lessonCount:15},
 {course:'theory/ecommerce-analytics',title:'E-commerce Data Analytics - Phân tích dữ liệu thương mại điện tử cho Data Analyst',group:'domain',exerciseCount:7,lessonCount:14},
 {course:'theory/banking-analytics',title:'Banking Data Analytics - Phân tích dữ liệu ngân hàng cho Data Analyst',group:'domain',exerciseCount:7,lessonCount:14},
 {course:'theory/financial-analytics',title:'Financial Data Analytics - Phân tích dữ liệu tài chính cho Data Analyst',group:'domain',exerciseCount:7},
 {course:'theory/domain-knowledge',title:'Marketing Analytics - Phân tích dữ liệu Marketing cho Data Analyst',group:'domain',exerciseCount:8},
 {course:'theory/data-driven-marketing',title:'Nền tảng phân tích dữ liệu cho dân Marketing',group:'data-literacy',exerciseCount:4},
]) {
 const endpoint=`/api/admin/${course.slice('theory/'.length)}`
 test(`${title} keeps content and enrollment restricted while upcoming domain cards are public`,async()=>{
 const store=createStore(':memory:')
 const people=Object.fromEntries(['guest','student','admin'].map(role=>{
  const person=store.signIn({sub:`domain-${role}`,email:`domain-${role}@test.local`,email_verified:true},60000)
  store.setRole(person.user.email,role)
  return [role,person]
 }))
 const origin='http://localhost:5173'
 const server=createAuthServer({store,origin,provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}`
 const headers=person=>person?{Cookie:`datalab_session=${person.sessionToken}`} : {}
 const get=(path,person)=>fetch(base+path,{headers:headers(person)})
 const put=(path,body,person)=>fetch(base+path,{method:'PUT',headers:{...headers(person),Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(body)})
 try {
  for(const person of [null,people.guest,people.student,people.admin]){
   const admin=person===people.admin
   const catalog=await(await get('/api/learning/courses',person)).json()
   assert.equal(catalog.courses.some(c=>c.id===course),admin)
   assert.equal(catalog.theoryCards.some(c=>c.course===course),admin||isUpcomingDomainCourse(course))
   if(!admin&&isUpcomingDomainCourse(course))assert.equal(catalog.theoryCards.find(c=>c.course===course).status,'updating')
   assert.equal((await get(endpoint,person)).status,admin?200:person?403:401)
  }
  assert.ok(!popularWelcomeCourses(store).some(c=>c.id===course))
  const content=await(await get(endpoint,people.admin)).json()
  assert.equal(content.title,title)
  const card=store.theoryCourses().find(c=>c.course===course)
  assert.equal(card.group,group)
  assert.equal(card.title,content.title)
  assert.equal(content.lessons.length,lessonCount)
  assert.equal(content.exercises.length,exerciseCount)
  assert.equal(new Set(content.lessons.map(l=>l.id)).size,lessonCount)
  assert.ok(content.lessons.every(l=>l.sections.length===4&&l.sections.every(s=>s.title&&s.text.trim().length>0)))
  for(const person of [people.guest,people.student]) {
   assert.equal((await put('/api/learning/enrollments',{course},person)).status,403)
   // An enrollment cannot override the admin-only restriction.
   store.enroll(person.user.id,course)
   store.reviewEnrollment(course,person.user.id,'approved',people.admin.user.id)
   assert.equal(store.hasCourseAccess({...person.user,role:person===people.guest?'guest':'student'},course),false)
   assert.equal((await put('/api/learning/progress',{course,lesson:content.lessons[0].id,completed:true},person)).status,403)
  }
  assert.equal((await put('/api/learning/progress',{course,lesson:content.lessons[0].id,completed:true},people.admin)).status,200)
  assert.ok(store.progress(people.admin.user.id).some(p=>p.course===course&&p.completed))
  const otherCourse=course==='theory/domain-knowledge'?'theory/data-driven-marketing':'theory/domain-knowledge'
  assert.ok(!store.progress(people.admin.user.id).some(p=>p.course===otherCourse))
  store.setRole(people.admin.user.email,'student')
  assert.ok(!(await(await get('/api/learning/progress',people.admin)).json()).progress.some(p=>p.course===course))
  assert.equal((await get(endpoint,people.admin)).status,403)
 } finally {await new Promise(resolve=>server.close(resolve));store.close()}
})

}
