import {test,mock,after} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {threadsPost,missionStartsAt,missionEndsAt} from './community-missions.mjs'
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
 assert.equal(s.communityMissions.view(u.user.id).remaining,99)
 assert.throws(()=>s.communityMissions.submit(other.user.id,link('first')),/DUPLICATE_LINK/)
 assert.throws(()=>s.communityMissions.review(other.user.id,u.user.id,'approved',now),/ADMIN_REQUIRED/)
 s.communityMissions.review(a.user.id,u.user.id,'rejected',claim.requestedAt,'Cần công khai quà tặng',now)
 assert.equal(s.communityMissions.view(u.user.id).remaining,100)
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
 const users=Array.from({length:101},(_,i)=>login(s,`u${i}`))
 for(let i=0;i<100;i++)s.communityMissions.submit(users[i].user.id,link(`p${i}`))
 assert.equal(s.communityMissions.view().remaining,0)
 assert.throws(()=>s.communityMissions.submit(users[100].user.id,link('extra')),/SOLD_OUT/)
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
