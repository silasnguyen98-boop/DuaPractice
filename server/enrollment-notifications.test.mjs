import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {DatabaseSync} from 'node:sqlite'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
const course='theory/data-driven'
const login=(store,sub)=>store.signIn({sub,email:`${sub}@enrollment.test`,name:sub,email_verified:true},60000)

test('approval is private, durable, idempotent and has a course-specific CTA',()=>{
 const dir=mkdtempSync(join(tmpdir(),'dua-enrollment-noti-')),file=join(dir,'auth.sqlite')
 let store=createStore(file)
 try{
  const owner=login(store,'owner'),other=login(store,'other'),admin=login(store,'admin')
  store.setRole(admin.user.email,'admin');store.enroll(owner.user.id,course)
  assert.equal(store.listNotifications({userId:owner.user.id}).total,1)
  assert.equal(store.reviewEnrollment(course,owner.user.id,'approved',admin.user.id),true)
  const feed=store.listNotifications({userId:owner.user.id})
  assert.equal(feed.total,2);assert.equal(feed.unreadCount,2)
  const notification=feed.items[0]
  assert.equal(notification.title,'Ghi danh đã được duyệt')
  assert.ok(notification.body.includes('Data-Driven'))
  assert.equal(notification.link,'/theory/data-driven');assert.equal(notification.ctaLabel,'Vào học')
  for(const userId of [undefined,other.user.id,admin.user.id]){
   const hidden=store.listNotifications({userId,unreadOnly:true});assert.equal(hidden.total,0);assert.equal(hidden.unreadCount,0)
  }
  assert.equal(store.viewNotification(notification.id,other.user.id),false)
  assert.equal(store.viewNotification(notification.id,owner.user.id),true)
  assert.equal(store.listNotifications({admin:true}).total,0)
  assert.equal(store.saveNotification({title:'Do not broadcast',body:'private',link:'',audience:'all'},notification.id),null)
  assert.equal(store.publishNotification(notification.id),null)
  assert.equal(store.deleteNotification(notification.id),undefined)
  store.reviewEnrollment(course,owner.user.id,'approved',admin.user.id)
  assert.equal(store.listNotifications({userId:owner.user.id}).total,2)
  store.close();store=createStore(file)
  assert.equal(store.listNotifications({userId:owner.user.id}).unreadCount,1)
  const cursor=store.readNotifications(owner.user.id)
  assert.equal(store.listNotifications({userId:owner.user.id,readThrough:cursor,unreadOnly:true}).total,0)
  store.reviewEnrollment(course,owner.user.id,'rejected',admin.user.id)
  assert.equal(store.listNotifications({userId:owner.user.id}).total,2)
  store.reviewEnrollment(course,owner.user.id,'approved',admin.user.id)
  assert.equal(store.listNotifications({userId:owner.user.id,readThrough:cursor}).unreadCount,1)
 }finally{store.close();rmSync(dir,{recursive:true,force:true})}
})

test('bulk opening a course notifies pending learners only, and notification failure rolls back approval',()=>{
 const store=createStore(':memory:')
 try{
  const admin=login(store,'admin'),a=login(store,'a'),b=login(store,'b'),rejected=login(store,'rejected')
  store.setRole(admin.user.email,'admin')
  for(const person of [a,b,rejected])store.enroll(person.user.id,course)
  store.reviewEnrollment(course,rejected.user.id,'rejected',admin.user.id)
  store.db.exec("CREATE TRIGGER fail_notification BEFORE INSERT ON notifications BEGIN SELECT RAISE(ABORT,'notification insert failed'); END")
  assert.throws(()=>store.reviewEnrollment(course,a.user.id,'approved',admin.user.id),/notification insert failed/)
  assert.equal(store.enrollments(a.user.id)[0].status,'pending')
  assert.throws(()=>store.setCoursePolicy(course,'open',admin.user.id),/notification insert failed/)
  assert.equal(store.coursePolicies().find(c=>c.id===course).mode,'approval')
  store.db.exec('DROP TRIGGER fail_notification')
  store.setCoursePolicy(course,'open',admin.user.id)
  for(const person of [a,b]){assert.equal(store.enrollments(person.user.id)[0].status,'approved');assert.equal(store.listNotifications({userId:person.user.id}).total,2)}
  assert.equal(store.listNotifications({userId:rejected.user.id}).total,1)
  store.setCoursePolicy(course,'open',admin.user.id)
  assert.equal(store.listNotifications({userId:a.user.id}).total,2)
  const immediate=login(store,'immediate');store.enroll(immediate.user.id,course)
  assert.equal(store.listNotifications({userId:immediate.user.id}).total,0)
 }finally{store.close()}
})

