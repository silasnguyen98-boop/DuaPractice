import {test,mock,after} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {threadsPost,missionStartsAt,missionEndsAt,missionReopensAt} from './community-missions.mjs'
import {createAuthServer} from './auth.mjs'
mock.method(Date,'now',()=>Date.parse('2026-10-24T12:00:00+07:00'))
after(()=>mock.restoreAll())
const login=(s,id)=>s.signIn({sub:id,email:`${id}@example.test`,name:id,email_verified:true},86400000)
const link=id=>`https://www.threads.net/@learner/post/${id}?x=1`
test('Threads validation canonicalizes domains and rejects spoofed hosts and non-post links',()=>{
 assert.equal(threadsPost(link('abc')),'https://www.threads.com/@learner/post/abc')
 for(const host of ['threads.com','www.threads.com','threads.net','www.threads.net'])assert.equal(threadsPost(` https://${host}/share/BAQ8M_test-12/?xmt=tracking#fragment `),'https://www.threads.com/share/BAQ8M_test-12')
 assert.equal(threadsPost('https://threads.com/share/BAQ8M=='),'https://www.threads.com/share/BAQ8M==')
 for(const url of ['https://threads.com.evil.test/@u/post/a','http://threads.com/@u/post/a','https://threads.com/@u','javascript:alert(1)','https://user@threads.com/@u/post/a','https://threads.com/share/','https://threads.com/share/a/extra','https://threads.com.evil.test/share/a','https://threads.com:8443/share/a','https://user@threads.com/share/a','https://threads.com/share/a%2fb','https://threads.com/share/a.b'])assert.throws(()=>threadsPost(url),/INVALID_LINK/)
})
test('mission reviews are idempotent, reject stale submissions, grant 30 days and expire without downgrading Pro',()=>{
 const s=createStore(':memory:')
 try{
 const a=login(s,'admin'),u=login(s,'learner'),other=login(s,'other');s.setRole(a.user.email,'admin')
 const now=Date.now(),claim=s.communityMissions.submit(u.user.id,link('first'),now)
 assert.equal(s.communityMissions.view(u.user.id).remaining,149)
 assert.throws(()=>s.communityMissions.submit(other.user.id,link('first')),/DUPLICATE_LINK/)
 assert.throws(()=>s.communityMissions.review(other.user.id,u.user.id,'approved',now),/ADMIN_REQUIRED/)
 s.communityMissions.review(a.user.id,u.user.id,'rejected',claim.requestedAt,'Cần công khai quà tặng',now)
 assert.equal(s.communityMissions.view(u.user.id).remaining,150)
 const revised=s.communityMissions.submit(u.user.id,link('second'),now)
 assert.ok(revised.requestedAt>claim.requestedAt)
 assert.throws(()=>s.communityMissions.review(a.user.id,u.user.id,'approved',claim.requestedAt),/STALE_REVIEW/)
 const approved=s.communityMissions.review(a.user.id,u.user.id,'approved',revised.requestedAt,'',now)
 assert.equal(approved.expiresAt,now+30*86400000)
 const publicView=s.communityMissions.view()
 assert.equal(publicView.recipientCount,1)
 assert.deepEqual(Object.keys(publicView.recipients[0]).sort(),['image','name','receivedAt'])
 assert.equal(publicView.recipients[0].name,'learner')
 assert.equal(publicView.recipients[0].receivedAt,now)
 const adminEntry=s.communityMissions.list('approved').claims[0]
 assert.equal(adminEntry.email,u.user.email)
 assert.equal(adminEntry.expiresAt,approved.expiresAt)
 assert.equal(adminEntry.reviewedAt,now)
 assert.equal(s.session(u.sessionToken).role,'plus')
 s.communityMissions.review(a.user.id,u.user.id,'approved',revised.requestedAt,'',now+1000)
 assert.equal(s.communityMissions.view(u.user.id).claim.expiresAt,approved.expiresAt)
 s.expireProMemberships(approved.expiresAt)
 assert.equal(s.db.prepare('SELECT role FROM users WHERE id=?').get(u.user.id).role,'guest')
 // Rewarded people cannot earn a second grant after expiry.
 assert.equal(s.communityMissions.submit(u.user.id,link('third')).status,'approved')
 s.communityMissions.submit(other.user.id,link('fourth'))
 s.setRole(other.user.email,'student')
 const pending=s.communityMissions.view(other.user.id).claim
 s.communityMissions.review(a.user.id,other.user.id,'approved',pending.requestedAt)
 assert.equal(s.session(other.sessionToken).role,'student')
 }finally{s.close()}
})
test('quota is reserved at submission; permanent Plus and manual grants are preserved',()=>{
 const s=createStore(':memory:')
 try{
 const a=login(s,'admin');s.setRole(a.user.email,'admin')
 const users=Array.from({length:151},(_,i)=>login(s,`u${i}`))
 for(let i=0;i<150;i++)s.communityMissions.submit(users[i].user.id,link(`p${i}`))
 assert.equal(s.communityMissions.view().remaining,0)
 assert.throws(()=>s.communityMissions.submit(users[150].user.id,link('extra')),/SOLD_OUT/)
 const u=users[0],c=s.communityMissions.view(u.user.id).claim
 s.setRole(u.user.email,'plus')
 s.communityMissions.review(a.user.id,u.user.id,'approved',c.requestedAt)
 assert.equal(s.db.prepare('SELECT plus_expires_at FROM users WHERE id=?').get(u.user.id).plus_expires_at,null)
 const v=users[1],vc=s.communityMissions.view(v.user.id).claim
 s.communityMissions.review(a.user.id,v.user.id,'approved',vc.requestedAt)
 s.setRole(v.user.email,'plus');s.expireProMemberships(Date.now()+31*86400000)
 assert.equal(s.db.prepare('SELECT role FROM users WHERE id=?').get(v.user.id).role,'plus')
 }finally{s.close()}
})
test('API requires sign-in, consent, same-origin writes and admin review permission',async()=>{
 const s=createStore(':memory:'),u=login(s,'learner'),a=login(s,'admin');s.setRole(a.user.email,'admin')
 const server=createAuthServer({origin:'http://localhost',store:s,provider:{},log:{error:console.error}})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}`
 const call=(path,method='GET',body,session=u,origin='http://localhost')=>fetch(base+path,{method,headers:{origin,cookie:session?`datalab_session=${session.sessionToken}`:'','content-type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})
 try{
 assert.equal((await call('/api/community-missions','GET',undefined,null)).status,200)
 assert.equal((await call('/api/community-missions','POST',{postUrl:link('api'),accepted:true},null)).status,401)
 assert.equal((await call('/api/community-missions','POST',{postUrl:link('api')})).status,400)
 assert.equal((await call('/api/community-missions','POST',{postUrl:link('api'),accepted:true},u,'http://evil.test')).status,403)
 const r=await call('/api/community-missions','POST',{postUrl:'https://threads.net/share/BAQ8M_api?xmt=tracking',accepted:true});assert.equal(r.status,200)
 const {claim}=await r.json()
 assert.equal(claim.postUrl,'https://www.threads.com/share/BAQ8M_api')
 assert.equal(s.communityMissions.list().claims[0].postUrl,claim.postUrl)
 const other=login(s,'share-duplicate')
 assert.equal((await call('/api/community-missions','POST',{postUrl:'https://www.threads.com/share/BAQ8M_api/',accepted:true},other)).status,400)
 assert.equal((await call('/api/admin/community-missions')).status,403)
 assert.equal((await call(`/api/admin/community-missions/${u.user.id}`,'PATCH',{status:'approved',requestedAt:claim.requestedAt},a)).status,200)
 assert.equal((await (await call('/api/community-missions')).json()).claim.status,'approved')
 assert.equal(s.listNotifications({userId:u.user.id}).items[0].title,'Nhiệm vụ cộng đồng đã được duyệt')
 }finally{await new Promise(resolve=>server.close(resolve));s.close()}
})

test('Threads campaign keeps its opening date and closes at the feedback event transition',()=>{
 const s=createStore(':memory:');try{
 const u=login(s,'dates'),v=login(s,'closing')
 assert.equal(s.communityMissions.view(null,missionStartsAt-1).status,'upcoming')
 assert.throws(()=>s.communityMissions.submit(u.user.id,link('early'),missionStartsAt-1),/NOT_STARTED/)
 assert.equal(s.communityMissions.submit(u.user.id,link('open'),missionStartsAt).status,'pending')
 assert.equal(s.communityMissions.view(null,missionEndsAt-1).status,'active')
 assert.throws(()=>s.communityMissions.submit(v.user.id,link('late'),missionEndsAt),/CAMPAIGN_ENDED/)
 assert.equal(s.communityMissions.view(null,missionEndsAt).status,'ended')
 }finally{s.close()}
})

test('Threads reopens with 150 total slots and preserves earlier approvals without a second grant',()=>{
 const s=createStore(':memory:')
 try{
  const a=login(s,'reopen-admin'),old=login(s,'previous-player'),fresh=login(s,'new-player');s.setRole(a.user.email,'admin')
  const claim=s.communityMissions.submit(old.user.id,link('previous'))
  const approved=s.communityMissions.review(a.user.id,old.user.id,'approved',claim.requestedAt)
  assert.equal(s.communityMissions.view(fresh.user.id,missionReopensAt).status,'active')
  assert.equal(s.communityMissions.view(fresh.user.id,missionReopensAt).endsAt,null)
  assert.equal(s.communityMissions.view(fresh.user.id,missionReopensAt).quantity,150)
  assert.equal(s.communityMissions.view(fresh.user.id,missionReopensAt).remaining,149)
  assert.equal(s.communityMissions.submit(old.user.id,link('again'),missionReopensAt).expiresAt,approved.expiresAt)
  assert.equal(s.communityMissions.submit(fresh.user.id,link('new'),missionReopensAt).status,'pending')
  assert.equal(s.communityMissions.view(null,missionReopensAt).remaining,148)
 }finally{s.close()}
})

test('expanded quota includes earlier pending/approved claims and public recipients are not truncated to ten',()=>{
 const s=createStore(':memory:')
 try{
  const a=login(s,'history-admin');s.setRole(a.user.email,'admin')
  for(let i=0;i<12;i++){
   const u=login(s,`history-${i}`),c=s.communityMissions.submit(u.user.id,link(`history_${i}`))
   s.communityMissions.review(a.user.id,u.user.id,'approved',c.requestedAt)
  }
  const pending=login(s,'history-pending');s.communityMissions.submit(pending.user.id,link('history_waiting'))
  const data=s.communityMissions.view(null,missionReopensAt)
  assert.equal(data.previousQuantity,100);assert.equal(data.addedQuantity,50);assert.equal(data.quantity,150)
  assert.equal(data.approvedCount,12);assert.equal(data.pendingCount,1);assert.equal(data.remaining,137)
  assert.equal(data.recipientCount,12);assert.equal(data.recipients.length,12)
  for(const recipient of data.recipients)assert.deepEqual(Object.keys(recipient).sort(),['image','name','receivedAt'])
 }finally{s.close()}
})

test('100 new slots are separate from prior rewards and pending posts; a previous recipient cannot claim twice',async()=>{
 const {missionNewRoundAt}=await import('./community-missions.mjs')
 const s=createStore(':memory:')
 try{
  const admin=login(s,'new-round-admin');s.setRole(admin.user.email,'admin')
  const old=login(s,'old-reward'),waiting=login(s,'old-waiting')
  const oldClaim=s.communityMissions.submit(old.user.id,link('old_reward'))
  const reward=s.communityMissions.review(admin.user.id,old.user.id,'approved',oldClaim.requestedAt)
  s.communityMissions.submit(waiting.user.id,link('old_pending'))
  const before=s.communityMissions.view(null,missionNewRoundAt)
  assert.equal(before.quantity,100);assert.equal(before.remaining,100);assert.equal(before.previousRecipientCount,1);assert.equal(before.previousRecipients[0].name,'old-reward')
  assert.equal(s.communityMissions.submit(old.user.id,link('again'),missionNewRoundAt).expiresAt,reward.expiresAt)
  const fresh=Array.from({length:101},(_,i)=>login(s,`new-round-${i}`))
  for(let i=0;i<100;i++)s.communityMissions.submit(fresh[i].user.id,link(`round_${i}`),missionNewRoundAt)
  assert.equal(s.communityMissions.view(null,missionNewRoundAt).remaining,0)
  assert.throws(()=>s.communityMissions.submit(fresh[100].user.id,link('overflow'),missionNewRoundAt),/SOLD_OUT/)
  const c=s.communityMissions.view(fresh[0].user.id,missionNewRoundAt).claim
  s.communityMissions.review(admin.user.id,fresh[0].user.id,'approved',c.requestedAt,'',missionNewRoundAt)
  const view=s.communityMissions.view(null,missionNewRoundAt)
  assert.equal(view.roundApprovedCount,1);assert.equal(view.roundPendingCount,99);assert.equal(view.previousRecipientCount,1);assert.equal(view.recipientCount,2)
  for(const p of view.previousRecipients)assert.deepEqual(Object.keys(p).sort(),['image','name','receivedAt'])
  s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(old.user.id)
  assert.equal(s.communityMissions.view(null,missionNewRoundAt).previousRecipientCount,0)
 }finally{s.close()}
})
