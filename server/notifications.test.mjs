import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'

const note = {title:'Lịch học mới',body:'Bài học mới đã sẵn sàng.\nChúc bạn học tốt!',link:'https://duaedu.net/resources'}
function signIn(store,claims){
 const now=Date.parse('2026-11-18T00:00:00+07:00')
 return store.signIn(claims,Math.max(60_000,Date.now()-now+60_000),undefined,now)
}

test('published notifications, per-user read cursors and publication clock persist across restart', () => {
  const dir=mkdtempSync(join(tmpdir(),'dua-notifications-')),file=join(dir,'auth.sqlite')
  let store=createStore(file)
  try {
    const first=signIn(store,{sub:'one',email:'one@notifications.test',email_verified:true})
    const second=signIn(store,{sub:'two',email:'two@notifications.test',email_verified:true})
    const id=store.saveNotification(note)
    assert.equal(store.listNotifications().total,0)
    assert.equal(store.listNotifications({admin:true}).total,1)
    const published=store.publishNotification(id)
    assert.equal(store.listNotifications().unreadCount,1)
    const through=store.readNotifications(first.user.id)
    assert.equal(store.publishNotification(id).alreadyPublished,true)
    assert.equal(store.listNotifications().latestPublishedAt,published.publishedAt)
    store.saveNotification({...note,title:'Lịch học đã sửa'},id)
    store.close();store=createStore(file)
    assert.equal(store.notificationReadThrough(first.user.id),through)
    assert.equal(store.listNotifications({readThrough:through}).unreadCount,0)
    assert.equal(store.listNotifications({readThrough:store.notificationReadThrough(second.user.id)}).unreadCount,1)
    store.deleteNotification(id)
    const next=store.saveNotification(note)
    assert.ok(store.publishNotification(next).publishedAt>through)
    assert.equal(store.listNotifications({readThrough:through}).unreadCount,1)
    for(let index=0;index<21;index++)store.publishNotification(store.saveNotification({...note,title:`Thông báo ${index}`}))
    assert.equal(store.listNotifications().items.length,20)
    assert.equal(store.listNotifications({page:2}).items.length,2)
    assert.equal(store.listNotifications().total,22)
    const cursor = store.listNotifications({page:2}).items[0].publishedAt
    const unread = store.listNotifications({unreadOnly:true,readThrough:cursor})
    assert.equal(unread.total,20)
    assert.equal(unread.unreadCount,20)
    assert.ok(unread.items.every(item => !item.read && item.publishedAt > cursor))
    assert.equal(store.listNotifications({unreadOnly:true,readThrough:cursor,page:2}).items.length,0)
    assert.equal(store.listNotifications({unreadOnly:true,readThrough:store.listNotifications().latestPublishedAt}).total,0)
  } finally {store.close();rmSync(dir,{recursive:true,force:true})}
})

