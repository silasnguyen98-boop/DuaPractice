import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'

test('library metadata, account locks and audit history survive a restart without losing enrollment',()=>{
 const dir=mkdtempSync(join(tmpdir(),'admin-workspace-')),file=join(dir,'auth.sqlite')
 let store=createStore(file)
 try{
  const admin=store.signIn({sub:'owner',email:'owner@test.local',email_verified:true},60000)
  store.setRole(admin.user.email,'admin')
  const person=store.signIn({sub:'learner',email:'learner@test.local',email_verified:true},60000)
  const practice=store.practiceCourses().find(c=>c.course==='practice/python')
  assert.ok(practice)
  store.enroll(person.user.id,practice.course)
  assert.equal(store.updateTheoryCourse(practice.id,{...practice,title:'Luyện Python mới',visible:false,graphic:'python-data'},admin.user.id),true)
  store.recordAdminEvent(admin.user.id,'course.updated',practice.id,{title:'Luyện Python mới'})
  assert.equal(store.coursePolicies().find(c=>c.id===practice.course).title,'Luyện Python mới')
  assert.equal(store.setUserDisabled(person.user.id,true,admin.user.id).ok,true)
  assert.equal(store.session(person.sessionToken),null)
  assert.throws(()=>store.signIn({sub:'learner',email:'learner@test.local',email_verified:true},60000),/ACCOUNT_DISABLED/)
  store.close();store=createStore(file)
  assert.equal(store.practiceCourses().find(c=>c.id===practice.id).visible,false)
  assert.equal(store.practiceCourses().find(c=>c.id===practice.id).graphic,'python-data')
  assert.equal(store.enrollments(person.user.id).length,1)
  assert.equal(store.adminEvents().events[0].actorEmail,admin.user.email)
  assert.equal(store.setUserDisabled(admin.user.id,true,admin.user.id).error,'SELF_DISABLE')
  assert.equal(store.setUserDisabled(person.user.id,false,admin.user.id).ok,true)
  assert.ok(store.signIn({sub:'learner',email:'learner@test.local',email_verified:true},60000).sessionToken)
  store.setRole(person.user.email,'admin');store.setUserDisabled(person.user.id,true,admin.user.id)
  assert.equal(store.updateUserRole(admin.user.id,'guest').error,'LAST_ADMIN')
 }finally{store.close();rmSync(dir,{recursive:true,force:true})}
})

test('admin workspace APIs enforce access, expose real progress and record successful mutations',async()=>{
 const store=createStore(':memory:')
 const admin=store.signIn({sub:'admin',email:'admin@workspace.test',email_verified:true},60000)
 store.setRole(admin.user.email,'admin')
 const guest=store.signIn({sub:'guest',email:'guest@workspace.test',email_verified:true},60000)
 const origin='http://localhost:5173'
 const server=createAuthServer({store,origin,provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}`
 const headers=person=>person?{Cookie:`datalab_session=${person.sessionToken}`} : {}
 const get=(path,person)=>fetch(base+path,{headers:headers(person)})
 const patch=(path,body,person=admin,extra={})=>fetch(base+path,{method:'PATCH',headers:{...headers(person),Origin:origin,'Content-Type':'application/json',...extra},body:JSON.stringify(body)})
 try{
  for(const path of ['/api/admin/courses','/api/admin/activity','/api/admin/users/'+guest.user.id]){
   assert.equal((await get(path)).status,401)
   assert.equal((await get(path,guest)).status,403)
   assert.equal((await get(path,admin)).status,200)
  }
  const all=(await(await get('/api/admin/courses',admin)).json()).courses
  assert.ok(all.some(c=>c.section==='theory'));assert.ok(all.some(c=>c.section==='practice'))
  const practice=all.find(c=>c.course==='practice/python')
  const edited={...practice,title:'Python đã cập nhật',description:'Luyện Python qua bài toán dữ liệu.',graphic:'visualization',visible:false}
  assert.equal((await patch('/api/admin/courses',edited,guest)).status,403)
  assert.equal((await patch('/api/admin/courses',edited,admin,{Origin:'https://other.test'})).status,403)
  assert.equal((await patch('/api/admin/courses',{...edited,graphic:'<script>'})).status,400)
  assert.equal(store.adminEvents().total,0)
  assert.equal((await patch('/api/admin/courses',edited)).status,200)
  const publicData=await(await get('/api/learning/courses')).json()
  assert.equal(publicData.practiceCards.find(c=>c.id===practice.id).title,edited.title)
  assert.equal(publicData.practiceCards.find(c=>c.id===practice.id).visible,false)
  store.enroll(guest.user.id,practice.course)
  const lessons=JSON.parse(readFileSync(new URL('./ranking-catalog.json',import.meta.url),'utf8'))
  store.saveProgress(guest.user.id,{course:practice.course,lesson:lessons[practice.course][0],completed:true})
  const details=await(await get('/api/admin/users/'+guest.user.id,admin)).json()
  assert.equal(details.enrollments[0].completedLessons,1)
  assert.equal(details.enrollments[0].title,edited.title)
  assert.equal((await patch('/api/admin/course-policy',{course:practice.course,pricing:'paid',priceVnd:500000})).status,200)
  assert.equal((await patch('/api/admin/enrollments',{course:practice.course,userId:guest.user.id,status:'rejected'})).status,200)
  assert.equal((await patch('/api/admin/users/'+guest.user.id+'/role',{role:'student'})).status,200)
  assert.equal((await patch('/api/admin/users/'+guest.user.id+'/status',{disabled:true})).status,200)
  assert.equal((await get('/api/learning/enrollments',guest)).status,401)
  assert.equal((await patch('/api/admin/users/'+admin.user.id+'/status',{disabled:true})).status,409)
  const audit=await(await get('/api/admin/activity',admin)).json()
  assert.equal(audit.total,5)
  assert.ok(audit.events.every(e=>e.actorEmail===admin.user.email))
  assert.equal((await get('/api/admin/activity?page=-1',admin)).status,400)
  const overview=await(await get('/api/admin/overview',admin)).json()
  assert.equal(overview.summary.courses,all.length)
  assert.equal(overview.summary.enrollments,1)
  assert.equal(overview.summary.activeLearners,1)
 }finally{await new Promise(resolve=>server.close(resolve));store.close()}
})
