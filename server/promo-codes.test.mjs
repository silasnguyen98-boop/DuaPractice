import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
const login=(store,role='guest',name=crypto.randomUUID())=>{const signed=store.signIn({sub:name,email:`${name}@promo.test`,email_verified:true,name},60000);if(role!=='guest')store.setRole(signed.user.email,role);return signed}
const start=Date.parse('2026-01-31T10:00:00+07:00')
for(const [duration,end] of [['7d','2026-02-07T10:00:00+07:00'],['14d','2026-02-14T10:00:00+07:00'],['1m','2026-02-28T10:00:00+07:00'],['3m','2026-04-30T10:00:00+07:00']])test(`promo ${duration} grants precise expiry and redeems once`,()=>{
 const store=createStore(':memory:')
 try{
  const admin=login(store,'admin'),user=login(store),code=store.promoCodes.create(admin.user.id,{code:({"7d":'GIFT7DAY',"14d":'GIFT14DY',"1m":'GIFT1MON',"3m":'GIFT3MON'})[duration],duration,quantity:2},start)
  const preview=store.promoCodes.preview(user.user.id,`  ${code.code.toLowerCase()} `,start)
  assert.equal(preview.expiresAt,Date.parse(end));assert.equal(store.promoCodes.list().codes[0].used,0)
  assert.equal(store.db.prepare('SELECT role FROM users WHERE id=?').get(user.user.id).role,'guest')
  const first=store.promoCodes.redeem(user.user.id,code.code,start)
  assert.equal(first.expiresAt,Date.parse(end));assert.equal(first.alreadyRedeemed,false)
  assert.equal(store.db.prepare('SELECT plus_expires_at AS expiry FROM users WHERE id=?').get(user.user.id).expiry,first.expiresAt)
  assert.equal(store.promoCodes.redeem(user.user.id,code.code,start+1000).alreadyRedeemed,true)
  assert.equal(store.promoCodes.list().codes[0].used,1)
  assert.throws(()=>store.promoCodes.preview(user.user.id,code.code,start+1000),/ALREADY_REDEEMED/)
  store.expireProMemberships(first.expiresAt+1)
  assert.equal(store.db.prepare('SELECT role FROM users WHERE id=?').get(user.user.id).role,'guest')
 }finally{store.close()}
})
test('promo extends existing Plus, preserves higher and unlimited tiers, validates admin changes',()=>{
 const store=createStore(':memory:')
 try{
  const admin=login(store,'admin'),plus=login(store,'plus'),pro=login(store,'student'),free=login(store)
  const code=store.promoCodes.create(admin.user.id,{duration:'1m',quantity:3},start)
  assert.match(code.code,/^[A-F0-9]{8}$/)
  store.db.prepare('UPDATE users SET plus_expires_at=? WHERE id=?').run(start+7*86400000,plus.user.id)
  assert.equal(store.promoCodes.redeem(plus.user.id,code.code,start).expiresAt,Date.parse('2026-03-07T10:00:00+07:00'))
  for(const who of [admin,pro])assert.throws(()=>store.promoCodes.redeem(who.user.id,code.code,start),/ALREADY_PRO/)
  const unlimited=login(store,'plus');assert.throws(()=>store.promoCodes.redeem(unlimited.user.id,code.code,start),/UNLIMITED_PLUS/)
  assert.throws(()=>store.promoCodes.create(free.user.id,{code:'BAD',duration:'7d',quantity:1}),/ADMIN_REQUIRED/)
  for(const body of [{code:'a',duration:'7d',quantity:1},{code:'VALID',duration:'12m',quantity:1},{code:'VALID',duration:'7d',quantity:0},{code:'VALID',duration:'7d',quantity:1.5}])assert.throws(()=>store.promoCodes.create(admin.user.id,body),/INVALID_INPUT/)
  assert.throws(()=>store.promoCodes.create(admin.user.id,{code:code.code.toLowerCase(),duration:'7d',quantity:1}),/CODE_EXISTS/)
  let latest=store.promoCodes.list().codes[0]
  assert.throws(()=>store.promoCodes.update(admin.user.id,code.id,{quantity:0,active:true,updatedAt:latest.updatedAt}),/INVALID_INPUT/)
  latest=store.promoCodes.update(admin.user.id,code.id,{quantity:1,active:false,updatedAt:latest.updatedAt})
  assert.throws(()=>store.promoCodes.preview(free.user.id,code.code,start),/CODE_UNAVAILABLE/)
  assert.equal(store.promoCodes.redeem(plus.user.id,code.code,start).alreadyRedeemed,true)
  assert.throws(()=>store.promoCodes.update(admin.user.id,code.id,{quantity:2,active:true,updatedAt:code.updatedAt}),/CONFLICT/)
  latest=store.promoCodes.update(admin.user.id,code.id,{quantity:2,active:true,updatedAt:latest.updatedAt})
  assert.equal(latest.remaining,1);store.promoCodes.redeem(free.user.id,code.code,start)
  assert.equal(store.promoCodes.history(code.id).total,2)
  const disabled=login(store);store.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(disabled.user.id)
  assert.throws(()=>store.promoCodes.redeem(disabled.user.id,code.code,start),/ACCOUNT_UNAVAILABLE/)
 }finally{store.close()}
})
test('HTTP promo quotas, role checks, CSRF and concurrent redemption are enforced',async()=>{
 const store=createStore(':memory:'),origin='http://localhost:5173',admin=login(store,'admin'),a=login(store),b=login(store),c=login(store)
 const server=createAuthServer({store,origin,provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=`http://127.0.0.1:${server.address().port}`
 const request=(path,person,method='GET',body,source=origin)=>fetch(base+path,{method,headers:{...(person?{Cookie:`datalab_session=${person.sessionToken}`} : {}),Origin:source,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})
 try{
  assert.equal((await request('/api/admin/promo-codes',null)).status,401)
  assert.equal((await request('/api/admin/promo-codes',a)).status,403)
  assert.equal((await request('/api/admin/promo-codes',admin,'POST',{code:'QUOTA007',duration:'7d',quantity:1},'https://other.test')).status,403)
  const created=await request('/api/admin/promo-codes',admin,'POST',{code:'QUOTA007',duration:'7d',quantity:1});assert.equal(created.status,201)
  const {code}=await created.json()
  assert.equal((await request('/api/promo-codes/redeem',null,'POST',{code:'QUOTA007'})).status,401)
  assert.equal((await request('/api/promo-codes/redeem',a,'POST',{code:'QUOTA007'},'https://other.test')).status,403)
  const results=await Promise.all([a,b].map(person=>request('/api/promo-codes/redeem',person,'POST',{code:' quota007 '})))
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409])
  const winner=results[0].status===200?a:b
  const repeated=await Promise.all([1,2].map(()=>request('/api/promo-codes/redeem',winner,'POST',{code:'QUOTA007'})))
  assert.ok((await Promise.all(repeated.map(r=>r.json()))).every(r=>r.alreadyRedeemed))
  assert.equal(store.promoCodes.list().codes[0].used,1)
  assert.equal((await request(`/api/admin/promo-codes/${code.id}/redemptions`,a)).status,403)
  const history=await(await request(`/api/admin/promo-codes/${code.id}/redemptions`,admin)).json();assert.equal(history.total,1);assert.equal(history.redemptions[0].email,winner.user.email)
  assert.equal((await request('/api/admin/promo-codes?page=-1',admin)).status,400)
  assert.equal((await request('/api/promo-codes/preview',c,'POST',{code:'UNKNOWN1'})).status,404)
  for(let i=0;i<19;i++)assert.equal((await request('/api/promo-codes/preview',c,'POST',{code:'UNKNOWN1'})).status,404)
  assert.equal((await request('/api/promo-codes/preview',c,'POST',{code:'UNKNOWN1'})).status,429)
  assert.equal(store.db.prepare('SELECT count(*) AS n FROM admin_events WHERE action LIKE ?').get('promo-code.%').n,1)
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));store.close()}
})
test('promo redemption receipts and quota survive database reopen',()=>{
 const directory=mkdtempSync(join(tmpdir(),'dua-promo-')),file=join(directory,'auth.sqlite');let store=createStore(file)
 try{
  const admin=login(store,'admin'),user=login(store),code=store.promoCodes.create(admin.user.id,{code:'PERSIST1',duration:'14d',quantity:1})
  const result=store.promoCodes.redeem(user.user.id,code.code)
  store.close();store=createStore(file)
  assert.equal(store.promoCodes.redeem(user.user.id,code.code).alreadyRedeemed,true)
  assert.equal(store.session(user.sessionToken).plusExpiresAt,result.expiresAt)
  assert.equal(store.promoCodes.list().codes[0].remaining,0)
  assert.equal(store.promoCodes.history(code.id).total,1)
 }finally{store.close();rmSync(directory,{recursive:true,force:true})}
})

