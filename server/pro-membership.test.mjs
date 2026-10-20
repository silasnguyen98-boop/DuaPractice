import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {proExpiry} from './pro-membership.mjs'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
const login=(s,id)=>s.signIn({sub:id,email:`${id}@membership.test`,email_verified:true},500*86400000)
test('durations use Vietnam calendar months and clamp month-end and leap years',()=>{
 for(const [date,months,expected] of [['2026-01-31T23:20:00+07:00',1,'2026-02-28T23:20:00+07:00'],['2024-02-29T08:00:00+07:00',12,'2025-02-28T08:00:00+07:00'],['2026-10-20T09:00:00+07:00',3,'2027-01-20T09:00:00+07:00'],['2026-10-20T09:00:00+07:00',6,'2027-04-20T09:00:00+07:00']])assert.equal(proExpiry(Date.parse(date),months),Date.parse(expected))
 assert.throws(()=>proExpiry(Date.now(),2),/INVALID_PRO_DURATION/)
})
test('grants persist and expire existing sessions exactly at expiry without deleting learning progress',()=>{
 const dir=mkdtempSync(join(tmpdir(),'membership-')),path=join(dir,'db.sqlite');let store=createStore(path)
 try{
  const person=login(store,'person'),admin=login(store,'admin');store.setRole(admin.user.email,'admin')
  const now=Date.now(),course='theory/sql-advanced'
  const grant=store.updateUserRole(person.user.id,'student',1,now).user
  assert.equal(grant.proDurationMonths,1);assert.equal(grant.proGrantedAt,now);assert.equal(grant.proExpiresAt,proExpiry(now,1))
  store.enroll(person.user.id,course)
  assert.equal(store.session(person.sessionToken,grant.proExpiresAt-1).role,'student')
  assert.equal(store.hasCourseAccess(person.user,course),true)
  store.close();store=createStore(path)
  assert.equal(store.listUsers('person').users[0].proExpiresAt,grant.proExpiresAt)
  assert.equal(store.session(person.sessionToken,grant.proExpiresAt).role,'guest')
  assert.equal(store.hasCourseAccess({...person.user,role:'student'},course),false)
  assert.throws(()=>store.enroll(person.user.id,course),/PRO_REQUIRED/)
  assert.equal(store.enrollments(person.user.id).length,1)
  assert.equal(store.session(admin.sessionToken,grant.proExpiresAt).role,'admin')
  assert.equal(store.expireProMemberships(grant.proExpiresAt+1),0)
  const renewed=store.updateUserRole(person.user.id,'student',3,grant.proExpiresAt+1000).user
  assert.equal(renewed.proGrantedAt,grant.proExpiresAt+1000)
  assert.equal(renewed.proExpiresAt,proExpiry(renewed.proGrantedAt,3))
 }finally{store.close();rmSync(dir,{recursive:true,force:true})}
})
test('legacy Pro without expiry stays Pro through expiry sweep',()=>{
 const s=createStore(':memory:')
 try{const a=login(s,'legacy');s.setRole(a.user.email,'student');s.db.prepare('UPDATE users SET pro_granted_at=NULL,pro_expires_at=NULL WHERE id=?').run(a.user.id);assert.equal(s.expireProMemberships(Date.now()+10*365*86400000),0);assert.equal(s.session(a.sessionToken).role,'student')}finally{s.close()}
})
test('admin grants valid durations only; Free cannot grant or extend itself; expiry applies to API sessions',async()=>{
 const store=createStore(':memory:'),admin=login(store,'api-admin'),person=login(store,'api-person');store.setRole(admin.user.email,'admin')
 const origin='http://localhost:4173',server=createAuthServer({store,origin,provider:{},advancedRunner:null});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}`
 const grant=(who,body)=>fetch(`${base}/api/admin/users/${person.user.id}/role`,{method:'PATCH',headers:{Origin:origin,'Content-Type':'application/json',Cookie:`datalab_session=${who.sessionToken}`},body:JSON.stringify(body)})
 try{
  assert.equal((await grant(person,{role:'student',durationMonths:12})).status,403)
  for(const months of [0,2,24,'3',null])assert.equal((await grant(admin,{role:'student',durationMonths:months})).status,400)
  for(const months of [1,3,6,12]){const r=await grant(admin,{role:'student',durationMonths:months});assert.equal(r.status,200);const {user}=await r.json();assert.equal(user.proDurationMonths,months);assert.equal(user.proExpiresAt,proExpiry(user.proGrantedAt,months))}
  assert.equal(store.adminEvents().events[0].detail.durationMonths,12)
  store.db.prepare('UPDATE users SET pro_expires_at=? WHERE id=?').run(Date.now()-1,person.user.id)
  const r=await fetch(base+'/api/auth/session',{headers:{Cookie:`datalab_session=${person.sessionToken}`}})
  assert.equal((await r.json()).user.role,'guest')
  assert.equal(store.listUsers('api-person').users[0].role,'guest')
 }finally{await new Promise(resolve=>server.close(resolve));store.close()}
})
