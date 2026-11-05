import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createECDH,randomBytes} from 'node:crypto'
import {createStore} from './store.mjs'
import {createInbox} from './inbox.mjs'
import {createWorldChat} from './world-chat.mjs'
import {createPushNotifications,validatePushSubscription} from './push-notifications.mjs'
import {createAuthServer} from './auth.mjs'

function subscription(name='device') {
  const ecdh=createECDH('prime256v1');ecdh.generateKeys()
  return {endpoint:'https://fcm.googleapis.com/fcm/send/'+name,keys:{p256dh:ecdh.getPublicKey().toString('base64url'),auth:randomBytes(16).toString('base64url')}}
}
async function fixture(send=async()=>{}) {
  const store=createStore(':memory:');createInbox(store.db);createWorldChat(store.db)
  const accounts=['student','other','admin'].map(name=>store.signIn({sub:'push-'+name,email:name+'@push.test',name,email_verified:true},86400000))
  store.setRole(accounts[0].user.email,'student');store.setRole(accounts[2].user.email,'admin')
  let time=Date.now()
  const push=createPushNotifications({db:store.db,origin:'https://duaedu.net',send,now:()=>time,log:{error(){}}})
  const call=async(account,path,method='POST',body={},extra={})=>{
    let result
    await push.handle({request:{method,headers:{origin:'https://duaedu.net'}},response:{},url:new URL('https://duaedu.net/api/push'+path),user:account?store.session(account.sessionToken):null,sessionToken:account?.sessionToken,json:(_,status,data)=>{result={status,data}},readJson:async()=>body,...extra})
    return result
  }
  return {store,accounts,push,call,advance:ms=>{time+=ms},async close(){await push.close();store.close()}}
}
test('subscription rejects arbitrary HTTPS/HTTP targets, deceptive hosts and malformed keys',()=>{
  const good=subscription();assert.equal(validatePushSubscription(good).endpoint,good.endpoint)
  for(const endpoint of ['http://fcm.googleapis.com/a','https://127.0.0.1/a','https://fcm.googleapis.com.evil.test/a','https://fcm.googleapis.com:8443/a','https://user:pass@fcm.googleapis.com/a','https://fcm.googleapis.com/a#secret'])assert.throws(()=>validatePushSubscription({...good,endpoint}))
  assert.throws(()=>validatePushSubscription({...good,keys:{p256dh:'x',auth:'x'}}))
})
test('subscription permission, idempotency, ownership, key persistence and logout cascade',async()=>{
  const f=await fixture();try{
    const [a,b]=f.accounts,s=subscription()
    assert.equal((await f.call(null,'/subscription','POST',s)).status,401)
    assert.equal((await f.call(a,'/subscription','POST',s,{request:{method:'POST',headers:{origin:'https://evil.test'}}})).status,403)
    assert.equal((await f.call(a,'/subscription','POST',s)).status,201)
    assert.equal((await f.call(a,'/subscription','POST',s)).status,200)
    assert.equal(f.store.db.prepare('SELECT COUNT(*) AS n FROM push_subscriptions').get().n,1)
    assert.equal((await f.call(b,'/status','POST',{endpoint:s.endpoint})).data.enabled,false)
    await f.call(b,'/subscription','DELETE',{endpoint:s.endpoint})
    assert.equal((await f.call(a,'/status','POST',{endpoint:s.endpoint})).data.enabled,true)
    const key=(await f.call(a,'','GET')).data.publicKey
    const restarted=createPushNotifications({db:f.store.db,origin:'https://duaedu.net',send:async()=>{}})
    await restarted.close()
    assert.equal(f.store.db.prepare('SELECT public_key FROM push_settings').get().public_key,key)
    f.store.logout(a.sessionToken)
    assert.equal(f.store.db.prepare('SELECT COUNT(*) AS n FROM push_subscriptions').get().n,0)
  }finally{await f.close()}
})
test('new notifications target the correct audience, never replay old publications and do not duplicate on edits',async()=>{
  const delivered=[],f=await fixture(async(s,p)=>delivered.push({endpoint:s.endpoint,...JSON.parse(p)}))
  try{
    const old=f.store.saveNotification({title:'Old',body:'Old',link:'',audience:'all'});f.store.publishNotification(old)
    for(let i=0;i<3;i++)await f.call(f.accounts[i],'/subscription','POST',subscription('d'+i))
    await f.push.run();assert.equal(delivered.length,0)
    const id=f.store.saveNotification({title:'Pro only',body:'Important',link:'',audience:'pro'});f.store.publishNotification(id)
    f.store.publishNotification(id)
    await f.push.run();assert.deepEqual(delivered.map(x=>x.endpoint),['https://fcm.googleapis.com/fcm/send/d0'])
    assert.equal(delivered[0].url,'/?push=notifications')
    f.store.saveNotification({title:'Edited',body:'Edited',link:'',audience:'pro'},id)
    await f.push.run();assert.equal(delivered.length,1)
    const personal='personal-push'
    f.store.db.prepare("INSERT INTO notifications(id,title,body,link,cta_label,audience,recipient_user_id,published_at,created_at,updated_at) VALUES(?,?,?,'','Xem','all',?,?,?,?)").run(personal,'Personal','Body',f.accounts[1].user.id,Date.now(),Date.now(),Date.now())
    await f.push.run();assert.equal(delivered.at(-1).endpoint,'https://fcm.googleapis.com/fcm/send/d1')
  }finally{await f.close()}
})
test('badges and rewards stay in the feed without enqueueing or delivering push',async()=>{
  const sent=[],f=await fixture(async(s,p)=>sent.push(JSON.parse(p)))
  try{
    const [a]=f.accounts
    await f.call(a,'/subscription','POST',subscription('quiet'))
    const ids=[]
    for(const value of [
      {title:'Huy hiệu mới',link:'/profile#badges',ctaLabel:'Xem huy hiệu'},
      {title:'Quà Top 1',link:'/shop',ctaLabel:'Nhận quà'},
    ]){
      const id=f.store.saveNotification({...value,body:'Chúc mừng',audience:'all'})
      f.store.publishNotification(id);ids.push(id)
    }
    assert.equal(f.store.db.prepare('SELECT COUNT(*) AS n FROM push_outbox').get().n,0)
    // Simulate already-queued jobs from the previous version.
    const sub=f.store.db.prepare('SELECT id FROM push_subscriptions').get()
    for(const id of ids)f.store.db.prepare("INSERT INTO push_outbox(subscription_id,kind,event_id,created_at) VALUES(?,'notification',?,?)").run(sub.id,id,Date.now())
    await f.push.run();assert.equal(sent.length,0)
    assert.equal(f.store.db.prepare('SELECT COUNT(*) AS n FROM notifications WHERE id IN (?,?) AND published_at IS NOT NULL').get(...ids).n,2)
    const important=f.store.saveNotification({title:'Lịch học thay đổi',body:'Lịch mới',link:'',audience:'all'})
    f.store.publishNotification(important);await f.push.run()
    assert.equal(sent.length,1);assert.equal(sent[0].title,'Lịch học thay đổi')
  }finally{await f.close()}
})
test('private messages go to the recipient/admins with generic preview; world chat does not enqueue push',async()=>{
  const sent=[],f=await fixture(async(s,p)=>sent.push({endpoint:s.endpoint,...JSON.parse(p)}))
  try{
    for(let i=0;i<3;i++)await f.call(f.accounts[i],'/subscription','POST',subscription('inbox'+i))
    const [a,,admin]=f.accounts
    f.store.db.prepare('INSERT INTO inbox_messages(user_id,sender_id,from_admin,text,at) VALUES(?,?,?,?,?)').run(a.user.id,admin.user.id,1,'Private secret',Date.now())
    await f.push.run();assert.equal(sent.length,1);assert.ok(sent[0].endpoint.endsWith('inbox0'));assert.ok(!JSON.stringify(sent).includes('Private secret'))
    f.store.db.prepare('INSERT INTO inbox_messages(user_id,sender_id,from_admin,text,at) VALUES(?,?,?,?,?)').run(a.user.id,a.user.id,0,'Reply secret',Date.now())
    await f.push.run();assert.equal(sent.length,2);assert.ok(sent[1].endpoint.endsWith('inbox2'))
    assert.equal(sent[1].url,'/?push=inbox')
    f.store.db.prepare('INSERT INTO world_chat_messages(id,payload,created_at) VALUES(?,?,?)').run('world-only',JSON.stringify({text:'World message',at:Date.now()}),Date.now())
    await f.push.run();assert.equal(sent.length,2)
  }finally{await f.close()}
})
test('read/deleted notifications, role changes, disabled users and expired sessions suppress delivery',async()=>{
  const sent=[],f=await fixture(async(s,p)=>sent.push(JSON.parse(p)))
  try{
    const [a]=f.accounts
    await f.call(a,'/subscription','POST',subscription())
    const publish=()=>{const id=f.store.saveNotification({title:'News',body:'Body',link:'',audience:'pro'});f.store.publishNotification(id);return id}
    const read=publish();f.store.viewNotification(read,a.user.id);await f.push.run();assert.equal(sent.length,0)
    const deleted=publish();f.store.deleteNotification(deleted);await f.push.run();assert.equal(sent.length,0)
    publish();f.store.setRole(a.user.email,'guest');await f.push.run();assert.equal(sent.length,0)
    f.store.setRole(a.user.email,'student');publish();f.store.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(a.user.id);await f.push.run();assert.equal(sent.length,0)
    f.store.db.prepare('UPDATE users SET disabled=0 WHERE id=?').run(a.user.id);publish();f.advance(2*86400000);await f.push.run();assert.equal(sent.length,0)
  }finally{await f.close()}
})
test('temporary failures retry durably after restart; gone endpoints are removed',async()=>{
  let calls=0,fail=true
  const f=await fixture(async()=>{calls++;if(fail)throw Object.assign(Error('temporary'),{statusCode:503})})
  try{
    await f.call(f.accounts[0],'/subscription','POST',subscription())
    const id=f.store.saveNotification({title:'News',body:'Body',link:'',audience:'all'});f.store.publishNotification(id)
    await f.push.run();assert.equal(calls,1);assert.equal(f.store.db.prepare('SELECT COUNT(*) AS n FROM push_outbox').get().n,1)
    await f.push.run();assert.equal(calls,1)
    await f.push.close()
    fail=false
    const resumed=createPushNotifications({db:f.store.db,origin:'https://duaedu.net',send:async()=>{calls++},now:()=>Date.now()+120000})
    await resumed.run();await resumed.close();assert.equal(calls,2);assert.equal(f.store.db.prepare('SELECT COUNT(*) AS n FROM push_outbox').get().n,0)
    const restarted=createPushNotifications({db:f.store.db,origin:'https://duaedu.net',send:async()=>{throw Object.assign(Error('gone'),{statusCode:410})},now:()=>Date.now()+120000,log:{error(){}}})
    const next=f.store.saveNotification({title:'Next',body:'Body',link:'',audience:'all'});f.store.publishNotification(next)
    await restarted.run();await restarted.close();assert.equal(f.store.db.prepare('SELECT COUNT(*) AS n FROM push_subscriptions').get().n,0)
  }finally{await f.close()}
})
test('HTTP routes require authentication and same-origin mutation; logout stops subscriptions',async()=>{
  const store=createStore(':memory:'),origin='http://127.0.0.1:4173'
  const server=createAuthServer({store,origin,provider:{},advancedRunner:null})
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  try{
    const base='http://127.0.0.1:'+server.address().port
    assert.equal((await fetch(base+'/api/push')).status,401)
    const a=store.signIn({sub:'http-push',email:'http@push.test',name:'HTTP',email_verified:true},86400000)
    const headers={Origin:origin,Cookie:'datalab_session='+a.sessionToken,'Content-Type':'application/json'}
    const key=await (await fetch(base+'/api/push',{headers})).json();assert.equal(key.publicKey.length,87);assert.equal(key.privateKey,undefined)
    const s=subscription()
    assert.equal((await fetch(base+'/api/push/subscription',{method:'POST',headers:{...headers,Origin:'https://evil.test'},body:JSON.stringify(s)})).status,403)
    assert.equal((await fetch(base+'/api/push/subscription',{method:'POST',headers,body:JSON.stringify(s)})).status,201)
    assert.equal((await fetch(base+'/api/auth/logout',{method:'POST',headers})).status,200)
    assert.equal(store.db.prepare('SELECT COUNT(*) AS n FROM push_subscriptions').get().n,0)
  }finally{await new Promise(resolve=>server.close(resolve));store.close()}
})
test('send-test is limited to this account/session and rate limited; subscriptions have a per-user limit',async()=>{
  const sent=[],f=await fixture(async(s,p)=>sent.push(JSON.parse(p)))
  try{
    const [a,b]=f.accounts,s=subscription('test-notification')
    await f.call(a,'/subscription','POST',s)
    assert.equal((await f.call(b,'/test','POST',{endpoint:s.endpoint})).status,404)
    assert.equal((await f.call(a,'/test','POST',{endpoint:s.endpoint})).status,202)
    await f.push.run();assert.equal(sent.length,1);assert.equal(sent[0].title,'Đã bật thông báo DuaEdu')
    assert.equal((await f.call(a,'/test','POST',{endpoint:s.endpoint})).status,429)
    for(let i=1;i<10;i++)assert.equal((await f.call(a,'/subscription','POST',subscription('limit'+i))).status,201)
    assert.equal((await f.call(a,'/subscription','POST',subscription('limit10'))).status,429)
  }finally{await f.close()}
})
