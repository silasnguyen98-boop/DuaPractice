import {DatabaseSync} from 'node:sqlite'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createWorldChat} from './world-chat.mjs'

test('chat reactions add, replace, remove, broadcast privately and persist for all messages',async t=>{
 const directory=mkdtempSync(join(tmpdir(),'dua-reactions-')),file=join(directory,'chat.sqlite'),origin='http://localhost',controllers=[]
 let now=Date.now();t.mock.method(Date,'now',()=>now)
 let db,chat,server,base
 const start=async()=>{
  db=new DatabaseSync(file);chat=createWorldChat(db)
  server=createServer(async(request,response)=>{
   const id=request.headers['x-user'],user=id?{id,name:`User ${id}`,role:id==='admin'?'admin':'guest',image:null}:null
   await chat.handle({request,response,url:new URL(request.url,origin),user,origin,sessionUser:()=>user,json:(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data))},readJson:async req=>{let body='';for await(const chunk of req)body+=chunk;return JSON.parse(body)}})
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));base=`http://127.0.0.1:${server.address().port}`
 }
 const stop=async()=>{for(const c of controllers)c.abort();chat.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));db.close()}
 const call=(path,method,user,body,source=origin)=>fetch(base+path,{method,headers:{origin:source,...(user?{'x-user':user}:{}),'Content-Type':'application/json'},...(body!==undefined?{body:JSON.stringify(body)}:{})})
 const stream=async user=>{
  const controller=new AbortController();controllers.push(controller)
  const response=await fetch(base+'/api/world-chat/stream',{headers:{'x-user':user},signal:controller.signal}),reader=response.body.getReader();let buffer=''
  return {async next(type){while(true){const at=buffer.indexOf('\n\n');if(at>=0){const event=buffer.slice(0,at);buffer=buffer.slice(at+2);if(event.startsWith(`event: ${type}\n`))return JSON.parse(event.split('\ndata: ')[1]);continue}const result=await reader.read();if(result.done)throw Error('Stream closed');buffer+=new TextDecoder().decode(result.value)}}}
 }
 await start()
 try{
  const a=await stream('a'),b=await stream('b'),sameUserTab=await stream('a')
  assert.equal((await call('/api/world-chat/messages','POST','a',{text:'Chào cả nhà'})).status,201)
  const message=await a.next('message');await b.next('message')
  const path=`/api/world-chat/messages/${message.id}/reaction`
  assert.equal((await call(path,'PUT',null,{emoji:'👍'})).status,401)
  assert.equal((await call(path,'PUT','a',{emoji:'👍'},'https://other.test')).status,403)
  assert.equal((await call(path,'PUT','a',{emoji:'invalid'})).status,400)
  assert.equal((await call(path,'PUT','a',{})).status,400)
  assert.equal((await call('/api/world-chat/messages/missing/reaction','PUT','a',{emoji:'👍'})).status,404)
  const change=async(user,emoji)=>{
   const response=await call(path,'PUT',user,{emoji,userId:'forged-other-user'})
   assert.equal(response.status,200)
   const data=await response.json(),one=await a.next('reactions'),two=await b.next('reactions'),same=await sameUserTab.next('reactions')
   if(user==='a')assert.equal(same.myReaction,emoji);else assert.equal(Object.hasOwn(same,'myReaction'),false)
   const mine=user==='a'?one:two,other=user==='a'?two:one
   assert.equal(mine.myReaction,emoji);assert.equal(Object.hasOwn(other,'myReaction'),false)
   assert.equal(Object.hasOwn(data,'userId'),false);assert.equal(Object.hasOwn(data,'user_id'),false)
   assert.deepEqual(one.reactions,data.reactions);assert.deepEqual(two.reactions,data.reactions)
   return data
  }
  const first=await change('a','👍');assert.deepEqual(first.reactions,[{emoji:'👍',count:1}])
  assert.deepEqual((await change('a','👍')).reactions,first.reactions)
  await change('b','❤️')
  const replaced=await change('a','❤️');assert.deepEqual(replaced.reactions,[{emoji:'❤️',count:2}]);assert.ok(replaced.reactionVersion>first.reactionVersion)
  assert.deepEqual((await change('a',null)).reactions,[{emoji:'❤️',count:1}])
  assert.deepEqual((await change('b',null)).reactions,[])
  await change('a','👍');await change('b','😂')
  assert.equal((await call(`/api/world-chat/pins/${message.id}`,'PUT','admin')).status,200)
  const pinnedA=await a.next('pins'),pinnedB=await b.next('pins')
  assert.equal(pinnedA.pins[0].myReaction,'👍');assert.equal(pinnedB.pins[0].myReaction,'😂')
  now+=16*60000
  await change('a','❤️')
  await stop();await start()
  const restoredA=await stream('a'),restoredB=await stream('b')
  const historyA=await restoredA.next('history'),historyB=await restoredB.next('history')
  assert.equal(historyA.messages.length,1);assert.equal(historyA.pins[0].myReaction,'❤️');assert.equal(historyB.pins[0].myReaction,'😂')
  assert.deepEqual(historyA.pins[0].reactions,[{emoji:'❤️',count:1},{emoji:'😂',count:1}])
  assert.equal((await call(`/api/world-chat/messages/${message.id}`,'DELETE','admin')).status,200)
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM world_chat_reactions WHERE message_id=?').get(message.id).n,0)
  assert.equal((await call(path,'PUT','a',{emoji:'👍'})).status,404)
  assert.equal((await call('/api/world-chat/messages','POST','a',{text:'Tin thường'})).status,201)
  const ordinary=await restoredA.next('message')
  assert.equal((await call(`/api/world-chat/messages/${ordinary.id}/reaction`,'PUT','a',{emoji:'👍'})).status,200)
  now+=16*60000
  assert.equal((await call(`/api/world-chat/messages/${ordinary.id}/reaction`,'PUT','a',{emoji:'❤️'})).status,200)
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM world_chat_reactions WHERE message_id=?').get(ordinary.id).n,1)
  await stop();await start()
  const ordinaryHistory=await (await stream('a')).next('history')
  assert.equal(ordinaryHistory.messages.find(item=>item.id===ordinary.id).myReaction,'❤️')
 }finally{await stop();rmSync(directory,{recursive:true,force:true})}
})