test('new promo codes must contain exactly eight characters',()=>{
 const store=createStore(':memory:')
 try{
  const admin=login(store,'admin')
  for(const code of ['A'.repeat(7),'A'.repeat(9),'PLUS-123456789ABC'])assert.throws(()=>store.promoCodes.create(admin.user.id,{code,duration:'7d',quantity:1}),/INVALID_INPUT/)
  assert.equal(store.promoCodes.create(admin.user.id,{code:' duaplus7 ',duration:'7d',quantity:1}).code,'DUAPLUS7')
  for(let i=0;i<10;i++)assert.match(store.promoCodes.create(admin.user.id,{duration:'7d',quantity:1}).code,/^[A-F0-9]{8}$/)
  assert.equal(store.promoCodes.acceptsCode('NOT-ISSUED-LONG-CODE'),false)
 }finally{store.close()}
})
test('previously issued longer codes remain redeemable through the API',async()=>{
 const store=createStore(':memory:'),origin='http://localhost:5173',admin=login(store,'admin'),user=login(store)
 const code=store.promoCodes.create(admin.user.id,{duration:'7d',quantity:1}),legacy='PLUS-123456789ABC'
 store.db.prepare('UPDATE promo_codes SET code=? WHERE id=?').run(legacy,code.id)
 const server=createAuthServer({store,origin,provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=`http://127.0.0.1:${server.address().port}`
 const post=path=>fetch(base+path,{method:'POST',headers:{Origin:origin,Cookie:`datalab_session=${user.sessionToken}`,'Content-Type':'application/json'},body:JSON.stringify({code:legacy})})
 try{
  assert.equal((await post('/api/promo-codes/preview')).status,200)
  assert.equal((await post('/api/promo-codes/redeem')).status,200)
  assert.equal(store.promoCodes.list().codes[0].used,1)
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));store.close()}
})

