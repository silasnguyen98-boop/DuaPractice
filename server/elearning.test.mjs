import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
const courses=JSON.parse(readFileSync(new URL('./elearning-content.json',import.meta.url)))
test('migration retains three courses and 120 unique lessons with valid video IDs',()=>{
 assert.equal(courses.length,3)
 const lessons=courses.flatMap(c=>c.modules.flatMap(m=>m.lessons))
 assert.equal(lessons.length,120)
 assert.equal(new Set(lessons.map(l=>l.id)).size,120)
 for(const lesson of lessons)if(lesson.youtubeId)assert.match(lesson.youtubeId,/^[a-zA-Z0-9_-]{11}$/)
})
test('Pro/Admin enrollment immediately grants content access; role revocation applies immediately',async()=>{
 const store=createStore(':memory:')
 const origin='http://localhost:4173'
 const server=createAuthServer({store,origin,provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}`
 const guest=store.signIn({sub:'e-free',email:'e-free@example.test',name:'Free',email_verified:true},60000)
 const pro=store.signIn({sub:'e-pro',email:'e-pro@example.test',name:'Pro',email_verified:true},60000)
 const admin=store.signIn({sub:'e-admin',email:'e-admin@example.test',name:'Admin',email_verified:true},60000)
 store.setRole(pro.user.email,'student');store.setRole(admin.user.email,'admin')
 const headers=account=>({'Content-Type':'application/json',Origin:origin,...(account?{Cookie:`datalab_session=${account.sessionToken}`}:{})})
 const enroll=(account,course=courses[0].id)=>fetch(base+'/api/learning/enrollments',{method:'PUT',headers:headers(account),body:JSON.stringify({course})})
 const read=(account,slug=courses[0].slug)=>fetch(base+'/api/elearning/courses/'+slug,{headers:headers(account)})
 const progress=(account,lesson=courses[0].modules[0].lessons[0].id)=>fetch(base+'/api/learning/progress',{method:'PUT',headers:headers(account),body:JSON.stringify({course:courses[0].id,lesson,completed:true})})
 try {
  assert.equal((await enroll(null)).status,401)
  assert.equal((await read(null)).status,401)
  // Enrollment guards hold even if an administrator changes the public policy to open.
  assert.equal(store.setCoursePolicy(courses[0].id,'open',admin.user.id),false)
  assert.equal((await enroll(guest)).status,403)
  assert.throws(()=>store.enroll(guest.user.id,courses[0].id),/PRO_REQUIRED/)
  assert.equal(store.enrollments(guest.user.id).length,0)
  assert.equal((await read(guest)).status,403)
  assert.equal((await read(pro)).status,403)
  for(const account of [pro,admin])for(const course of courses){
   const response=await enroll(account,course.id);assert.equal(response.status,200)
   assert.equal((await response.json()).enrollment.status,'approved')
   assert.equal((await read(account,course.slug)).status,200)
  }
  const response=await read(pro)
  assert.equal(response.status,200)
  assert.equal(response.headers.get('cache-control'),'private, no-store')
  const content=(await response.json()).course
  assert.equal(content.modules.length,courses[0].modules.length)
  assert.equal(content.modules[0].lessons[0].youtubeId,courses[0].modules[0].lessons[0].youtubeId)
  assert.equal((await read(admin)).status,200)
  assert.equal((await read(pro,'missing-course')).status,404)
  assert.equal((await progress(pro)).status,200)
  assert.equal(store.progress(pro.user.id)[0].completed,true)
  assert.equal((await progress(pro,'unknown-lesson')).status,400)
  assert.equal((await progress(guest)).status,403)
  store.setRole(pro.user.email,'guest')
  assert.equal((await read(pro)).status,403)
  assert.equal((await enroll(pro)).status,403)
  assert.equal((await progress(pro)).status,403)
  const publicCourses=await (await fetch(base+'/api/learning/courses')).text()
  assert.equal(publicCourses.includes(courses[0].modules[0].lessons[0].youtubeId),false)
 }finally{await new Promise(resolve=>server.close(resolve));store.close()}
})

test('public preview exposes only source-designated open lessons and redacts locked videos and resources',async()=>{
 const store=createStore(':memory:')
 const server=createAuthServer({store,origin:'http://localhost:4173',provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 try{
  let previewCount=0
  for(const course of courses){
   const response=await fetch(`http://127.0.0.1:${server.address().port}/api/elearning/courses/${course.slug}/preview`)
   assert.equal(response.status,200)
   const body=(await response.json()).course
   assert.deepEqual(body.resources,[])
   assert.equal(body.modules.length,course.modules.length)
   for(const [index,module] of body.modules.entries())for(const [lessonIndex,lesson] of module.lessons.entries()){
    const original=course.modules[index].lessons[lessonIndex]
    assert.equal(lesson.title,original.title)
    if(original.isPreview){previewCount++;assert.equal(lesson.youtubeId,original.youtubeId)}
    else {assert.equal(lesson.youtubeId,'');assert.equal(lesson.description,'');assert.equal(lesson.textContent,'');assert.deepEqual(lesson.resources,[])}
   }
  }
  assert.equal(previewCount,17)
 }finally{await new Promise(resolve=>server.close(resolve));store.close()}
})

test('existing pending eLearning enrollments are approved for active Pro/Admin only',()=>{
 const store=createStore(':memory:')
 try{
  const now=Date.now(),course=courses[0].id
  const login=(sub,role)=>{const person=store.signIn({sub,email:`${sub}@auto-elearning.test`,email_verified:true},60000);if(role!=='guest')store.setRole(person.user.email,role);return person.user}
  const pro=login('active-pro','student'),admin=login('active-admin','admin'),expired=login('expired-pro','student'),plus=login('plus-account','plus'),free=login('free-account','guest'),blocked=login('blocked-pro','student'),rejected=login('rejected-pro','student')
  const add=(user,status='pending')=>store.db.prepare('INSERT INTO course_enrollments(user_id,course,enrolled_at,status) VALUES(?,?,?,?)').run(user.id,course,123,status)
  for(const user of [pro,admin,expired,plus,free,blocked])add(user)
  add(rejected,'rejected')
  store.db.prepare('UPDATE users SET pro_expires_at=? WHERE id=?').run(now-1,expired.id)
  store.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(blocked.id)
  const taught=store.coursePolicies().find(c=>c.id.startsWith('classes/'))
  store.db.prepare("INSERT INTO course_enrollments(user_id,course,enrolled_at,status) VALUES(?,?,123,'pending')").run(pro.id,taught.id)
  store.expireProMemberships(now)
  const enrollment=user=>store.db.prepare('SELECT status,enrolled_at FROM course_enrollments WHERE user_id=? AND course=?').get(user.id,course)
  for(const user of [pro,admin]){assert.equal(enrollment(user).status,'approved');assert.equal(enrollment(user).enrolled_at,123)}
  for(const user of [expired,plus,free,blocked])assert.equal(enrollment(user).status,'pending')
  assert.equal(enrollment(rejected).status,'rejected')
  assert.equal(store.db.prepare('SELECT status FROM course_enrollments WHERE user_id=? AND course=?').get(pro.id,taught.id).status,'pending')
  assert.equal(store.hasCourseAccess(pro,course),true)
  store.expireProMemberships(now+1)
  assert.equal(enrollment(pro).enrolled_at,123)
 }finally{store.close()}
})
