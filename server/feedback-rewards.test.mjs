import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
import {createFeedbackRewards} from './feedback-rewards.mjs'
import {missionEndsAt,missionNewRoundAt} from './community-missions.mjs'
const day=86400000
const login=(s,id)=>s.signIn({sub:id,email:id+'@example.test',name:id,email_verified:true},86400000)
test('feedback grants 14 then 16 days exactly once, protects tiers and leaves Threads history separate',()=>{
 const s=createStore(':memory:'),rewards=createFeedbackRewards(s.db),now=Date.now()
 try{
  const a=login(s,'admin'),u=login(s,'feedback'),v=login(s,'new');s.setRole(a.user.email,'admin')
  assert.equal(s.communityMissions.view(null,missionEndsAt).status,'ended')
  assert.throws(()=>s.communityMissions.submit(v.user.id,'https://www.threads.com/@user/post/closed',missionEndsAt+1),/CAMPAIGN_ENDED/)
  assert.equal(rewards.list().entries.length,0)
  assert.equal(rewards.list('feedback@example.test').entries[0].baseAt,null)
  assert.throws(()=>rewards.grant(u.user.id,u.user.email,'base',true,'',now),/ADMIN_REQUIRED/)
  assert.throws(()=>rewards.grant(a.user.id,u.user.email,'base',false,'',now),/INVALID_REQUEST/)
  assert.throws(()=>rewards.grant(a.user.id,u.user.email,'bonus',true,'useful',now),/BASE_REQUIRED/)
  const first=rewards.grant(a.user.id,' FEEDBACK@EXAMPLE.TEST ','base',true,'Đã đối chiếu form',now)
  assert.deepEqual(s.communityMissions.view(u.user.id,now).feedback,{baseClaimed:true,bonusClaimed:false})
  assert.equal(first.expiresAt,now+14*day);assert.equal(first.role,'plus');assert.equal(first.bonusAt,null)
  const notices=s.db.prepare('SELECT COUNT(*) AS n FROM notifications').get().n
  assert.equal(rewards.grant(a.user.id,u.user.email,'base',true,'',now+1).alreadyGranted,true)
  assert.equal(rewards.list().entries[0].expiresAt,first.expiresAt)
  assert.equal(s.db.prepare('SELECT COUNT(*) AS n FROM notifications').get().n,notices)
  assert.throws(()=>rewards.grant(a.user.id,u.user.email,'bonus',true,'',now),/NOTE_REQUIRED/)
  const bonus=rewards.grant(a.user.id,u.user.email,'bonus',true,'Mô tả rõ lỗi trên mobile và đề xuất cách sửa',now)
  assert.deepEqual(s.communityMissions.view(u.user.id,now).feedback,{baseClaimed:true,bonusClaimed:true})
  assert.equal(bonus.expiresAt,now+30*day);assert.equal(bonus.bonusAt,now)
  assert.equal(rewards.grant(a.user.id,u.user.email,'bonus',true,'',now+2).expiresAt,bonus.expiresAt)
  assert.equal(s.db.prepare("SELECT COUNT(*) AS n FROM admin_events WHERE action LIKE 'feedback-reward.%'").get().n,2)
  assert.equal(s.communityMissions.list('approved').total,0)
  const timed=login(s,'timed');s.setRole(timed.user.email,'plus');s.db.prepare('UPDATE users SET plus_expires_at=? WHERE id=?').run(now+20*day,timed.user.id)
  assert.equal(rewards.grant(a.user.id,timed.user.email,'base',true,'',now).expiresAt,now+34*day)
  assert.equal(rewards.grant(a.user.id,timed.user.email,'bonus',true,'Đóng góp hữu ích',now).expiresAt,now+50*day)
  for(const role of ['plus','student','admin']){
   const target=login(s,'keep-'+role);s.setRole(target.user.email,role)
   const before=s.db.prepare('SELECT role,plus_expires_at,pro_expires_at FROM users WHERE id=?').get(target.user.id)
   rewards.grant(a.user.id,target.user.email,'base',true,'',now);rewards.grant(a.user.id,target.user.email,'bonus',true,'Đã xác nhận góp ý hữu ích',now)
   assert.deepEqual(s.db.prepare('SELECT role,plus_expires_at,pro_expires_at FROM users WHERE id=?').get(target.user.id),before)
  }
  s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(v.user.id)
  assert.throws(()=>rewards.grant(a.user.id,v.user.email,'base',true,'',now),/ACCOUNT_UNAVAILABLE/)
  assert.equal(rewards.list('new').entries[0].baseAt,null)
 }finally{s.close()}
})
test('feedback reward API is admin-only, checks origin and explicit form verification',async()=>{
 const s=createStore(':memory:'),a=login(s,'admin'),u=login(s,'learner');s.setRole(a.user.email,'admin')
 const server=createAuthServer({origin:'http://localhost',store:s,provider:{}})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}/api/admin/feedback-rewards`
 const call=(session,body,origin='http://localhost')=>fetch(base,{method:body?'POST':'GET',headers:{origin,cookie:session?'datalab_session='+session.sessionToken:'','Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})
 try{
  assert.equal((await call(null)).status,401);assert.equal((await call(u)).status,403)
  assert.equal((await call(a,{email:u.user.email,stage:'base',verified:true},'http://evil.test')).status,403)
  assert.equal((await call(a,{email:u.user.email,stage:'base',verified:false})).status,400)
  assert.equal((await call(a,{email:u.user.email,stage:'bonus',verified:true,note:'useful'})).status,400)
  assert.equal((await call(a,{email:u.user.email,stage:'base',verified:true})).status,200)
  assert.equal((await (await call(a)).json()).entries[0].email,u.user.email)
  const duplicate=await (await call(a,{email:u.user.email,stage:'base',verified:true})).json();assert.equal(duplicate.entry.alreadyGranted,true)
  const bonus=await call(a,{email:u.user.email,stage:'bonus',verified:true,note:'Mô tả chi tiết thao tác lỗi, có ví dụ và đề xuất cải thiện'});assert.equal(bonus.status,200)
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));s.close()}
})

test('world booth reopens feedback with a secret gift and preserves the Threads round',()=>{
 const s=createStore(':memory:')
 try{
  const events=s.worldEvents.list().events
  const feedback=events.find(e=>e.id==='feedback-experience-2026')
  assert.equal(feedback.title,'Góp ý trải nghiệm, nhận quà')
  assert.match(feedback.description,/quà bí mật/i)
  assert.doesNotMatch(feedback.description,/Plus/)
  const threads=events.find(e=>e.id==='threads-sharing-2026')
  assert.equal(threads.href,'/missions?tab=events&mission=threads');assert.equal(threads.endsAt,0)
  assert.equal(s.communityMissions.view(null,missionNewRoundAt+1).quantity,100)
 }finally{s.close()}
})