test('migration retains existing announcements and personal notifications stay private through the API',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'dua-notification-migrate-')),file=join(dir,'auth.sqlite')
 const old=new DatabaseSync(file)
 old.exec("CREATE TABLE notifications(id TEXT PRIMARY KEY,title TEXT NOT NULL,body TEXT NOT NULL,link TEXT NOT NULL DEFAULT '',published_at INTEGER,created_at INTEGER NOT NULL,updated_at INTEGER NOT NULL); INSERT INTO notifications VALUES('legacy','Thông báo cũ','Nội dung cũ','',1,1,1)")
 old.close()
 const store=createStore(file)
 const admin=login(store,'admin'),owner=login(store,'owner'),other=login(store,'other')
 store.setRole(admin.user.email,'admin');store.enroll(owner.user.id,course)
 const origin='http://localhost:5173',server=createAuthServer({store,origin,provider:{}})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}`
 const call=(path,person,method='GET',body)=>fetch(base+path,{method,headers:{Origin:origin,'Content-Type':'application/json',...(person?{Cookie:`datalab_session=${person.sessionToken}`}:{})},...(body?{body:JSON.stringify(body)}:{})})
 try{
  assert.equal((await call('/api/admin/enrollments',other,'PATCH',{course,userId:owner.user.id,status:'approved'})).status,403)
  assert.equal((await call('/api/admin/enrollments',admin,'PATCH',{course,userId:owner.user.id,status:'approved'})).status,200)
  const feed=await(await call('/api/notifications',owner)).json()
  const personal=feed.items.find(n=>n.title==='Ghi danh đã được duyệt');assert.ok(personal)
  for(const person of [undefined,other,admin]){
   const publicFeed=await(await call(`/api/notifications?userId=${owner.user.id}`,person)).json()
   assert.deepEqual(publicFeed.items.map(n=>n.id),['legacy'])
   assert.equal((await call(`/api/notifications/${personal.id}/view`,person,'POST')).status,person?404:401)
  }
  assert.equal((await call(`/api/notifications/${personal.id}/view`,owner,'POST')).status,200)
  await call('/api/notifications/read',owner,'POST')
  assert.equal((await(await call('/api/notifications?filter=unread',owner)).json()).total,0)
 }finally{await new Promise(resolve=>server.close(resolve));store.close();rmSync(dir,{recursive:true,force:true})}
})

test('approval notifications use the primary course title and route across course types',()=>{
 const store=createStore(':memory:')
 try{
  const learner=login(store,'all-kinds'),admin=login(store,'admin');store.setRole(admin.user.email,'admin');store.setRole(learner.user.email,'student')
  const ids=['practice/python','practice/sql-advanced','certification/power-bi',store.coursePolicies().find(c=>c.id.startsWith('classes/')).id]
  for(const id of ids){
   store.setCoursePolicy(id,'approval',admin.user.id);store.enroll(learner.user.id,id)
   store.db.prepare("UPDATE course_enrollments SET status='pending' WHERE user_id=? AND course=?").run(learner.user.id,id)
   const expected=store.coursePolicies().find(c=>c.id===id)
   store.reviewEnrollment(id,learner.user.id,'approved',admin.user.id)
   const notice=store.listNotifications({userId:learner.user.id}).items.find(n=>n.link===expected.path)
   assert.ok(notice);assert.ok(notice.body.includes(expected.title),`${id}: ${notice.body}`)
  }
 }finally{store.close()}
})

test('pending requests create one private notification with contact instructions and roll back on notification failure',()=>{
 const store=createStore(':memory:')
 try{
  const a=login(store,'pending-a'),b=login(store,'pending-b')
  const enrollment=store.enroll(a.user.id,course)
  assert.equal(enrollment.status,'pending')
  const feed=store.listNotifications({userId:a.user.id})
  assert.equal(feed.total,1);assert.equal(feed.unreadCount,1)
  assert.equal(feed.items[0].title,'Đã nhận yêu cầu ghi danh')
  assert.ok(feed.items[0].body.includes('email đã ghi danh'))
  assert.equal(feed.items[0].link,'https://www.facebook.com/profile.php?id=61568059236647')
  assert.equal(feed.items[0].ctaLabel,'Liên hệ DUA Edu qua Facebook')
  store.enroll(a.user.id,course)
  assert.equal(store.listNotifications({userId:a.user.id}).total,1)
  for(const userId of [undefined,b.user.id])assert.equal(store.listNotifications({userId}).total,0)
  store.db.exec("CREATE TRIGGER fail_pending_notification BEFORE INSERT ON notifications BEGIN SELECT RAISE(ABORT,'notification failed'); END")
  assert.throws(()=>store.enroll(b.user.id,course),/notification failed/)
  assert.equal(store.enrollments(b.user.id).length,0)
 }finally{store.close()}
})
