import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
import {createInbox} from './inbox.mjs'
test('private inbox enforces roles, persists messages, paginates and tracks reads per viewer',async()=>{
 const store=createStore(':memory:'),db=store.db,origin='http://localhost',inbox=createInbox(db)
 for(const [id,role] of [['a','admin'],['b','admin'],['u','guest'],['v','student']])db.prepare('INSERT INTO users(id,google_sub,email,name,role,created_at,updated_at,last_login_at) VALUES(?,?,?,?,?,0,0,0)').run(id,id,id+'@test.local',id,role)
 const server=createServer(async(request,response)=>{
  const user=db.prepare('SELECT * FROM users WHERE id=?').get(request.headers['x-user']??'')
  await inbox.handle({request,response,url:new URL(request.url,origin),user,origin,json:(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data))},readJson:async req=>{let text='';for await(const chunk of req)text+=chunk;return JSON.parse(text)}})
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}`
 const call=(path,user='u',body,source=origin)=>fetch(base+'/api/inbox'+path,{method:body?'POST':'GET',headers:{'x-user':user,origin:source,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})
 try{
  assert.equal((await call('','')).status,401)
  assert.deepEqual((await (await call('','a')).json()).contacts,[])
  assert.deepEqual((await (await call('?q=%20%20','a')).json()).contacts,[])
  assert.equal((await (await call('?q=v@test.local','a')).json()).contacts[0].id,'v')
  assert.equal((await call('/v/messages')).status,403)
  assert.equal((await call('/v/messages','u',{text:'forbidden'})).status,403)
  assert.equal((await call('/a/messages','a',{text:'admin-admin'})).status,404)
  assert.equal((await call('/u/messages','u',{text:'csrf'},'http://evil.test')).status,403)
  assert.equal((await call('/u/messages','u',{text:'  '})).status,400)
  assert.equal((await call('/u/messages','u',{text:'x'.repeat(2001)})).status,400)
  const sent=await call('/u/messages','u',{text:'Chào admin'});assert.equal(sent.status,201)
  const first=(await sent.json()).message
  assert.equal((await call('/u/messages','u',{text:'spam'})).status,429)
  assert.equal((await (await call('','a')).json()).unread,1)
  assert.deepEqual((await (await call('','a')).json()).contacts.map(c=>c.id),['u'])
  assert.equal((await (await call('?q=v','a')).json()).contacts[0].id,'v')
  assert.equal((await call('/u/read','a',{lastId:first.id})).status,200)
  assert.equal((await (await call('','a')).json()).unread,0)
  assert.equal((await (await call('','b')).json()).unread,1)
  assert.equal((await call('/u/messages','a',{text:'Chào bạn'})).status,201)
  assert.equal((await (await call('','u')).json()).unread,1)
  assert.equal((await (await call('/v/messages','a')).json()).messages.length,0)
  assert.equal((await (await call('?q=does-not-exist','a')).json()).contacts.length,0)
  assert.equal((await (await call('?q=u','a')).json()).contacts[0].id,'u')
  assert.equal((await call('/u/read','u',{lastId:99999})).status,400)
  for(let i=0;i<55;i++)db.prepare('INSERT INTO inbox_messages(user_id,sender_id,from_admin,text,at) VALUES(?,?,0,?,0)').run('u','u',String(i))
  const latest=await (await call('/u/messages')).json();assert.equal(latest.messages.length,50);assert.equal(latest.hasMore,true)
  const older=await (await call('/u/messages?before='+latest.messages[0].id)).json();assert.equal(older.messages.length,7);assert.equal(older.hasMore,false)
  assert.equal((await call('/u/messages?before=bad')).status,400)
  db.prepare('UPDATE inbox_messages SET at=0 WHERE sender_id=?').run('a')
  assert.equal((await call('/v/messages','a',{text:'Admin bắt đầu hội thoại'})).status,201)
  assert.deepEqual((await (await call('','a')).json()).contacts.map(c=>c.id),['v','u'])
  const reloaded=createInbox(db);assert.ok(reloaded)
  assert.equal((await (await call('/u/messages')).json()).messages.length,50)
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));store.close()}
})
test('auth server routes inbox through authenticated session',async()=>{
 const store=createStore(':memory:'),server=createAuthServer({origin:'http://localhost',store,provider:{}})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 try{assert.equal((await fetch(`http://127.0.0.1:${server.address().port}/api/inbox`)).status,401)}finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));store.close()}
})