test('only admins publish global notifications; drafts stay private and read state belongs to each account',async()=>{
  const store=createStore(':memory:')
  const admin=signIn(store,{sub:'admin',email:'admin@notifications.test',email_verified:true})
  const learner=signIn(store,{sub:'learner',email:'learner@notifications.test',email_verified:true})
  store.setRole(admin.user.email,'admin')
  const origin='http://localhost:5173',server=createAuthServer({store,origin,provider:{},advancedRunner:null})
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const base=`http://127.0.0.1:${server.address().port}`
  const call=(path,method='GET',body,person=admin,extra={})=>fetch(base+path,{method,headers:{...(person?{Cookie:`datalab_session=${person.sessionToken}`} : {}),Origin:origin,'Content-Type':'application/json',...extra},...(body?{body:JSON.stringify(body)}:{})})
  try {
    for(const person of [null,learner]) {
      assert.equal((await call('/api/admin/notifications','GET',null,person)).status,person?403:401)
      assert.equal((await call('/api/admin/notifications','POST',note,person)).status,person?403:401)
    }
    assert.equal((await call('/api/admin/notifications','POST',note,admin,{Origin:'https://other.test'})).status,403)
    for(const body of [{...note,title:''},{...note,body:'x'.repeat(5001)},{...note,link:'javascript:alert(1)'},{...note,link:'https://u:p@example.org'}]) assert.equal((await call('/api/admin/notifications','POST',body)).status,400)
    const created=await call('/api/admin/notifications','POST',note)
    assert.equal(created.status,201)
    const {id}=await created.json()
    assert.equal((await(await call('/api/notifications','GET',null,null)).json()).total,0)
    assert.equal((await(await call('/api/admin/notifications')).json()).items[0].title,note.title)
    const publish=`/api/admin/notifications/${id}/publish`
    assert.equal((await call(publish,'POST',null,learner)).status,403)
    assert.equal((await call(publish,'POST',null,admin,{Origin:'https://other.test'})).status,403)
    assert.equal((await call(publish,'POST')).status,200)
    assert.equal((await call(publish,'POST')).status,200)
    let feed=await(await call('/api/notifications','GET',null,learner)).json()
    assert.equal(feed.unreadCount,1);assert.equal(feed.items[0].read,false)
    assert.equal((await call('/api/notifications/read','POST',null,null)).status,401)
    assert.equal((await call('/api/notifications/read','POST',null,learner,{Origin:'https://other.test'})).status,403)
    assert.equal((await call('/api/notifications/read','POST',null,learner)).status,200)
    feed=await(await call('/api/notifications','GET',null,learner)).json()
    assert.equal(feed.unreadCount,0);assert.equal(feed.items[0].read,true)
    assert.equal((await(await call('/api/notifications','GET',null,null)).json()).unreadCount,1)
    assert.equal((await(await call(`/api/notifications?seenAt=${feed.latestPublishedAt}`,'GET',null,null)).json()).unreadCount,0)
    assert.equal((await(await call(`/api/notifications?seenAt=${Number.MAX_SAFE_INTEGER}`,'GET',null,admin)).json()).unreadCount,1)
    assert.equal((await call(`/api/admin/notifications/${id}`,'PATCH',{...note,title:'Cập nhật nội dung'})).status,200)
    assert.equal((await(await call('/api/notifications','GET',null,learner)).json()).unreadCount,0)
    for(const query of ['page=0','page=1.5','seenAt=-1','seenAt=NaN']) assert.equal((await call('/api/notifications?'+query)).status,400)
    assert.equal((await call(`/api/admin/notifications/${id}`,'DELETE')).status,200)
    assert.equal((await(await call('/api/notifications','GET',null,null)).json()).unreadCount,0)
    assert.equal((await call(publish,'POST')).status,404)
    assert.equal((await call(`/api/admin/notifications/${id}`,'DELETE')).status,404)
    assert.equal(store.adminEvents().events.filter(event=>event.action==='notification.published').length,1)
    store.setRole(learner.user.email,'admin')
    store.updateUserRole(admin.user.id,'guest')
    assert.equal((await call('/api/admin/notifications')).status,403)
  } finally {await new Promise(resolve=>server.close(resolve));store.close()}
})

