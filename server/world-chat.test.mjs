import {DatabaseSync} from 'node:sqlite'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {createWorldChat} from './world-chat.mjs'
test('persistent chat authenticates, deduplicates presence, broadcasts safely and rejects spam',async()=>{
 const db=new DatabaseSync(':memory:'),chat=createWorldChat(db),origin='http://localhost',controllers=[]
 const server=createServer(async(request,response)=>{
  const id=request.headers['x-user'],user=id?{id,name:`User ${id}`,image:null,avatarFrame:'frame-leaf'}:null
  await chat.handle({request,response,url:new URL(request.url,origin),user,origin,sessionUser:()=>user,json:(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data))},readJson:async req=>{let text='';for await(const chunk of req)text+=chunk;return JSON.parse(text)}})
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=`http://127.0.0.1:${server.address().port}`
 const stream=async id=>{const controller=new AbortController();controllers.push(controller);const response=await fetch(base+'/api/world-chat/stream',{headers:{'x-user':id},signal:controller.signal});const reader=response.body.getReader();let buffer='';return {async next(type){while(true){const at=buffer.indexOf('\n\n');if(at>=0){const event=buffer.slice(0,at);buffer=buffer.slice(at+2);if(event.startsWith(`event: ${type}\n`))return JSON.parse(event.split('\ndata: ')[1]);continue}const result=await reader.read();if(result.done)throw Error('Stream closed');buffer+=new TextDecoder().decode(result.value)}}}}
 const post=(text,source=origin,id='a',extra={})=>fetch(base+'/api/world-chat/messages',{method:'POST',headers:{origin:source,'x-user':id,'Content-Type':'application/json'},body:JSON.stringify({...extra,text})})
 try{
  assert.equal((await fetch(base+'/api/world-chat/stream')).status,401)
  assert.equal((await post('hi','https://other.test')).status,403)
  const a=await stream('a');assert.equal((await a.next('presence')).online,1)
  const tab=await stream('a');assert.equal((await tab.next('presence')).online,1)
  const b=await stream('b');assert.equal((await b.next('presence')).online,2)
  assert.equal((await post('x'.repeat(501))).status,400)
  assert.equal((await post('hello',origin,'offline')).status,409)
  assert.equal((await post('<script>hello</script>')).status,201)
  const message=await b.next('message');assert.equal(message.text,'<script>hello</script>');assert.equal(message.name,'User a');assert.equal(message.avatarFrame,'frame-leaf');assert.ok(message.id)
  assert.equal((await a.next('message')).id,message.id)
  assert.equal((await post('too fast')).status,429)
  assert.equal((await post('reply',origin,'b',{replyToId:'missing'})).status,409)
  assert.equal((await post('Chào bạn!',origin,'b',{replyToId:message.id,replyTo:{name:'Forged name',text:'Forged text'}})).status,201)
  const reply=await a.next('message')
  assert.equal(reply.name,'User b')
  assert.deepEqual(reply.replyTo,{id:message.id,name:'User a',text:'<script>hello</script>'})
  assert.deepEqual((await b.next('message')).replyTo,reply.replyTo)
  controllers[0].abort();controllers[1].abort()
  let count=2;while(count!==1)count=(await b.next('presence')).online
  // New connections replay full messages, including avatar and trusted replies.
  const fresh=await stream('c');assert.deepEqual((await fresh.next('history')).messages,[message,reply]);assert.equal((await fresh.next('presence')).online,2)
  assert.equal((await post('🥰❤️',origin,'c')).status,201)
  assert.equal((await b.next('message')).text,'🥰❤️')
  for(const controller of controllers)controller.abort()
  await new Promise(resolve=>setTimeout(resolve,50))
  const reloaded=await stream('a')
  const history=(await reloaded.next('history')).messages
  assert.deepEqual(history.slice(0,2),[message,reply])
  assert.equal(history[2].text,'🥰❤️')
  assert.equal((await reloaded.next('presence')).online,1)
 }finally{for(const controller of controllers)controller.abort();chat.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));db.close()}
})