test('deleting codes preserves granted Plus and redemption history, blocks reuse and requires admin',()=>{
 const store=createStore(':memory:')
 try{
  const admin=login(store,'admin'),user=login(store),other=login(store)
  const code=store.promoCodes.create(admin.user.id,{code:'DELETE01',duration:'7d',quantity:3},start)
  const receipt=store.promoCodes.redeem(user.user.id,code.code,start)
  assert.throws(()=>store.promoCodes.remove(other.user.id,code.id,{updatedAt:code.updatedAt}),/ADMIN_REQUIRED/)
  assert.throws(()=>store.promoCodes.remove(admin.user.id,code.id,{updatedAt:0}),/CONFLICT/)
  assert.deepEqual(store.promoCodes.remove(admin.user.id,code.id,{updatedAt:code.updatedAt},start+1),{deleted:true})
  assert.equal(store.promoCodes.list().total,0)
  assert.equal(store.promoCodes.history(code.id).total,1)
  assert.equal(store.db.prepare('SELECT plus_expires_at AS expiry FROM users WHERE id=?').get(user.user.id).expiry,receipt.expiresAt)
  for(const who of [user,other])assert.throws(()=>store.promoCodes.redeem(who.user.id,code.code,start+2),/CODE_UNAVAILABLE/)
  assert.throws(()=>store.promoCodes.preview(other.user.id,code.code,start+2),/CODE_UNAVAILABLE/)
  assert.throws(()=>store.promoCodes.create(admin.user.id,{code:code.code,duration:'7d',quantity:1}),/CODE_EXISTS/)
  assert.throws(()=>store.promoCodes.update(admin.user.id,code.id,{updatedAt:code.updatedAt,quantity:3,active:true}),/NOT_FOUND/)
 }finally{store.close()}
})