test('private rich messages migrate safely and isolate replies, reactions, pins and images by thread',async()=>{
 const store=createStore(':memory:'),db=store.db,origin='http://localhost'
 for(const [id,role] of [['a','admin'],['u','guest'],['v','student']])db.prepare('INSERT INTO users(id,google_sub,email,name,role,created_at,updated_at,last_login_at) VALUES(?,?,?,?,?,0,0,0)').run(id,id,id+'@test.local',id,role)
 // Existing production messages must survive the schema upgrade.
 db.exec('CREATE TABLE inbox_messages(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id TEXT NOT NULL REFERENCES users(id),sender_id TEXT NOT NULL REFERENCES users(id),from_admin INTEGER NOT NULL,text TEXT NOT NULL,at INTEGER NOT NULL)')
 db.prepare('INSERT INTO inbox_messages VALUES(1,?,?,0,?,0)').run('u','u','Tin nhắn cũ')
 db.prepare('INSERT INTO inbox_messages VALUES(2,?,?,0,?,0)').run('v','v','Tin riêng của v')
 const inbox=createInbox(db)
 const server=createServer(async(request,response)=>{
  await inbox.handle({request,response,url:new URL(request.url,origin),user:db.prepare('SELECT * FROM users WHERE id=?').get(request.headers['x-user']??''),origin,json:(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data))},readJson:async req=>{let body='';for await(const chunk of req)body+=chunk;return JSON.parse(body||'{}')}})
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}/api/inbox`
 const call=(path,user='u',method='GET',body,source=origin)=>fetch(base+path,{method,headers:{'x-user':user,origin:source,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})
 const image='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jP2kAAAAASUVORK5CYII='
 try{
  assert.equal((await (await call('/u/messages')).json()).messages[0].text,'Tin nhắn cũ')
  assert.equal((await call('/u/messages','u','POST',{text:'Reply outside',replyToId:2})).status,400)
  assert.equal((await call('/u/messages','u','POST',{text:'image',attachment:image})).status,403)
  assert.equal((await call('/u/messages','a','POST',{attachment:'data:image/svg+xml;base64,PHN2Zz4='})).status,400)
  assert.equal((await call('/u/messages','a','POST',{attachment:'data:image/png;base64,dGVzdA=='})).status,400)
  const sent=await call('/u/messages','a','POST',{text:'https://example.com 👍',attachment:image,replyToId:1});assert.equal(sent.status,201)
  const message=(await sent.json()).message
  assert.equal(message.replyTo.text,'Tin nhắn cũ');assert.ok(message.attachment)
  const response=await fetch(`http://127.0.0.1:${server.address().port}`+message.attachment,{headers:{'x-user':'u'}})
  assert.equal(response.status,200);assert.equal(response.headers.get('content-type'),'image/png');assert.match(response.headers.get('cache-control'),/no-store/)
  const bytes=Buffer.from(await response.arrayBuffer());assert.equal(bytes.toString('base64'),image.split(',')[1])
  for(const action of ['image','reaction','pin']){
   const method=action==='image'?'GET':'PUT',body=action==='reaction'?{emoji:'👍'}:action==='pin'?{pinned:true}:undefined
   assert.equal((await call(`/u/messages/${message.id}/${action}`,'v',method,body)).status,403)
  }
  assert.equal((await call(`/u/messages/${message.id}/reaction`,'u','PUT',{emoji:'🔥'})).status,400)
  assert.equal((await call(`/u/messages/${message.id}/reaction`,'u','PUT',{emoji:'👍'},'http://evil.test')).status,403)
  let reacted=await (await call(`/u/messages/${message.id}/reaction`,'u','PUT',{emoji:'👍'})).json()
  assert.deepEqual(reacted.message.reactions,[{emoji:'👍',count:1}]);assert.equal(reacted.message.myReaction,'👍')
  await call(`/u/messages/${message.id}/reaction`,'a','PUT',{emoji:'👍'})
  reacted=await (await call(`/u/messages/${message.id}/reaction`,'u','PUT',{emoji:'❤️'})).json()
  assert.equal(reacted.message.reactions.reduce((n,r)=>n+r.count,0),2)
  await call(`/u/messages/${message.id}/reaction`,'u','PUT',{emoji:null})
  assert.equal((await call(`/u/messages/${message.id}/pin`,'u','PUT',{pinned:true})).status,403)
  assert.equal((await call(`/u/messages/${message.id}/pin`,'a','PUT',{pinned:true})).status,200)
  assert.equal((await (await call('/u/messages')).json()).pins[0].id,message.id)
  assert.equal((await (await call('/v/messages','a')).json()).pins.length,0)
  assert.equal((await call(`/u/messages/${message.id}`,'u','DELETE')).status,403)
  for(let i=0;i<4;i++)db.prepare('INSERT INTO inbox_messages(user_id,sender_id,from_admin,text,at,pinned) VALUES(?,?,1,?,0,1)').run('u','a','pinned'+i)
  assert.equal((await call('/u/messages/1/pin','a','PUT',{pinned:true})).status,400)
  assert.equal((await call(`/u/messages/${message.id}`,'a','DELETE')).status,200)
  assert.equal((await call(`/u/messages/${message.id}/image`)).status,404)
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM inbox_images WHERE message_id=?').get(message.id).n,0)
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM inbox_reactions WHERE message_id=?').get(message.id).n,0)
  assert.equal((await (await call('/u/messages')).json()).messages.some(m=>m.id===message.id),false)
  assert.ok(createInbox(db))
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));store.close()}
})