test('only admins pin/delete; all messages survive elapsed time, large history and server restarts', {timeout:30000},async t=>{
 const {mkdtempSync,rmSync}=await import('node:fs'),{tmpdir}=await import('node:os'),{join}=await import('node:path')
 const dir=mkdtempSync(join(tmpdir(),'dua-chat-pins-')),path=join(dir,'pins.sqlite'),origin='http://localhost'
 let now=Date.now();t.mock.method(Date,'now',()=>now)
 let server,chat,db,base;const controllers=[]
 const start=async()=>{
  db=new DatabaseSync(path);chat=createWorldChat(db)
  server=createServer(async(request,response)=>{
   const id=request.headers['x-user'],user=id?{id,name:`User ${id}`,role:id==='admin'?'admin':'student',image:null}:null
   await chat.handle({request,response,url:new URL(request.url,origin),user,origin,sessionUser:()=>user,json:(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data))},readJson:async req=>{let text='';for await(const chunk of req)text+=chunk;return JSON.parse(text)}})
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));base=`http://127.0.0.1:${server.address().port}`
 }
 const stop=async()=>{for(const c of controllers)c.abort();chat.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));db.close()}
 const stream=async id=>{
  const controller=new AbortController();controllers.push(controller)
  const response=await fetch(base+'/api/world-chat/stream',{headers:{'x-user':id},signal:controller.signal}),reader=response.body.getReader();let buffer=''
  return {async next(type){while(true){const at=buffer.indexOf('\n\n');if(at>=0){const event=buffer.slice(0,at);buffer=buffer.slice(at+2);if(event.startsWith(`event: ${type}\n`))return JSON.parse(event.split('\ndata: ')[1]);continue}const result=await reader.read();if(result.done)throw Error('Stream closed');buffer+=new TextDecoder().decode(result.value)}}}
 }
 const request=(method,path,id='admin',body,source=origin)=>fetch(base+path,{method,headers:{origin:source,'x-user':id,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})
 await start()
 try{
  const admin=await stream('admin'),student=await stream('student')
  assert.equal((await request('POST','/api/world-chat/messages','student',{text:'Thông báo giữ lâu dài'})).status,201)
  const message=await admin.next('message'),pinPath=`/api/world-chat/pins/${message.id}`,deletePath=`/api/world-chat/messages/${message.id}`
  assert.equal((await request('PUT',pinPath,'student',{role:'admin'})).status,403)
  assert.equal((await request('PUT',pinPath,'admin',null,'https://other.test')).status,403)
  assert.equal((await request('PUT','/api/world-chat/pins/missing')).status,404)
  let response=await request('PUT',pinPath,'admin',{text:'forged'})
  assert.equal(response.status,200);assert.deepEqual((await response.json()).pins,[message])
  assert.deepEqual((await student.next('pins')).pins,[message])
  await request('PUT',pinPath);assert.equal(db.prepare('SELECT COUNT(*) AS n FROM world_chat_messages WHERE pinned_at IS NOT NULL').get().n,1)
  now+=16*60000
  const fresh=await stream('fresh'),history=await fresh.next('history')
  assert.deepEqual(history.messages,[message]);assert.deepEqual(history.pins,[message])
  for(let i=0;i<201;i++){now+=2000;assert.equal((await request('POST','/api/world-chat/messages','fresh',{text:`Recent ${i}`})).status,201);await fresh.next('message')}
  const crowded=await stream('crowded'),afterLimit=await crowded.next('history')
  assert.equal(afterLimit.messages.length,202);assert.deepEqual(afterLimit.pins,[message])
  await stop();await start()
  const restored=await stream('admin'),restart=await restored.next('history')
  assert.deepEqual(restart.messages,afterLimit.messages);assert.deepEqual(restart.pins,[message])
  now+=2000
  assert.equal((await request('POST','/api/world-chat/messages','admin',{text:'Trả lời tin cũ',replyToId:message.id})).status,201)
  assert.deepEqual((await restored.next('message')).replyTo,{id:message.id,name:message.name,text:message.text})
  assert.equal((await request('DELETE',deletePath,'student')).status,403)
  response=await request('DELETE',deletePath)
  assert.equal(response.status,200);assert.deepEqual((await response.json()).pins,[])
  assert.deepEqual(await restored.next('message-deleted'),{id:message.id})
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM world_chat_messages WHERE pinned_at IS NOT NULL').get().n,0)
  await stop();await start()
  const finalHistory=await (await stream('last')).next('history');assert.deepEqual(finalHistory.pins,[]);assert.equal(finalHistory.messages.some(item=>item.id===message.id),false)
 }finally{await stop();rmSync(dir,{recursive:true,force:true})}
})

