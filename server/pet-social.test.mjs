import {test} from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {EventEmitter} from 'node:events'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore,publicMemberId} from './store.mjs'
import {createPetRoom} from './pet-room.mjs'
import {createPetSocial} from './pet-social.mjs'
import {createAuthServer} from './auth.mjs'
function fixture(path=':memory:'){
 const s=createStore(path);let clock=1794150000000
 const room=createPetRoom(s.db,{now:()=>clock}),notifications=[]
 const social=createPetSocial(s.db,{resolvePeer:room.resolvePeer,notify:ids=>notifications.push(ids),now:()=>clock})
 const login=name=>s.signIn({sub:name,email:`${name}@social.test`,name,email_verified:true},86400000)
 const a=login('Alice'),b=login('Bob'),c=login('Carol')
 for(const p of [a,b,c])s.db.prepare('INSERT OR REPLACE INTO learning_companions VALUES(?,?)').run(p.user.id,JSON.stringify({species:'cat',name:'Bé Dứa'}))
 const visits=new Map()
 for(const p of [a,b,c]){const visitId=randomUUID();room.join(p.user,{visitId});visits.set(p.user.id,visitId)}
 const meet=(one=a,two=b)=>social.meet(one.user,{playerId:room.snapshot(two.user).selfId}).contact
 return {s,room,social,notifications,a,b,c,visits,meet,tick:(n=1000)=>clock+=n,close(){room.close();s.close()}}
}
test('only people currently sharing the pet room can establish a contact, with opaque identity',()=>{
 const f=fixture();try{
  const peer=f.meet();assert.match(peer.id,/^[a-f0-9]{32}$/);assert.equal(peer.name,'Bob');assert.equal(peer.friendStatus,'none')
  const serialized=JSON.stringify(f.social.list(f.a.user));assert.ok(!serialized.includes(f.b.user.id));assert.ok(!serialized.includes(f.b.user.email))
  assert.throws(()=>f.social.meet(f.a.user,{playerId:f.room.snapshot(f.a.user).selfId}),e=>e.status===404)
  assert.throws(()=>f.social.meet(f.a.user,{playerId:'unknown'}),e=>e.status===404)
  f.room.leave(f.b.user,{visitId:f.visits.get(f.b.user.id)})
  assert.throws(()=>f.meet(),e=>e.status===404)
  // Already introduced contacts can continue chatting after leaving the cafe.
  assert.equal(f.social.send(f.a.user,peer.id,{requestId:randomUUID(),text:'Hẹn gặp lại!'}).message.text,'Hẹn gặp lại!')
 }finally{f.close()}
})
test('friend requests are persistent, recipient-approved, idempotent and can be canceled/declined/removed',()=>{
 const f=fixture();try{
  const b=f.meet(),a=f.meet(f.b,f.a)
  assert.equal(f.social.friend(f.a.user,b.id,{action:'request'}).contact.friendStatus,'outgoing')
  assert.equal(f.social.friend(f.a.user,b.id,{action:'request'}).contact.friendStatus,'outgoing')
  assert.equal(f.social.list(f.b.user).incomingRequests,1)
  assert.throws(()=>f.social.friend(f.a.user,b.id,{action:'accept'}),e=>e.status===409)
  assert.throws(()=>f.social.friend(f.b.user,a.id,{action:'request'}),e=>e.status===409)
  assert.equal(f.social.friend(f.b.user,a.id,{action:'accept'}).contact.friendStatus,'friends')
  assert.equal(f.social.friend(f.b.user,a.id,{action:'accept'}).contact.friendStatus,'friends')
  assert.equal(f.social.list(f.a.user).contacts[0].friendStatus,'friends')
  f.social.friend(f.a.user,b.id,{action:'remove'});f.tick(31000)
  f.social.friend(f.a.user,b.id,{action:'request'});f.social.friend(f.a.user,b.id,{action:'cancel'});f.tick(31000)
  f.social.friend(f.a.user,b.id,{action:'request'});f.social.friend(f.b.user,a.id,{action:'decline'})
  assert.equal(f.social.list(f.b.user).incomingRequests,0)
  assert.throws(()=>f.social.friend(f.a.user,b.id,{action:'request'}),e=>e.status===429)
 }finally{f.close()}
})
test('follows are directional, independent of friendship and removed on block',()=>{
 const f=fixture();try{
  const bob=f.meet(),alice=f.meet(f.b,f.a)
  assert.throws(()=>f.social.follow(f.c.user,bob.id,{following:true}),{status:404})
  assert.equal(f.social.follow(f.a.user,bob.id,{following:true}).contact.following,true)
  assert.equal(f.social.follow(f.a.user,bob.id,{following:true}).contact.friendStatus,'none')
  assert.equal(f.social.list(f.b.user).contacts[0].followsMe,true)
  assert.equal(f.social.list(f.b.user).contacts[0].following,false)
  assert.equal(f.social.follow(f.a.user,bob.id,{following:false}).contact.following,false)
  f.social.follow(f.a.user,bob.id,{following:true})
  f.social.follow(f.b.user,alice.id,{following:true})
  f.social.block(f.b.user,alice.id,{blocked:true})
  assert.deepEqual(f.social.list(f.b.user).contacts.map(({following,followsMe})=>[following,followsMe]),[[false,false]])
  assert.throws(()=>f.social.follow(f.a.user,bob.id,{following:true}),{status:403})
 }finally{f.close()}
})
test('DM delivery is isolated from third parties and supports idempotent retries and accurate unread/read state',()=>{
 const f=fixture();try{
  const b=f.meet(),a=f.meet(f.b,f.a),requestId=randomUUID(),first=f.social.send(f.a.user,b.id,{requestId,text:'Riêng hai chúng mình <img src=x>'})
  assert.equal(first.message.mine,true);assert.equal(first.alreadySent,false)
  const replay=f.social.send(f.a.user,b.id,{requestId,text:first.message.text});assert.equal(replay.message.id,first.message.id);assert.equal(replay.alreadySent,true)
  assert.throws(()=>f.social.send(f.a.user,b.id,{requestId,text:'Thay nội dung'}),e=>e.status===409)
  assert.equal(f.social.list(f.b.user).unread,1);assert.equal(f.social.list(f.a.user).unread,0)
  const thread=f.social.messages(f.b.user,a.id,new URLSearchParams());assert.equal(thread.messages[0].mine,false);assert.equal('requestId'in thread.messages[0],false)
  assert.throws(()=>f.social.messages(f.c.user,b.id,new URLSearchParams()),e=>e.status===404)
  assert.throws(()=>f.social.read(f.c.user,b.id,{lastId:first.message.id}),e=>e.status===404)
  f.social.read(f.b.user,a.id,{lastId:first.message.id});assert.equal(f.social.list(f.b.user).unread,0)
  assert.equal(f.s.db.prepare('SELECT COUNT(*) AS n FROM pet_room_messages').get().n,0)
  assert.equal(f.s.db.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE name='inbox_messages'").get().n,0)
  assert.ok(f.notifications.every(ids=>!ids.includes(f.c.user.id)))
 }finally{f.close()}
})
test('sender request IDs cannot be reused across peers, and read cursors must belong to the thread',()=>{
 const f=fixture();try{
  const b=f.meet(),c=f.meet(f.a,f.c),requestId=randomUUID(),first=f.social.send(f.a.user,b.id,{requestId,text:'Hello'})
  f.tick();assert.throws(()=>f.social.send(f.a.user,c.id,{requestId,text:'Hello'}),e=>e.status===409)
  assert.throws(()=>f.social.read(f.a.user,c.id,{lastId:first.message.id}),e=>e.status===400)
  assert.throws(()=>f.social.messages(f.a.user,b.id,new URLSearchParams('after=1&before=3')),e=>e.status===400)
  assert.throws(()=>f.social.messages(f.a.user,b.id,new URLSearchParams('after=NaN')),e=>e.status===400)
 }finally{f.close()}
})
test('blocking prevents friendship and messages both ways; unblocking never silently restores friendship',()=>{
 const f=fixture();try{
  const b=f.meet(),a=f.meet(f.b,f.a)
  f.social.friend(f.a.user,b.id,{action:'request'});f.social.friend(f.b.user,a.id,{action:'accept'})
  const before=f.social.send(f.a.user,b.id,{requestId:randomUUID(),text:'Before block'})
  f.social.block(f.b.user,a.id,{blocked:true});assert.equal(f.social.list(f.b.user).contacts[0].blockedByMe,true)
  for(const [one,other] of [[f.a,b],[f.b,a]]){
   assert.throws(()=>f.social.send(one.user,other.id,{requestId:randomUUID(),text:'Blocked'}),e=>e.status===403)
   assert.throws(()=>f.social.friend(one.user,other.id,{action:'request'}),e=>e.status===403)
  }
  assert.equal(f.social.messages(f.b.user,a.id,new URLSearchParams()).messages[0].id,before.message.id)
  assert.equal(f.social.list(f.a.user).contacts[0].blockedByMe,false)
  f.social.block(f.b.user,a.id,{blocked:false});assert.equal(f.social.list(f.b.user).contacts[0].friendStatus,'none')
 }finally{f.close()}
})
test('history uses bounded ordered pages and incremental cursors; invalid bodies and rapid sends are rejected',()=>{
 const f=fixture();try{
  const b=f.meet()
  for(const text of ['', 'x'.repeat(1001),'bad\u0000text'])assert.throws(()=>f.social.send(f.a.user,b.id,{requestId:randomUUID(),text}),e=>e.status===400)
  assert.throws(()=>f.social.send(f.a.user,b.id,{requestId:'bad',text:'Hello'}),e=>e.status===400)
  const first=f.social.send(f.a.user,b.id,{requestId:randomUUID(),text:'First'})
  assert.throws(()=>f.social.send(f.a.user,b.id,{requestId:randomUUID(),text:'Too fast'}),e=>e.status===429)
  for(let i=0;i<54;i++){f.tick(2000);f.social.send(f.a.user,b.id,{requestId:randomUUID(),text:`Message ${i}`})}
  const page=f.social.messages(f.a.user,b.id,new URLSearchParams());assert.equal(page.messages.length,50);assert.equal(page.hasMore,true)
  const old=f.social.messages(f.a.user,b.id,new URLSearchParams(`before=${page.messages[0].id}`));assert.equal(old.messages.length,5);assert.equal(old.messages[0].id,first.message.id)
  const delta=f.social.messages(f.a.user,b.id,new URLSearchParams(`after=${page.messages.at(-2).id}`));assert.equal(delta.messages.length,1)
 }finally{f.close()}
})
test('contact graph, friendship, message history and read positions survive restart without changing wallets',()=>{
 const dir=mkdtempSync(join(tmpdir(),'pet-social-')),path=join(dir,'auth.sqlite');let f=fixture(path)
 try{
  const b=f.meet(),a=f.meet(f.b,f.a),aId=f.a.user.id,bId=f.b.user.id
  f.social.friend(f.a.user,b.id,{action:'request'});f.social.friend(f.b.user,a.id,{action:'accept'})
  const message=f.social.send(f.a.user,b.id,{requestId:randomUUID(),text:'Bền vững'})
  f.social.read(f.b.user,a.id,{lastId:message.message.id})
  const wallets=JSON.stringify(f.s.db.prepare('SELECT * FROM gardens ORDER BY user_id').all())
  f.close();const s=createStore(path),social=createPetSocial(s.db,{resolvePeer:()=>{throw Error('Not needed')}})
  try{assert.equal(social.list({id:aId}).contacts[0].friendStatus,'friends');assert.equal(social.list({id:bId}).unread,0);assert.equal(social.messages({id:aId},b.id,new URLSearchParams()).messages[0].text,'Bền vững');assert.equal(JSON.stringify(s.db.prepare('SELECT * FROM gardens ORDER BY user_id').all()),wallets)}finally{s.close()}
 }finally{rmSync(dir,{recursive:true,force:true})}
})
test('a notification failure never rolls back or duplicates a committed direct message',()=>{
 const f=fixture();try{
  const b=f.meet(),social=createPetSocial(f.s.db,{resolvePeer:f.room.resolvePeer,notify:()=>{throw Error('Disconnected')}}),body={requestId:randomUUID(),text:'Still sent'}
  assert.equal(social.send(f.a.user,b.id,body).alreadySent,false)
  assert.equal(social.send(f.a.user,b.id,body).alreadySent,true)
 }finally{f.close()}
})
test('HTTP requires sessions, same-origin writes and actual co-presence; third-party access is forbidden',async()=>{
 const f=fixture(),origin='http://localhost',server=createAuthServer({store:f.s,origin,provider:{}})
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`
 const call=(path,u,body,site=origin)=>fetch(base+'/api/pet-social'+path,{method:body===undefined?'GET':'POST',headers:{...(u?{Cookie:`datalab_session=${u.sessionToken}`}:{ }),...(body===undefined?{}:{Origin:site,'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)})})
 try{
  assert.equal((await call('')).status,401)
  assert.equal((await call('/meet',f.a,{playerId:'unknown'},'https://attacker.test')).status,403)
  assert.equal((await call('/meet',f.a,{playerId:f.room.snapshot(f.b.user).selfId})).status,409,'fixture leases belong to a different live room')
  const join=async u=>{const r=await fetch(base+'/api/pet-room/join',{method:'POST',headers:{Origin:origin,Cookie:`datalab_session=${u.sessionToken}`,'Content-Type':'application/json'},body:JSON.stringify({visitId:randomUUID()})});assert.equal(r.status,200);return r.json()}
  const snapshots=await Promise.all([f.a,f.b,f.c].map(join))
  const meet=await call('/meet',f.a,{playerId:snapshots[1].selfId});assert.equal(meet.status,200);const peer=(await meet.json()).contact
  const send=await call(`/${peer.id}/messages`,f.a,{text:'Private HTTP',requestId:randomUUID()});assert.equal(send.status,200)
  assert.equal((await call(`/${peer.id}/messages`,f.c)).status,404)
  assert.equal((await call(`/${peer.id}/messages`,f.a)).status,200)
  f.s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(f.b.user.id)
  assert.equal((await call('',f.b)).status,401)
  assert.equal((await call(`/${peer.id}/messages`,f.a)).status,404)
 }finally{await new Promise(r=>server.close(r));f.close()}
})
test('contact pagination remains bounded while unread and invitation totals cover every page',()=>{
 const f=fixture();try{
  f.s.db.prepare('INSERT INTO pet_social_profiles VALUES(?,?)').run(f.a.user.id,publicMemberId(f.a.user.id))
  const peers=[]
  for(let i=0;i<105;i++){
   const p=f.s.signIn({sub:`Page${i}`,email:`p${i}@social.test`,name:`Page ${i}`,email_verified:true},86400000).user
   const ids=[f.a.user.id,p.id].sort();peers.push(p)
   f.s.db.prepare("INSERT INTO pet_social_profiles VALUES(?,?)").run(p.id,publicMemberId(p.id))
   f.s.db.prepare("INSERT INTO pet_social_links VALUES(?,?,'pending',?,1,1,1)").run(...ids,p.id)
   f.s.db.prepare('INSERT INTO pet_social_messages(low_id,high_id,sender_id,recipient_id,request_id,text,at) VALUES(?,?,?,?,?,?,?)').run(...ids,p.id,f.a.user.id,randomUUID(),'Unread',i+1)
  }
  const first=f.social.list(f.a.user),second=f.social.list(f.a.user,new URLSearchParams('offset=100'))
  assert.equal(first.contacts.length,100);assert.equal(first.hasMore,true);assert.equal(first.unread,105);assert.equal(first.incomingRequests,105)
  assert.equal(second.contacts.length,5);assert.equal(second.hasMore,false);assert.equal(second.unread,105)
  assert.equal(new Set([...first.contacts,...second.contacts].map(c=>c.id)).size,105)
  f.s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(peers[0].id)
  assert.equal(f.social.status(f.a.user).unread,104);assert.equal(f.social.status(f.a.user).incomingRequests,104)
  assert.throws(()=>f.social.list(f.a.user,new URLSearchParams('offset=-1')),e=>e.status===400)
 }finally{f.close()}
})
test('a failed message insert rolls back fully and can retry the same request ID',()=>{
 const f=fixture();try{
  const b=f.meet(),body={requestId:randomUUID(),text:'Atomic retry'},before=f.s.db.prepare('SELECT updated_at FROM pet_social_links').get().updated_at
  f.s.db.exec("CREATE TRIGGER fail_social_insert BEFORE INSERT ON pet_social_messages BEGIN SELECT RAISE(ABORT,'simulated write failure');END")
  assert.throws(()=>f.social.send(f.a.user,b.id,body),/simulated write failure/)
  assert.equal(f.s.db.prepare('SELECT COUNT(*) AS n FROM pet_social_messages').get().n,0)
  assert.equal(f.s.db.prepare('SELECT updated_at FROM pet_social_links').get().updated_at,before)
  f.s.db.exec('DROP TRIGGER fail_social_insert')
  assert.equal(f.social.send(f.a.user,b.id,body).alreadySent,false)
 }finally{f.close()}
})
