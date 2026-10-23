import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
import {proExpiry} from './pro-membership.mjs'
const login=(s,id)=>s.signIn({sub:id,email:`${id}@example.test`,email_verified:true,name:id},60000)
function setup(){const s=createStore(':memory:'),a=login(s,'admin'),u=login(s,'user'),v=login(s,'other');s.setRole(a.user.email,'admin');return {s,a,u,v}}
test('unlisted drafts cannot be claimed; published links require correct code and reserve capped slots idempotently',()=>{
 const {s,a,u,v}=setup();try{
  const c=s.gifts.create(a.user.id,{title:'Private gift',tier:'pro',quantity:1,referralCode:'DA07',durationMonths:12})
  assert.equal(c.token.length,32);assert.equal(c.status,'draft');assert.equal(c.referralCode,'DA07');assert.equal(s.gifts.list().campaigns[0].referralCode,'DA07')
  assert.throws(()=>s.gifts.create(u.user.id,{title:'Unauthorized',tier:'plus',quantity:1}),/ADMIN_REQUIRED/)
  assert.throws(()=>s.gifts.view(c.token),/CAMPAIGN_DRAFT/);assert.throws(()=>s.gifts.submit(c.token,u.user.id,'DA07'),/CAMPAIGN_DRAFT/)
  s.gifts.publish(a.user.id,c.id,'published')
  const publicView=s.gifts.view(c.token);assert.equal(publicView.campaign.referralRequired,true);assert.equal(JSON.stringify(publicView).includes('DA07'),false)
  assert.throws(()=>s.gifts.submit(c.token,u.user.id,'bad'),/INVALID_REFERRAL/)
  assert.throws(()=>s.gifts.submit(c.token,u.user.id,''),/INVALID_REFERRAL/)
  const claim=s.gifts.submit(c.token,u.user.id,'DA07',1000)
  assert.equal(s.session(u.sessionToken).role,'guest');assert.equal(s.gifts.view(c.token,u.user.id).claim.id,claim.id)
  assert.equal(s.gifts.submit(c.token,u.user.id,'DA07',2000).id,claim.id)
  assert.equal(s.gifts.view(c.token).campaign.remaining,0)
  assert.throws(()=>s.gifts.submit(c.token,v.user.id,'DA07'),/SOLD_OUT/)
  s.gifts.review(a.user.id,claim.id,'rejected',1000)
  assert.equal(s.gifts.view(c.token).campaign.remaining,1)
  const other=s.gifts.submit(c.token,v.user.id,'DA07',3000)
  const now=Date.now();s.gifts.review(a.user.id,other.id,'approved',3000,now)
  const current=s.session(v.sessionToken);assert.equal(current.role,'student');assert.equal(current.proExpiresAt,proExpiry(now,12))
  s.gifts.review(a.user.id,other.id,'approved',3000,now+1000)
  assert.equal(s.session(v.sessionToken).proExpiresAt,current.proExpiresAt)
  assert.equal(s.listNotifications({userId:v.user.id}).items.filter(n=>n.title==='Bạn đã được nâng cấp lên Pro').length,1)
  assert.equal(s.gifts.view(c.token).campaign.remaining,0)
 }finally{s.close()}
})
test('Plus grants, stale reviews, closed campaigns, manual upgrades, and quota validation',()=>{
 const {s,a,u,v}=setup();try{
  for(const quantity of [0,-1,1.1,100001])assert.throws(()=>s.gifts.create(a.user.id,{title:'Gift',tier:'plus',quantity}),/INVALID_CAMPAIGN/)
  assert.throws(()=>s.gifts.create(a.user.id,{title:'Gift',tier:'pro',quantity:1,durationMonths:2}),/INVALID_CAMPAIGN/)
  const c=s.gifts.create(a.user.id,{title:'Plus gift',tier:'plus',quantity:2});s.gifts.publish(a.user.id,c.id,'published')
  const claim=s.gifts.submit(c.token,u.user.id,'',1000)
  s.gifts.review(a.user.id,claim.id,'rejected',1000)
  const again=s.gifts.submit(c.token,u.user.id,'',2000)
  assert.throws(()=>s.gifts.review(a.user.id,claim.id,'approved',1000),/ALREADY_REVIEWED/)
  assert.throws(()=>s.gifts.review(v.user.id,again.id,'approved',2000),/ADMIN_REQUIRED/)
  s.gifts.publish(a.user.id,c.id,'closed')
  assert.throws(()=>s.gifts.submit(c.token,v.user.id,''),/CAMPAIGN_CLOSED/)
  s.gifts.review(a.user.id,again.id,'approved',2000)
  assert.equal(s.session(u.sessionToken).role,'plus')
  assert.equal(s.listNotifications({userId:u.user.id}).items[0].title,'Bạn đã được nâng cấp lên Plus')
  const next=s.gifts.create(a.user.id,{title:'Another gift',tier:'plus',quantity:2});s.gifts.publish(a.user.id,next.id,'published')
  assert.throws(()=>s.gifts.submit(next.token,u.user.id,''),/ALREADY_TIER/)
  const last=s.gifts.submit(next.token,v.user.id,'',3000)
  s.updateUserRole(v.user.id,'student',3)
  const expiry=s.session(v.sessionToken).proExpiresAt;s.gifts.review(a.user.id,last.id,'approved',3000)
  assert.equal(s.session(v.sessionToken).role,'student');assert.equal(s.session(v.sessionToken).proExpiresAt,expiry)
 }finally{s.close()}
})
test('campaign and reservation survive reopen',()=>{
 const dir=mkdtempSync(join(tmpdir(),'gift-links-')),path=join(dir,'test.sqlite')
 let s=createStore(path)
 try{const a=login(s,'admin'),u=login(s,'user');s.setRole(a.user.email,'admin');const c=s.gifts.create(a.user.id,{title:'Persist',tier:'plus',quantity:1});s.gifts.publish(a.user.id,c.id,'published');const claim=s.gifts.submit(c.token,u.user.id,'');s.close();s=createStore(path);assert.equal(s.gifts.view(c.token,u.user.id).claim.id,claim.id);assert.equal(s.gifts.view(c.token).campaign.remaining,0);assert.equal(s.db.prepare('PRAGMA foreign_key_check').all().length,0)}finally{s.close();rmSync(dir,{recursive:true,force:true})}
})
test('HTTP endpoints prevent public legacy claim and unauthorized campaign creation/review; token, code and package are server controlled',async()=>{
 const {s,a,u,v}=setup(),origin='http://localhost'
 const server=createAuthServer({store:s,origin,provider:{},advancedRunner:null});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`
 const call=(path,session,body,method=body?'POST':'GET',source=origin)=>fetch(base+path,{method,headers:{origin:source,cookie:session?`datalab_session=${session.sessionToken}`:'','content-type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})
 try{
  assert.equal((await call('/api/pro-program/claim',u,{className:'DA07'})).status,410)
  assert.equal((await call('/api/admin/gift-campaigns',u,{title:'bad',tier:'pro',quantity:1})).status,403)
  assert.equal((await call('/api/admin/gift-campaigns',null)).status,401)
  const created=await call('/api/admin/gift-campaigns',a,{title:'API gift',tier:'plus',quantity:1,referralCode:'SECRET'})
  assert.equal(created.status,201);const {campaign:c}=await created.json()
  assert.equal((await call(`/api/gift-campaigns/${c.token}`,null)).status,409)
  const preview=await call(`/api/gift-campaigns/${c.token}`,a);assert.equal(preview.status,200);assert.equal((await preview.json()).campaign.status,'draft')
  assert.equal((await call(`/api/admin/gift-campaigns/${c.id}`,a,{status:'published'},'PATCH','https://bad.test')).status,403)
  assert.equal((await call(`/api/admin/gift-campaigns/${c.id}`,a,{status:'published'},'PATCH')).status,200)
  assert.equal((await call(`/api/gift-campaigns/${c.token}`,null)).status,200)
  assert.equal((await call(`/api/gift-campaigns/${c.token}`,null,{})).status,401)
  assert.equal((await call(`/api/gift-campaigns/${c.token}`,u,{referralCode:'wrong'})).status,400)
  const response=await call(`/api/gift-campaigns/${c.token}`,u,{referralCode:'SECRET',userId:v.user.id,tier:'pro',quantity:999})
  assert.equal(response.status,200);const {claim}=await response.json()
  assert.equal(s.gifts.view(c.token,v.user.id).claim,null)
  assert.equal((await call(`/api/admin/gift-claims/${claim.id}`,u,{status:'approved',requestedAt:claim.requestedAt},'PATCH')).status,403)
  assert.equal((await call(`/api/admin/gift-claims/${claim.id}`,a,{status:'approved',requestedAt:claim.requestedAt},'PATCH')).status,200)
  assert.equal(s.session(u.sessionToken).role,'plus')
  assert.equal((await call('/api/admin/gift-claims?status=pending',a)).status,200)
  assert.equal((await call('/api/admin/gift-campaigns?page=0',a)).status,400)
 }finally{await new Promise(r=>server.close(r));s.close()}
})
