import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {createStore} from './store.mjs'
const login=(store,id)=>store.signIn({sub:id,email:`${id}@pro-noti.test`,email_verified:true},60000)
test('grant and renewal create private durable notifications with the exact term and expiry',()=>{
 const dir=mkdtempSync(join(tmpdir(),'pro-noti-')),file=join(dir,'db.sqlite');let s=createStore(file)
 try{
  const owner=login(s,'owner'),other=login(s,'other'),admin=login(s,'admin');s.setRole(admin.user.email,'admin')
  for(const months of [1,3,6,12]){
   const result=s.updateUserRole(owner.user.id,'student',months)
   const feed=s.listNotifications({userId:owner.user.id}),notice=feed.items[0]
   assert.equal(notice.title,months===1?'Bạn đã được nâng cấp lên Pro':'Tài khoản Pro đã được cấp lại')
   assert.ok(notice.body.includes(months===12?'1 năm':`${months} tháng`))
   assert.ok(notice.body.includes(new Date(result.user.proExpiresAt).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})))
   assert.equal(notice.link,'/theory');assert.equal(notice.ctaLabel,'Khám phá lớp học');assert.equal(notice.read,false)
   assert.equal(s.listNotifications({userId:other.user.id}).total,0)
   assert.equal(s.listNotifications({userId:admin.user.id}).total,0)
   assert.equal(s.listNotifications().total,0);assert.equal(s.listNotifications({admin:true}).total,0)
   assert.equal(s.viewNotification(notice.id,other.user.id),false)
  }
  assert.equal(s.listNotifications({userId:owner.user.id}).total,4)
  s.updateUserRole(owner.user.id,'guest');assert.equal(s.listNotifications({userId:owner.user.id}).total,4)
  s.close();s=createStore(file)
  assert.equal(s.listNotifications({userId:owner.user.id}).total,4)
  s.session(owner.sessionToken);s.listUsers();assert.equal(s.listNotifications({userId:owner.user.id}).total,4)
 }finally{s.close();rmSync(dir,{recursive:true,force:true})}
})
test('failed notifications roll back grants, including membership dates; failed grants create no notification',()=>{
 const s=createStore(':memory:')
 try{
  const owner=login(s,'rollback'),admin=login(s,'last-admin');s.setRole(admin.user.email,'admin')
  assert.equal(s.updateUserRole(owner.user.id,'student',2).error,'INVALID_PRO_DURATION')
  assert.equal(s.updateUserRole(admin.user.id,'student',12).error,'LAST_ADMIN')
  assert.equal(s.listNotifications({userId:owner.user.id}).total,0)
  s.db.exec("CREATE TRIGGER fail_pro_notification BEFORE INSERT ON notifications BEGIN SELECT RAISE(ABORT,'notification failure');END")
  assert.throws(()=>s.updateUserRole(owner.user.id,'student',3),/notification failure/)
  const user=s.listUsers('rollback').users[0]
  assert.equal(user.role,'guest');assert.equal(user.proGrantedAt,null);assert.equal(user.proExpiresAt,null);assert.equal(user.proDurationMonths,null)
  assert.equal(s.listNotifications({userId:owner.user.id}).total,0)
 }finally{s.close()}
})