test('admin image messages enforce upload permissions and preserve pinned images across restarts',async t=>{
 const db=new DatabaseSync(':memory:'),origin='http://localhost',controllers=[]
 let now=Date.now();t.mock.method(Date,'now',()=>now)
 let chat=createWorldChat(db)
 const server=createServer(async(request,response)=>{
  const id=request.headers['x-user'],user=id?{id,name:id,role:id==='admin'?'admin':'plus'}:null
  await chat.handle({request,response,url:new URL(request.url,origin),user,origin,sessionUser:()=>user,json:(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data))},readJson:async(req,limit)=>{let text='';for await(const chunk of req){text+=chunk;if(Buffer.byteLength(text)>limit)throw Error('Too large')}return JSON.parse(text)}})
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=`http://127.0.0.1:${server.address().port}`
 const request=(method,path,id='admin',body,source=origin)=>fetch(base+path,{method,headers:{origin:source,...(id?{'x-user':id}:{}),'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})
 const stream=async id=>{
  const controller=new AbortController();controllers.push(controller)
  const response=await fetch(base+'/api/world-chat/stream',{headers:{'x-user':id},signal:controller.signal}),reader=response.body.getReader();let buffer=''
  return {async next(type){while(true){const at=buffer.indexOf('\n\n');if(at>=0){const event=buffer.slice(0,at);buffer=buffer.slice(at+2);if(event.startsWith(`event: ${type}\n`))return JSON.parse(event.split('\ndata: ')[1]);continue}const result=await reader.read();if(result.done)throw Error('Stream closed');buffer+=new TextDecoder().decode(result.value)}}}
 }
 const bytes=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jP2kAAAAASUVORK5CYII=','base64'),attachment='data:image/png;base64,'+bytes.toString('base64')
 const post=(body,id='admin',source=origin)=>request('POST','/api/world-chat/messages',id,body,source)
 try{
  const admin=await stream('admin'),member=await stream('plus')
  assert.equal((await post({attachment},null)).status,401)
  assert.equal((await post({attachment,role:'admin'},'plus')).status,403)
  assert.equal((await post({attachment},'admin','https://other.test')).status,403)
  for(const invalid of ['https://example.com/image.png','data:image/svg+xml;base64,PHN2Zy8+','data:image/png;base64,YmFk',attachment+'!'])assert.equal((await post({attachment:invalid})).status,400)
  const tooLarge=Buffer.alloc(700*1024+1);bytes.copy(tooLarge)
  assert.equal((await post({attachment:'data:image/png;base64,'+tooLarge.toString('base64')})).status,400)
  assert.equal((await post({attachment})).status,201)
  const message=await member.next('message');assert.equal(message.text,'');assert.match(message.attachment,/^\/api\/world-chat\/images\/[\w-]+$/);assert.equal((await admin.next('message')).attachment,message.attachment)
  assert.equal((await request('GET',message.attachment,null)).status,401)
  const image=await request('GET',message.attachment,'plus');assert.equal(image.status,200);assert.equal(image.headers.get('content-type'),'image/png');assert.deepEqual(Buffer.from(await image.arrayBuffer()),bytes)
  const fresh=await stream('fresh');assert.equal((await fresh.next('history')).messages[0].attachment,message.attachment)
  now+=2000;assert.equal((await post({text:'Trả lời ảnh',replyToId:message.id},'plus')).status,201);assert.equal((await admin.next('message')).replyTo.text,'[Ảnh]')
  assert.equal((await request('PUT','/api/world-chat/pins/'+message.id)).status,200)
  for(const controller of controllers)controller.abort();chat.close();chat=createWorldChat(db)
  assert.equal((await request('GET',message.attachment,'plus')).status,200)
  const restored=await stream('admin');assert.equal((await restored.next('history')).pins[0].attachment,message.attachment)
  assert.equal((await request('DELETE','/api/world-chat/messages/'+message.id)).status,200)
  assert.equal((await request('GET',message.attachment,'plus')).status,404)
  now+=2000;assert.equal((await post({text:'Ảnh tạm',attachment})).status,201)
  const temporary=await restored.next('message')
  now+=16*60000;assert.equal((await request('GET',temporary.attachment,'plus')).status,200)
  for(const controller of controllers)controller.abort();chat.close();chat=createWorldChat(db)
  assert.equal((await request('GET',temporary.attachment,'plus')).status,200)
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM world_chat_images').get().n,1)
 }finally{for(const controller of controllers)controller.abort();chat.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));db.close()}
})

test('private change notifications reach only the participants and carry no message content',async()=>{
 const {EventEmitter}=await import('node:events'),db=new DatabaseSync(':memory:'),chat=createWorldChat(db),connections=[]
 try{
  for(const id of ['a','a','b','outsider']){
   const response=new EventEmitter();response.events=[];response.writeHead=()=>{};response.flushHeaders=()=>{};response.write=chunk=>{response.events.push(chunk);return true};response.end=()=>response.emit('close')
   const user={id,name:id};connections.push({id,response})
   await chat.handle({request:{method:'GET',headers:{}},response,url:new URL('http://localhost/api/world-chat/stream'),user,origin:'http://localhost',sessionUser:()=>user})
  }
  chat.notifyPrivate(['a','b'])
  for(const {id,response} of connections){
   const events=response.events.filter(e=>e.startsWith('event: private-changed\n'))
   assert.equal(events.length,id==='outsider'?0:1)
   if(events.length)assert.equal(events[0],'event: private-changed\ndata: {}\n\n')
  }
 }finally{chat.close();db.close()}
})
