import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
import {proExpiry} from './pro-membership.mjs'
const login=(store,id)=>store.signIn({sub:id,email:`${id}@example.test`,name:id,email_verified:true},60000)
test('claim remains pending until admin approval; grants exactly one year, notifies and cannot renew twice',()=>{
 const s=createStore(':memory:')
 try{
  const a=login(s,'admin'),u=login(s,'learner');s.setRole(a.user.email,'admin');s.setRole(u.user.email,'plus')
  const pending=s.proClaims.submit(u.user.id,'DA07',1000)
  assert.equal(pending.status,'pending');assert.equal(s.session(u.sessionToken).role,'plus')
  assert.equal(s.adminOverview().summary.proClaimsPending,1)
  assert.equal(s.listNotifications({userId:a.user.id}).items[0].title,'Có yêu cầu nhận Pro mới')
  assert.equal(s.proClaims.submit(u.user.id,'DA08',2000).requestedAt,1000)
  assert.throws(()=>s.proClaims.review(u.user.id,'approved',u.user.id),/ADMIN_REQUIRED/)
  const now=Date.now();s.proClaims.review(u.user.id,'approved',a.user.id,now,1000)
  const user=s.session(u.sessionToken)
  assert.equal(user.role,'student');assert.equal(user.proDurationMonths,12);assert.equal(user.proExpiresAt,proExpiry(now,12))
  assert.equal(s.proClaims.list('pending').total,0);assert.equal(s.adminOverview().summary.proClaimsPending,0)
  assert.equal(s.listNotifications({userId:u.user.id}).items[0].title,'Bạn đã được nâng cấp lên Pro')
  s.proClaims.review(u.user.id,'approved',a.user.id,now+50000,1000)
  assert.equal(s.session(u.sessionToken).proExpiresAt,user.proExpiresAt)
  assert.equal(s.listNotifications({userId:u.user.id}).items.length,1)
  assert.equal(s.adminEvents().events.filter(e=>e.action==='pro-claim.review').length,1)
  assert.throws(()=>s.proClaims.review(u.user.id,'rejected',a.user.id),/ALREADY_REVIEWED/)
  s.setRole(u.user.email,'guest');assert.equal(s.proClaims.submit(u.user.id,'DA09').status,'approved')
 }finally{s.close()}
})
test('rejected claims can be corrected; stale admin reviews and locked accounts cannot be granted Pro',()=>{
 const s=createStore(':memory:')
 try{
  const a=login(s,'admin'),u=login(s,'learner');s.setRole(a.user.email,'admin')
  s.proClaims.submit(u.user.id,'wrong',1000);s.proClaims.review(u.user.id,'rejected',a.user.id,2000,1000)
  assert.equal(s.session(u.sessionToken).role,'guest')
  s.proClaims.submit(u.user.id,'DA07',3000)
  assert.throws(()=>s.proClaims.review(u.user.id,'approved',a.user.id,4000,1000),/ALREADY_REVIEWED/)
  s.setUserDisabled(u.user.id,true,a.user.id)
  assert.throws(()=>s.proClaims.review(u.user.id,'approved',a.user.id,4000,3000),/ACCOUNT_UNAVAILABLE/)
  assert.equal(s.proClaims.get(u.user.id).status,'pending')
  s.setUserDisabled(u.user.id,false,a.user.id)
  s.updateUserRole(u.user.id,'student',3)
  const expiry=s.session(u.sessionToken)?.proExpiresAt??s.db.prepare('SELECT pro_expires_at AS n FROM users WHERE id=?').get(u.user.id).n
  s.proClaims.review(u.user.id,'approved',a.user.id,Date.now(),3000)
  assert.equal(s.db.prepare('SELECT pro_expires_at AS n FROM users WHERE id=?').get(u.user.id).n,expiry)
 }finally{s.close()}
})
test('legacy public submissions are disabled; admin can still review existing requests',async()=>{
 const s=createStore(':memory:'),a=login(s,'admin'),u=login(s,'learner');s.setRole(a.user.email,'admin')
 const pending=s.proClaims.submit(u.user.id,'DA07')
 const server=createAuthServer({origin:'http://localhost',store:s,provider:{},advancedRunner:null});await new Promise(r=>server.listen(0,'127.0.0.1',r))
 try{const base=`http://127.0.0.1:${server.address().port}`
 const response=await fetch(base+'/api/pro-program/claim',{method:'POST',headers:{origin:'http://localhost',cookie:`datalab_session=${u.sessionToken}`,'content-type':'application/json'},body:JSON.stringify({className:'DA08'})})
 assert.equal(response.status,410);s.proClaims.review(u.user.id,'approved',a.user.id,Date.now(),pending.requestedAt);assert.equal(s.session(u.sessionToken).role,'student')
 }finally{await new Promise(r=>server.close(r));s.close()}
})