test('admin delete endpoint enforces permission, origin and version',async()=>{
 const store=createStore(':memory:'),origin='http://localhost:5173',admin=login(store,'admin'),user=login(store)
 const code=store.promoCodes.create(admin.user.id,{code:'DELETE02',duration:'7d',quantity:1})
 const server=createAuthServer({store,origin,provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const path=`http://127.0.0.1:${server.address().port}/api/admin/promo-codes/${code.id}`
 const remove=(who,source=origin,updatedAt=code.updatedAt)=>fetch(path,{method:'DELETE',headers:{Origin:source,Cookie:`datalab_session=${who.sessionToken}`,'Content-Type':'application/json'},body:JSON.stringify({updatedAt})})
 try{
  assert.equal((await remove(user)).status,403)
  assert.equal((await remove(admin,'https://other.test')).status,403)
  assert.equal((await remove(admin,origin,0)).status,409)
  assert.equal((await remove(admin)).status,200)
  assert.equal(store.promoCodes.list().total,0)
  assert.equal((await remove(admin)).status,404)
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));store.close()}
})

test('Pro gifts upgrade Plus, extend Pro once and restore existing Plus after expiry',()=>{
 const store=createStore(':memory:')
 try{
  const admin=login(store,'admin'),user=login(store,'plus'),now=Date.now()
  const code=store.promoCodes.create(admin.user.id,{code:'PROGIFT1',rewardType:'pro',duration:'7d',quantity:3},now)
  assert.equal(store.promoCodes.preview(user.user.id,code.code,now).rewardLabel,'Pro')
  const receipt=store.promoCodes.redeem(user.user.id,code.code,now)
  assert.equal(store.db.prepare('SELECT role FROM users WHERE id=?').get(user.user.id).role,'student')
  assert.equal(store.promoCodes.redeem(user.user.id,code.code,now+1).expiresAt,receipt.expiresAt)
  const second=store.promoCodes.create(admin.user.id,{code:'PROGIFT2',rewardType:'pro',duration:'7d',quantity:1},now)
  const extension=store.promoCodes.redeem(user.user.id,second.code,now+100)
  assert.equal(extension.expiresAt,receipt.expiresAt+7*86400000)
  store.expireProMemberships(extension.expiresAt+1)
  assert.equal(store.db.prepare('SELECT role,plus_expires_at FROM users WHERE id=?').get(user.user.id).role,'plus')
 }finally{store.close()}
})
test('course gift grants only one course without upgrading the account and expires independently',()=>{
 const store=createStore(':memory:')
 try{
  const admin=login(store,'admin'),user=login(store),now=Date.now(),course='practice/sql-product'
  const code=store.promoCodes.create(admin.user.id,{code:'CLASS001',rewardType:'course',courseId:course,duration:'14d',quantity:1},now)
  const preview=store.promoCodes.preview(user.user.id,code.code,now)
  assert.equal(preview.courseId,course);assert.equal(store.hasCourseAccess(user.user,course),false)
  store.promoCodes.redeem(user.user.id,code.code,now)
  assert.equal(store.db.prepare('SELECT role FROM users WHERE id=?').get(user.user.id).role,'guest')
  assert.equal(store.hasCourseAccess(user.user,course),true)
  assert.equal(store.hasCourseAccess(user.user,'practice/sql-marketing'),false)
  assert.equal(store.hasAnyCourseAccess(user.user.id),true)
  assert.equal(store.enrollments(user.user.id).find(e=>e.course===course).giftAccess,true)
  store.db.prepare('UPDATE promo_course_grants SET expires_at=? WHERE user_id=?').run(now-1,user.user.id)
  assert.equal(store.hasCourseAccess(user.user,course),false)
  assert.equal(store.enrollments(user.user.id).some(e=>e.course===course),false)
 }finally{store.close()}
})
test('gift deadline is rechecked on redemption without consuming quota and legacy codes remain Plus',()=>{
 const store=createStore(':memory:')
 try{
  const admin=login(store,'admin'),user=login(store),now=Date.now()
  const code=store.promoCodes.create(admin.user.id,{code:'DEADLINE',rewardType:'pro',duration:'1m',quantity:1,validUntil:now+1000},now)
  assert.equal(store.promoCodes.preview(user.user.id,code.code,now).validUntil,now+1000)
  assert.throws(()=>store.promoCodes.redeem(user.user.id,code.code,now+1000),/CODE_UNAVAILABLE/)
  assert.equal(store.promoCodes.list().codes.find(c=>c.id===code.id).used,0)
  assert.throws(()=>store.promoCodes.create(admin.user.id,{code:'BADCLASS',rewardType:'course',courseId:'classes/nonexistent',duration:'7d',quantity:1}),/INVALID_INPUT/)
  const old=store.promoCodes.create(admin.user.id,{code:'OLDPLUS1',duration:'7d',quantity:1})
  assert.equal(old.rewardType,'plus')
 }finally{store.close()}
})
test('course grants survive deleting the code, stack and preserve existing approved enrollments',()=>{
 const store=createStore(':memory:')
 try{
  const admin=login(store,'admin'),user=login(store),now=Date.now(),course='theory/sql'
  store.db.prepare("INSERT INTO course_enrollments(user_id,course,enrolled_at,status) VALUES(?,?,?,'approved')").run(user.user.id,course,now)
  const make=code=>store.promoCodes.create(admin.user.id,{code,rewardType:'course',courseId:course,duration:'7d',quantity:1},now)
  const a=make('COURSE01'),b=make('COURSE02')
  const first=store.promoCodes.redeem(user.user.id,a.code,now),second=store.promoCodes.redeem(user.user.id,b.code,now+1)
  assert.equal(second.expiresAt,first.expiresAt+7*86400000)
  store.promoCodes.remove(admin.user.id,a.id,{updatedAt:a.updatedAt},now+2)
  assert.equal(store.hasCourseAccess(user.user,course),true)
  store.db.prepare('UPDATE promo_course_grants SET expires_at=? WHERE user_id=?').run(now-1,user.user.id)
  assert.equal(store.hasCourseAccess(user.user,course),true)
  assert.equal(store.enrollments(user.user.id).find(e=>e.course===course).status,'approved')
 }finally{store.close()}
})
test('gifted course authorizes HTTP content and progress only until its own expiry',async()=>{
 const store=createStore(':memory:'),origin='http://localhost:5173',admin=login(store,'admin'),user=login(store),course='elearning/power-bi'
 const server=createAuthServer({store,origin,provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=`http://127.0.0.1:${server.address().port}`
 const call=(path,body)=>fetch(base+path,{method:body?'POST':'GET',headers:{Cookie:`datalab_session=${user.sessionToken}`,Origin:origin,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})
 try{
  const code=store.promoCodes.create(admin.user.id,{code:'ELCLASS1',rewardType:'course',courseId:course,duration:'7d',quantity:1})
  assert.equal((await call('/api/elearning/courses/power-bi')).status,403)
  assert.equal((await call('/api/promo-codes/redeem',{code:code.code})).status,200)
  assert.equal((await call('/api/elearning/courses/power-bi')).status,200)
  assert.equal((await call('/api/auth/access',{action:'run-example',course})).status,200)
  assert.equal((await call('/api/auth/access',{action:'view-answer',course})).status,403)
  assert.equal((await call('/api/auth/access',{action:'view-answer',course:'practice/sql-product'})).status,403)
  const enrolled=await(await call('/api/learning/enrollments')).json()
  assert.equal(enrolled.enrollments.find(e=>e.course===course).giftAccess,true)
  store.db.prepare('UPDATE promo_course_grants SET expires_at=? WHERE user_id=?').run(Date.now()-1,user.user.id)
  assert.equal((await call('/api/elearning/courses/power-bi')).status,403)
  assert.equal((await call('/api/auth/access',{action:'view-answer',course})).status,403)
 }finally{await new Promise(resolve=>server.close(resolve));store.close()}
})
test('upgrading a database with old Plus codes preserves redemption history and defaults the reward',()=>{
 const directory=mkdtempSync(join(tmpdir(),'promo-upgrade-')),path=join(directory,'auth.sqlite')
 let store=createStore(path)
 try{
  const admin=login(store,'admin'),user=login(store),now=Date.now()
  store.promoCodes.create(admin.user.id,{code:'LEGACY01',duration:'7d',quantity:2},now)
  store.promoCodes.redeem(user.user.id,'LEGACY01',now)
  for(const column of ['reward_type','course_id','valid_until'])store.db.exec(`ALTER TABLE promo_codes DROP COLUMN ${column}`)
  store.close();store=createStore(path)
  const code=store.promoCodes.list().codes[0]
  assert.equal(code.rewardType,'plus');assert.equal(code.rewardLabel,'Plus');assert.equal(code.used,1)
  assert.equal(store.promoCodes.redeem(user.user.id,'LEGACY01',now+1).alreadyRedeemed,true)
  assert.equal(store.promoCodes.history(code.id).total,1)
 }finally{store.close();rmSync(directory,{recursive:true,force:true})}
})

test('course gifts count as approved participants and appear in rosters without duplicates',()=>{
 const store=createStore(':memory:')
 try{
  const admin=login(store,'admin'),gifted=login(store),enrolled=login(store),pending=login(store),now=Date.now(),course='theory/sql'
  const count=()=>store.enrollmentCounts().find(row=>row.course===course)
  const community=()=>store.publicCourseCommunity().find(row=>row.id===course)
  store.db.prepare("INSERT INTO course_enrollments(user_id,course,enrolled_at,status) VALUES(?,?,?,'approved')").run(enrolled.user.id,course,now)
  store.db.prepare("INSERT INTO course_enrollments(user_id,course,enrolled_at,status) VALUES(?,?,?,'pending')").run(pending.user.id,course,now)
  store.db.prepare('UPDATE users SET image=? WHERE id=?').run('https://example.com/gifted.png',gifted.user.id)
  const code=store.promoCodes.create(admin.user.id,{code:'COUNT001',rewardType:'course',courseId:course,duration:'7d',quantity:3},now)
  for(const user of [gifted,enrolled,pending])store.promoCodes.redeem(user.user.id,code.code,now)
  store.promoCodes.redeem(gifted.user.id,code.code,now+1)
  assert.equal(count().count,3);assert.equal(count().approved,3);assert.equal(count().pending,0)
  assert.equal(community().participantCount,3)
  assert.ok(community().participantAvatars.includes('https://example.com/gifted.png'))
  assert.equal(store.enrolledLearners(course,'',1,'approved').total,3)
  assert.equal(store.enrolledLearners(course,gifted.user.email).total,1)
  assert.equal(store.enrolledLearners(course,'',2).learners.length,0)
  store.promoCodes.remove(admin.user.id,code.id,{updatedAt:code.updatedAt},now+2)
  assert.equal(community().participantCount,3)
  store.db.prepare('UPDATE promo_course_grants SET expires_at=?').run(now-1)
  assert.equal(count().count,2);assert.equal(count().approved,1);assert.equal(count().pending,1)
  assert.equal(community().participantCount,1)
  assert.equal(store.enrolledLearners(course,'',1,'approved').total,1)
  assert.equal(store.enrolledLearners(course,gifted.user.email).total,0)
 }finally{store.close()}
})