test('notification audiences filter items, totals, unread counts and pagination using stored account roles',async()=>{
  const store=createStore(':memory:')
  const users={}
  for(const [key,role] of Object.entries({free:'guest',pro:'student',admin:'admin'})){
    users[key]=signIn(store,{sub:key,email:`${key}@audience.test`,email_verified:true})
    if(role!=='guest')store.setRole(users[key].user.email,role)
  }
  const origin='http://localhost:5173',server=createAuthServer({store,origin,provider:{},advancedRunner:null})
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const base=`http://127.0.0.1:${server.address().port}`
  try {
    for(const audience of ['all','free','vip','pro','admin'])store.publishNotification(store.saveNotification({...note,title:audience,audience}))
    for(const [audience,person] of Object.entries(users)){
      const feed=await(await fetch(base+'/api/notifications?audience=admin',{headers:{Cookie:`datalab_session=${person.sessionToken}`}})).json()
      assert.deepEqual(feed.items.map(item=>item.title).sort(),['all',audience].sort())
      assert.equal(feed.total,2);assert.equal(feed.unreadCount,2)
      const through=store.readNotifications(person.user.id)
      assert.equal(store.listNotifications({userId:person.user.id,readThrough:through,unreadOnly:true}).total,0)
    }
    const guest=await(await fetch(base+'/api/notifications?audience=admin')).json()
    assert.deepEqual(guest.items.map(item=>item.title),['all'])
    assert.equal(guest.unreadCount,1)
    assert.equal(store.listNotifications({admin:true}).total,5)
    const invalid=await fetch(base+'/api/admin/notifications',{method:'POST',headers:{Cookie:`datalab_session=${users.admin.sessionToken}`,Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({...note,audience:'unknown'})})
    assert.equal(invalid.status,400)
    store.setRole(users.free.user.email,'student')
    assert.deepEqual(store.listNotifications({userId:users.free.user.id}).items.map(item=>item.title).sort(),['all','pro'])
    for(let i=0;i<22;i++)store.publishNotification(store.saveNotification({...note,audience:'admin'}))
    const pro=store.listNotifications({userId:users.pro.user.id})
    assert.equal(pro.total,2);assert.equal(pro.items.length,2)
  } finally {await new Promise(resolve=>server.close(resolve));store.close()}
})


test('read measurement counts distinct authorized accounts and is private to admin',async()=>{
 const store=createStore(':memory:')
 const one=signIn(store,{sub:'viewer1',email:'viewer1@test.local',email_verified:true})
 const two=signIn(store,{sub:'viewer2',email:'viewer2@test.local',email_verified:true})
 const id=store.saveNotification({...note,audience:'free'})
 const origin='http://localhost:5173',server=createAuthServer({store,origin,provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url=`http://127.0.0.1:${server.address().port}/api/notifications/${id}/view`
 const send=(person=one,from=origin)=>fetch(url,{method:'POST',headers:{Origin:from,...(person?{Cookie:`datalab_session=${person.sessionToken}`}:{})}})
 try {
  assert.equal((await send()).status,404)
  store.publishNotification(id)
  assert.equal((await send(null)).status,401)
  assert.equal((await send(one,'https://other.test')).status,403)
  assert.equal((await send()).status,200)
  assert.equal((await send()).status,200)
  assert.equal(store.listNotifications({admin:true}).items[0].readCount,1)
  assert.equal((await send(two)).status,200)
  assert.equal(store.listNotifications({admin:true}).items[0].readCount,2)
  assert.equal('readCount' in store.listNotifications({userId:one.user.id}).items[0],false)
  assert.equal(store.listNotifications({userId:one.user.id}).unreadCount,0)
  const pro=store.saveNotification({...note,audience:'pro'});store.publishNotification(pro)
  assert.equal(store.viewNotification(pro,one.user.id),false)
  const cursor=store.readNotifications(one.user.id)
  assert.ok(cursor>0)
  assert.equal(store.listNotifications({admin:true}).items.find(item=>item.id===pro).readCount,0)
  store.deleteNotification(id)
  assert.equal(store.db.prepare('SELECT COUNT(*) AS n FROM notification_views').get().n,0)
 }finally{await new Promise(resolve=>server.close(resolve));store.close()}
})

test('custom CTA labels validate, persist across restart and keep legacy defaults',async()=>{
 const {validateNotification}=await import('./notification-model.mjs')
 const dir=mkdtempSync(join(tmpdir(),'dua-cta-')),file=join(dir,'auth.sqlite')
 let store=createStore(file)
 try{
  assert.equal(validateNotification(note).ctaLabel,'Xem thêm')
  assert.equal(validateNotification({...note,ctaLabel:'   '}).ctaLabel,'Xem thêm')
  for(const ctaLabel of [null,123,'x'.repeat(61)])assert.throws(()=>validateNotification({...note,ctaLabel}))
  const id=store.saveNotification(validateNotification({...note,ctaLabel:'  Vào học ngay  '}))
  store.publishNotification(id)
  store.close();store=createStore(file)
  assert.equal(store.listNotifications().items[0].ctaLabel,'Vào học ngay')
  store.saveNotification(validateNotification({...note,ctaLabel:'Tải tài liệu'}),id)
  assert.equal(store.listNotifications({admin:true}).items[0].ctaLabel,'Tải tài liệu')
  store.saveNotification(validateNotification({...note,ctaLabel:''}),id)
  assert.equal(store.listNotifications().items[0].ctaLabel,'Xem thêm')
 }finally{store.close();rmSync(dir,{recursive:true,force:true})}
})

test('viewing one notification marks only that item read without advancing the all-read cursor',()=>{
 const store=createStore(':memory:')
 try{
  const a=signIn(store,{sub:'auto-a',email:'auto-a@example.test',email_verified:true}).user
  const b=signIn(store,{sub:'auto-b',email:'auto-b@example.test',email_verified:true}).user
  const old=store.saveNotification(note);store.publishNotification(old)
  const latest=store.saveNotification(note);store.publishNotification(latest)
  assert.equal(store.viewNotification(latest,a.id),true)
  assert.equal(store.viewNotification(latest,a.id),true)
  assert.equal(store.notificationReadThrough(a.id),0)
  const feed=store.listNotifications({userId:a.id})
  assert.equal(feed.unreadCount,1)
  assert.equal(feed.items.find(n=>n.id===latest).read,true)
  assert.deepEqual(store.listNotifications({userId:a.id,unreadOnly:true}).items.map(n=>n.id),[old])
  assert.equal(store.listNotifications({userId:b.id}).unreadCount,2)
 }finally{store.close()}
})
