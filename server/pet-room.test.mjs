import {randomUUID} from 'node:crypto'
import {CAFE_DRINKS} from '../shared/pet-cafe.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {EventEmitter} from 'node:events'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
import {createPetRoom} from './pet-room.mjs'
class Stream extends EventEmitter{
 chunks=[];destroyed=false;writableLength=0
 writeHead(status,headers){this.status=status;this.headers=headers}
 flushHeaders(){}
 write(chunk){this.chunks.push(chunk)}
 end(){if(this.destroyed)return;this.destroyed=true;this.emit('close')}
 destroy(){this.end()}
 events(type){return this.chunks.filter(c=>c.startsWith(`event: ${type}\n`)).map(c=>JSON.parse(c.split('\ndata: ')[1]))}
}
function sign(s,id){return s.signIn({sub:id,email:`${id}@room.test`,name:id,email_verified:true},86400000)}
function own(s,user,species='cat'){
 s.garden(user.id);const garden=JSON.parse(s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(user.id).state);garden.coins=20000000;s.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(garden),user.id)
 s.db.prepare('INSERT INTO learning_companions(user_id,state) VALUES(?,?)').run(user.id,JSON.stringify({name:`Bé ${user.name}`,species,careDays:3,hidden:false,resting:false}))
}
// Existing room tests buy a real water order before the first seating.
function sit(room,user,body){
 if(body?.tableId===null)return room.seat(user,body)
 const snapshot=room.snapshot(user)
 if(body.drinkId===undefined&&snapshot.activeOrderId)return room.seat(user,body)
 const drinkId=body.drinkId??'water',item=CAFE_DRINKS.find(i=>i.id===drinkId)
 return room.seat(user,{...body,drinkId,requestId:randomUUID(),expectedPrice:item?.price??0})
}
test('live presence is shared, private data is excluded, multiple tabs have one pet, final disconnect removes it',()=>{
 const s=createStore(':memory:'),room=createPetRoom(s.db)
 try{
  const a=sign(s,'Alice').user,b=sign(s,'Bob').user,without=sign(s,'NoPet').user;own(s,a);own(s,b,'rabbit')
  assert.throws(()=>room.snapshot(without),/thú đã nở/)
  const one=new Stream(),two=new Stream(),tab=new Stream()
  const leaveA=room.connect(a,one),leaveB=room.connect(b,two),leaveTab=room.connect(a,tab)
  assert.equal(room.snapshot(a).players.length,2)
  assert.equal(room.snapshot(a).selfId,room.snapshot(b).players.find(p=>p.name==='Alice').id)
  assert.equal(one.events('presence').at(-1).players.length,2)
  assert.equal(two.events('snapshot')[0].messages.length,0)
  const payload=JSON.stringify(room.snapshot(a));assert.ok(!payload.includes(a.id));assert.ok(!payload.includes(a.email));assert.ok(!payload.includes('session'))
  leaveA();assert.equal(room.snapshot(b).players.length,2)
  leaveTab();assert.equal(room.snapshot(b).players.length,1)
  assert.equal(two.events('presence').at(-1).players[0].name,'Bob')
  leaveB();assert.equal(room.snapshot(a).players.length,0)
 }finally{room.close();s.close()}
})
test('only connected owners move their pet, bounded steps broadcast, and invalid/flooded moves change nothing',()=>{
 let time=10000;const s=createStore(':memory:'),room=createPetRoom(s.db,{now:()=>time})
 try{
  const a=sign(s,'Alice').user,b=sign(s,'Bob').user;own(s,a);own(s,b)
  assert.throws(()=>room.move(a,{x:40,y:60}),/Kết nối/)
  const one=new Stream(),two=new Stream();room.connect(a,one);room.connect(b,two)
  const before=room.snapshot(a).players.find(p=>p.name==='Alice'),other=room.snapshot(b).players.find(p=>p.name==='Bob')
  const direction=before.x<60?-1:1
  room.move(a,{x:before.x+2*direction,y:before.y,playerId:other.id})
  assert.equal(two.events('move').at(-1).id,before.id)
  assert.equal(room.snapshot(a).players.find(p=>p.name==='Bob').x,other.x)
  assert.throws(()=>room.move(a,{x:before.x+3*direction,y:before.y}),/chậm lại/)
  time+=100
  for(const body of [{x:-10,y:60},{x:50,y:99},{x:NaN,y:60},{x:'50',y:60},{x:Infinity,y:60}])assert.throws(()=>room.move(a,body),/ngoài sân/)
  assert.throws(()=>room.move(a,{x:8,y:30}),/bước nhỏ/)
  assert.equal(room.snapshot(a).players.find(p=>p.name==='Alice').x,before.x+2*direction)
 }finally{room.close();s.close()}
})
test('a movement segment cannot cross the Christmas tree even when both ends are clear',()=>{
 let time=10000;const s=createStore(':memory:'),room=createPetRoom(s.db,{now:()=>time})
 try{
  const a=sign(s,'Tree walker').user;own(s,a)
  const stream=new Stream();room.connect(a,stream)
  sit(room,a,{tableId:'leaf',seat:0})
  sit(room,a,{tableId:null})
  time+=1200
  room.move(a,{x:49,y:56})
  time+=1200
  assert.equal(room.move(a,{x:69,y:56}).x,69)
  time+=1200
  room.move(a,{x:69,y:60})
  time+=1200
  assert.throws(()=>room.move(a,{x:49,y:60}),/cây thông/)
  assert.equal(stream.events('move').at(-1).x,69)
  room.move(a,{x:69,y:68})
  time+=1200
  assert.equal(room.move(a,{x:49,y:68}).x,49)
 }finally{room.close();s.close()}
})
test('chat reaches everyone, is bounded, escapes as text, persists, and reconnect cannot bypass cooldown',()=>{
 let time=10000;const s=createStore(':memory:'),room=createPetRoom(s.db,{now:()=>time})
 try{
  const a=sign(s,'Alice').user,b=sign(s,'Bob').user;own(s,a);own(s,b)
  const one=new Stream(),two=new Stream();const leave=room.connect(a,one);room.connect(b,two)
  const sent=room.chat(a,{text:'<img src=x onerror=alert(1)>'})
  assert.equal(two.events('chat')[0].text,sent.text)
  assert.equal(sent.name,'Alice');assert.equal(sent.playerId,room.snapshot(a).selfId)
  assert.throws(()=>room.chat(a,{text:'too fast'}),/Chờ/)
  leave();room.connect(a,new Stream());assert.throws(()=>room.chat(a,{text:'reconnect spam'}),/Chờ/)
  time+=1300
  for(const text of ['', ' ', 'x'.repeat(241),'bad\u0001text'])assert.throws(()=>room.chat(a,{text}),/240/)
  room.chat(a,{text:'Xin chào vườn 🍍'})
  const next=new Stream();room.connect(b,next)
  assert.equal(next.events('snapshot')[0].messages.length,2)
  const reloaded=createPetRoom(s.db);assert.equal(reloaded.snapshot(a).messages.length,2);reloaded.close()
 }finally{room.close();s.close()}
})
test('API requires auth, a pet, same origin for writes, and a live room connection',async()=>{
 const s=createStore(':memory:'),a=sign(s,'Alice'),b=sign(s,'NoPet');own(s,a.user)
 const origin='http://localhost',server=createAuthServer({origin,store:s,provider:{},configured:false,advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=`http://127.0.0.1:${server.address().port}`
 try{
  assert.equal((await fetch(base+'/api/pet-room')).status,401)
  assert.equal((await fetch(base+'/api/pet-room',{headers:{cookie:`datalab_session=${b.sessionToken}`}})).status,409)
  assert.equal((await fetch(base+'/api/pet-room',{headers:{cookie:`datalab_session=${a.sessionToken}`}})).status,200)
  const headers={cookie:`datalab_session=${a.sessionToken}`,origin:'https://evil.test','Content-Type':'application/json'}
  assert.equal((await fetch(base+'/api/pet-room/chat',{method:'POST',headers,body:'{"text":"hello"}'})).status,403)
  for(const action of ['join','poll','signal','leave']){
   assert.equal((await fetch(base+`/api/pet-room/voice/${action}`,{method:'POST',headers:{origin,'Content-Type':'application/json'},body:'{}'})).status,401)
   assert.equal((await fetch(base+`/api/pet-room/voice/${action}`,{method:'POST',headers,body:'{}'})).status,403)
  }
  headers.origin=origin
  assert.equal((await fetch(base+'/api/pet-room/chat',{method:'POST',headers,body:'{"text":"hello"}'})).status,409)
  assert.equal((await fetch(base+'/api/pet-room/stream',{headers:{...headers,origin:'https://evil.test'}})).status,403)
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));s.close()}
})
test('fallback visitors share the same room, can move/chat, and expire without a permanent connection',()=>{
 let time=10000;const s=createStore(':memory:'),room=createPetRoom(s.db,{now:()=>time})
 try{
  const a=sign(s,'fallback-A').user,b=sign(s,'stream-B').user;own(s,a);own(s,b)
  const stream=new Stream();room.connect(b,stream)
  const visitId='fallback-browser-0001',joined=room.join(a,{visitId}),self=joined.players.find(p=>p.id===joined.selfId)
  assert.equal(joined.players.length,2);assert.equal(stream.events('presence').at(-1).players.length,2)
  room.move(a,{x:self.x+(self.x<60?-2:2),y:self.y});room.chat(a,{text:'Xin chào từ kết nối dự phòng'})
  assert.equal(stream.events('chat').at(-1).name,a.name)
  time+=10000;room.join(a,{visitId});assert.equal(room.snapshot(a).players.length,2)
  time+=16000;assert.equal(room.snapshot(b).players.length,1)
  assert.throws(()=>room.move(a,{x:50,y:60}),/Kết nối/)
 }finally{room.close();s.close()}
})
test('fallback tabs cannot remove other tabs or live streams and invalid visits are rejected',()=>{
 const s=createStore(':memory:'),room=createPetRoom(s.db)
 try{
  const a=sign(s,'multi-tab').user;own(s,a)
  assert.throws(()=>room.join(a,{visitId:'bad'}),/không hợp lệ/)
  const first={visitId:'fallback-browser-0001'},second={visitId:'fallback-browser-0002'}
  room.join(a,first);room.join(a,first);room.join(a,second)
  assert.equal(room.snapshot(a).players.length,1)
  room.leave(a,first);assert.equal(room.snapshot(a).players.length,1)
  const stream=new Stream(),leave=room.connect(a,stream)
  room.leave(a,second);assert.equal(room.snapshot(a).players.length,1)
  leave();assert.equal(room.snapshot(a).players.length,0)
 }finally{room.close();s.close()}
})

test('café seats are exclusive, table chat is isolated in streams and history, and leaving restores lobby',()=>{
 let time=10000;const s=createStore(':memory:'),room=createPetRoom(s.db,{now:()=>time})
 try{
  const users=Array.from({length:8},(_,i)=>sign(s,`cafe-${i}`).user),streams=users.map(()=>new Stream())
  users.forEach((u,i)=>{own(s,u);room.connect(u,streams[i])})
  const [a,b,c]=users
  assert.throws(()=>sit(room,a,{tableId:'fake',seat:0}),/không hợp lệ/)
  assert.throws(()=>sit(room,a,{tableId:'leaf',seat:6}),/không hợp lệ/)
  sit(room,a,{tableId:'leaf',seat:0})
  assert.throws(()=>sit(room,b,{tableId:'leaf',seat:0}),/Ghế này/)
  for(let i=1;i<6;i++)sit(room,users[i],{tableId:'leaf',seat:i})
  assert.equal(room.snapshot(a).players.filter(p=>p.tableId==='leaf').length,6)
  assert.throws(()=>sit(room,users[6],{tableId:'leaf',seat:2}),/Ghế này/)
  sit(room,c,{tableId:'sun',seat:0})
  const sent=room.chat(a,{text:'Chỉ bàn Tán Lá thấy <b>tin này</b>'})
  assert.equal(streams[1].events('chat').at(-1).id,sent.id)
  assert.equal(streams[2].events('chat').length,0)
  assert.equal(streams[6].events('chat').length,0)
  assert.equal(room.snapshot(b).messages.length,1)
  assert.equal(room.snapshot(c).messages.length,0)
  assert.equal(room.snapshot(users[6]).messages.length,0)
  assert.throws(()=>room.move(a,{x:50,y:60}),/Đứng dậy/)
  sit(room,b,{tableId:null})
  assert.equal(room.snapshot(b).messages.length,0)
  time+=1300;room.chat(a,{text:'Tin thứ hai'})
  assert.equal(streams[1].events('chat').length,1,'former guest receives no new table messages')
  room.chat(b,{text:'Xin chào sảnh'})
  assert.equal(streams[6].events('chat').at(-1).text,'Xin chào sảnh')
  assert.equal(streams[0].events('chat').at(-1).text,'Tin thứ hai','table receives no lobby chat')
  sit(room,users[6],{tableId:'leaf',seat:1})
  assert.equal(room.snapshot(users[6]).messages.length,2)
  sit(room,a,{tableId:null});assert.equal(room.snapshot(a).messages[0].text,'Xin chào sảnh')
  const me=room.snapshot(a).players.find(p=>p.id===room.snapshot(a).selfId)
  room.move(a,{x:me.x+1,y:me.y})
  assert.equal(streams[0].events('channel').at(-1).players.find(p=>p.id===me.id).tableId,null)
 }finally{room.close();s.close()}
})

test('fallback and multiple tabs share table membership; expired visits release seats',()=>{
 let time=10000;const s=createStore(':memory:'),room=createPetRoom(s.db,{now:()=>time})
 try{
  const a=sign(s,'cafe-fallback').user,b=sign(s,'cafe-stream').user;own(s,a);own(s,b)
  room.join(a,{visitId:'cafe-fallback-tab-001'});const stream=new Stream(),tab=new Stream();room.connect(b,stream);room.connect(b,tab)
  sit(room,b,{tableId:'cloud',seat:0});assert.equal(tab.events('channel').at(-1).players.find(p=>p.id===room.snapshot(b).selfId).tableId,'cloud')
  sit(room,a,{tableId:'cloud',seat:1});room.chat(b,{text:'Cùng bàn dù dùng polling'})
  assert.equal(room.join(a,{visitId:'cafe-fallback-tab-001'}).messages.length,1)
  time+=16000;room.snapshot(b)
  assert.equal(sit(room,b,{tableId:'cloud',seat:1}).players.filter(p=>p.tableId==='cloud').length,1)
 }finally{room.close();s.close()}
})

test('50 lobby places plus 24 exclusive seats; streams and polling share admission and full lobby protects standing',()=>{
 let time=10000;const s=createStore(':memory:'),room=createPetRoom(s.db,{now:()=>time})
 try{
  const tables=['leaf','sun','cloud','flower'],seated=[]
  for(let i=0;i<24;i++){const user=sign(s,`capacity-seat-${i}`).user;own(s,user);room.connect(user,new Stream());sit(room,user,{tableId:tables[Math.floor(i/6)],seat:i%6});seated.push(user)}
  const lobby=[]
  for(let i=0;i<50;i++){const user=sign(s,`capacity-lobby-${i}`).user;own(s,user);room.join(user,{visitId:`capacity-lobby-visit-${i}`});lobby.push(user)}
  const extra=sign(s,'capacity-extra').user;own(s,extra)
  assert.equal(room.snapshot(seated[0]).players.length,74)
  assert.throws(()=>room.join(extra,{visitId:'capacity-extra-visit'}),e=>e.status===429&&e.message.includes('50'))
  const rejected=new Stream();assert.throws(()=>room.connect(extra,rejected),e=>e.status===429);assert.equal(rejected.status,undefined,'reject before opening SSE')
  room.join(lobby[0],{visitId:'capacity-extra-tab-visit'});room.connect(seated[0],new Stream())
  assert.equal(room.snapshot(seated[0]).players.length,74,'tabs do not consume extra places')
  assert.throws(()=>sit(room,seated[0],{tableId:null}),e=>e.status===409&&e.message.includes('Sảnh'))
  assert.equal(room.snapshot(seated[0]).players.filter(p=>p.tableId).length,24,'failed standing preserves seat')
  room.leave(lobby[1],{visitId:'capacity-lobby-visit-1'})
  sit(room,seated[0],{tableId:null})
  assert.equal(room.snapshot(seated[0]).players.filter(p=>!p.tableId).length,50)
  sit(room,lobby[0],{tableId:'leaf',seat:0})
  room.join(extra,{visitId:'capacity-extra-visit'})
  assert.equal(room.snapshot(extra).players.length,74)
  time+=16000
  const newcomer=sign(s,'capacity-after-expiry').user;own(s,newcomer);room.connect(newcomer,new Stream())
  assert.ok(room.snapshot(newcomer).players.filter(p=>!p.tableId).length<=50,'expired polling visits release admission slots')
 }finally{room.close();s.close()}
})

test('drinks are shared per guest, follow seat changes and clear from tables on standing or disconnect',()=>{
 const s=createStore(':memory:'),room=createPetRoom(s.db)
 try{
  const a=sign(s,'drink-alice').user,b=sign(s,'drink-bob').user;own(s,a);own(s,b)
  const stream=new Stream(),observer=new Stream();const leave=room.connect(a,stream);room.connect(b,observer)
  assert.equal(room.snapshot(a).players.find(p=>p.id===room.snapshot(a).selfId).drinkId,null)
  sit(room,a,{tableId:'leaf',seat:0,drinkId:'pineapple-tea'})
  const self=()=>room.snapshot(a).players.find(p=>p.id===room.snapshot(a).selfId)
  assert.equal(self().drinkId,'pineapple-tea');assert.equal(observer.events('presence').at(-1).players.find(p=>p.id===self().id).drinkId,'pineapple-tea')
  assert.throws(()=>sit(room,a,{tableId:'sun',seat:2,drinkId:'not-on-menu'}),e=>e.status===400)
  assert.equal(self().tableId,'leaf');assert.equal(self().drinkId,'pineapple-tea')
  sit(room,b,{tableId:'sun',seat:2,drinkId:'berry-soda'})
  assert.throws(()=>sit(room,a,{tableId:'sun',seat:2,drinkId:'milk-coffee'}),e=>e.status===409)
  assert.equal(self().drinkId,'pineapple-tea','failed reservation never changes the drink')
  sit(room,a,{tableId:'leaf',seat:4});assert.equal(self().drinkId,'pineapple-tea');assert.equal(self().seat,4)
  sit(room,a,{tableId:'leaf',seat:4,drinkId:'matcha-milk'});assert.equal(self().drinkId,'matcha-milk')
  sit(room,a,{tableId:null});assert.equal(self().tableId,null);assert.equal(self().drinkId,'matcha-milk','favorite is remembered while standing')
  assert.equal(room.snapshot(b).players.filter(p=>p.tableId&&p.drinkId).length,1)
  sit(room,a,{tableId:'cloud',seat:5});leave();assert.equal(room.snapshot(b).players.filter(p=>p.tableId&&p.drinkId).length,1)
 }finally{room.close();s.close()}
})

test('ordering keeps only the chosen seat; drinks expire after 60 minutes without resetting on seat changes',()=>{
 let time=10000;const s=createStore(':memory:'),room=createPetRoom(s.db,{now:()=>time})
 try{
  const a=sign(s,'timed-drink').user,b=sign(s,'same-table-drink').user;own(s,a);own(s,b)
  const stream=new Stream(),other=new Stream();room.connect(a,stream);room.connect(b,other)
  const me=()=>room.snapshot(a).players.find(p=>p.id===room.snapshot(a).selfId)
  sit(room,a,{tableId:'leaf',seat:0,drinkId:'pineapple-tea'});const expiry=me().drinkExpiresAt
  assert.equal(expiry,time+3600000)
  sit(room,b,{tableId:'leaf',seat:1,drinkId:'berry-soda'})
  assert.equal(room.snapshot(a).players.filter(p=>p.tableId==='leaf').length,2,'other guests may use free seats at the same table')
  assert.throws(()=>sit(room,b,{tableId:'leaf',seat:0,drinkId:'milk-coffee'}),e=>e.status===409)
  time+=1800000;sit(room,a,{tableId:'sun',seat:4});assert.equal(me().drinkExpiresAt,expiry,'changing seats never renews the drink')
  sit(room,a,{tableId:null});time+=60000;sit(room,a,{tableId:'leaf',seat:3});assert.equal(me().drinkExpiresAt,expiry,'standing and sitting again keeps the original timer')
  time=expiry-1;assert.equal(me().drinkId,'pineapple-tea')
  time=expiry;assert.equal(me().drinkId,null);assert.equal(me().drinkExpiresAt,null);assert.equal(me().tableId,'leaf');assert.equal(me().seat,3,'drink expiry never ejects the guest')
  assert.ok(other.events('presence').at(-1).players.every(p=>p.drinkId===null),'all observers receive cleared drinks')
  sit(room,a,{tableId:'leaf',seat:3,drinkId:'matcha-milk'});assert.equal(me().drinkExpiresAt,time+3600000,'an explicit new order starts a new hour')
 }finally{room.close();s.close()}
})

test('explicit room exit immediately removes the last tab and its drink even if SSE proxy disconnect is delayed',()=>{
 const s=createStore(':memory:'),room=createPetRoom(s.db)
 try{
  const a=sign(s,'explicit-exit').user,b=sign(s,'exit-observer').user;own(s,a);own(s,b)
  const one=new Stream(),two=new Stream(),other=new Stream()
  room.connect(a,one,undefined,'explicit-visit-tab-0001');room.connect(a,two,undefined,'explicit-visit-tab-0002');room.connect(b,other)
  sit(room,a,{tableId:'leaf',seat:0,drinkId:'pineapple-tea'})
  room.leave(b,{visitId:'explicit-visit-tab-0001'});assert.equal(one.destroyed,false,'another account cannot close the owner connection')
  room.leave(a,{visitId:'explicit-visit-tab-0001'});assert.equal(one.destroyed,true);assert.equal(two.destroyed,false)
  assert.equal(room.snapshot(b).players.filter(p=>p.drinkId).length,1,'another active owner tab keeps the drink')
  room.leave(a,{visitId:'explicit-visit-tab-0002'});assert.equal(two.destroyed,true);assert.equal(room.snapshot(b).players.length,1)
  assert.ok(other.events('presence').at(-1).players.every(p=>!p.drinkId))
  sit(room,b,{tableId:'leaf',seat:0,drinkId:'berry-soda'});assert.equal(room.snapshot(b).players[0].drinkId,'berry-soda','the seat is reusable immediately')
 }finally{room.close();s.close()}
})

test('idle streams receive drink expiry without requiring a move or page refresh',async()=>{
 let time=10000;const s=createStore(':memory:'),room=createPetRoom(s.db,{now:()=>time})
 try{
  const a=sign(s,'idle-expiry').user;own(s,a);const stream=new Stream();room.connect(a,stream)
  sit(room,a,{tableId:'leaf',seat:0,drinkId:'pineapple-tea'});assert.equal(stream.events('presence').at(-1).players[0].drinkId,'pineapple-tea')
  time+=3600000
  await new Promise(resolve=>setTimeout(resolve,3200))
  const player=stream.events('presence').at(-1).players[0]
  assert.equal(player.drinkId,null);assert.equal(player.drinkExpiresAt,null);assert.equal(player.tableId,'leaf');assert.equal(player.seat,0)
 }finally{room.close();s.close()}
})

test('outside tables see a short activity indicator but never receive private message content',()=>{
 const s=createStore(':memory:'),room=createPetRoom(s.db)
 try{
  const users=['dots-sender','dots-same','dots-other','dots-lobby'].map(id=>{const u=sign(s,id).user;own(s,u);return u}),streams=users.map(u=>{const stream=new Stream();room.connect(u,stream);return stream})
  sit(room,users[0],{tableId:'leaf',seat:0});sit(room,users[1],{tableId:'leaf',seat:1});sit(room,users[2],{tableId:'sun',seat:0})
  const text='Bí mật tuyệt đối của bàn Tán Lá',message=room.chat(users[0],{text})
  assert.equal(streams[1].events('chat').at(-1).text,text)
  for(const i of [2,3]){assert.equal(streams[i].events('chat').length,0);assert.deepEqual(Object.keys(streams[i].events('activity').at(-1)).sort(),['playerId','until']);assert.ok(!JSON.stringify(streams[i].chunks).includes(text));const snapshot=room.snapshot(users[i]);assert.equal(snapshot.messages.length,0);assert.ok(snapshot.players.find(p=>p.id===message.playerId).chatUntil>message.at)}
 }finally{room.close();s.close()}
})
test('voice joins only a table, scopes signaling to current peer sessions, and validates audio-only payloads',()=>{
 const s=createStore(':memory:'),room=createPetRoom(s.db)
 try{
  const users=['voice-a','voice-b','voice-outside'].map(id=>{const u=sign(s,id).user;own(s,u);room.connect(u,new Stream());return u}),[a,b,c]=users
  const va='voice-session-alice-0001',vb='voice-session-bobby-0001',vc='voice-session-other-0001'
  assert.throws(()=>room.voice.join(a,{sessionId:va}),e=>e.status===409)
  sit(room,a,{tableId:'leaf',seat:0});sit(room,b,{tableId:'leaf',seat:1});sit(room,c,{tableId:'sun',seat:0})
  const one=room.voice.join(a,{sessionId:va}),two=room.voice.join(b,{sessionId:vb}),outside=room.voice.join(c,{sessionId:vc})
  assert.equal(two.peers.length,1);assert.equal(outside.peers.length,0)
  assert.throws(()=>room.voice.join(a,{sessionId:'voice-session-second-tab'}),e=>e.status===409)
  const offer={type:'offer',sdp:'v=0\r\nm=audio 9 UDP/TLS/RTP/SAVPF 111\r\n'}
  assert.throws(()=>room.voice.signal(a,{sessionId:va,to:outside.selfId,toSessionId:vc,description:offer}),e=>e.status===403)
  assert.throws(()=>room.voice.signal(a,{sessionId:va,to:two.selfId,toSessionId:'voice-session-stale-0001',description:offer}),e=>e.status===409)
  for(const sdp of ['v=0','v=0\r\nm=video 9 UDP/TLS/RTP/SAVPF 96\r\n',offer.sdp+'m=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\n'])assert.throws(()=>room.voice.signal(a,{sessionId:va,to:two.selfId,toSessionId:vb,description:{type:'offer',sdp}}),e=>e.status===400)
  room.voice.signal(a,{sessionId:va,to:two.selfId,toSessionId:vb,description:offer})
  const events=room.voice.poll(b,{sessionId:vb,after:0}).events;assert.equal(events.length,1);assert.equal(events[0].from,one.selfId);assert.equal(events[0].fromSessionId,va);assert.deepEqual(events[0].description,offer)
  assert.equal(room.voice.poll(c,{sessionId:vc,after:0}).events.length,0)
  assert.equal(room.voice.poll(b,{sessionId:vb,after:events[0].seq}).events.length,0)
  sit(room,b,{tableId:'sun',seat:1});assert.throws(()=>room.voice.poll(b,{sessionId:vb,after:0}),e=>e.status===409)
  assert.equal(room.voice.poll(a,{sessionId:va,after:0}).peers.length,0)
  assert.throws(()=>room.voice.signal(a,{sessionId:va,to:two.selfId,toSessionId:vb,description:offer}),e=>e.status===403)
  room.voice.leave(a,{sessionId:va});assert.equal(room.snapshot(a).players.find(p=>p.id===one.selfId).voiceActive,false)
 }finally{s.close();room.close()}
})
test('voice supports all six seats and invalidates streams on standing, exit, and heartbeat expiry',()=>{
 let time=10000;const s=createStore(':memory:'),room=createPetRoom(s.db,{now:()=>time})
 try{
  const users=Array.from({length:6},(_,i)=>{const u=sign(s,`mesh-${i}`).user;own(s,u);room.connect(u,new Stream(),undefined,`voice-mesh-visit-000${i}`);sit(room,u,{tableId:'leaf',seat:i});room.voice.join(u,{sessionId:`voice-mesh-session-000${i}`});return u})
  assert.equal(room.voice.poll(users[0],{sessionId:'voice-mesh-session-0000',after:0}).peers.length,5)
  sit(room,users[1],{tableId:null});assert.equal(room.voice.poll(users[0],{sessionId:'voice-mesh-session-0000',after:0}).peers.length,4)
  room.leave(users[2],{visitId:'voice-mesh-visit-0002'});assert.equal(room.voice.poll(users[0],{sessionId:'voice-mesh-session-0000',after:0}).peers.length,3)
  time+=15001;room.snapshot(users[0]);assert.throws(()=>room.voice.poll(users[0],{sessionId:'voice-mesh-session-0000',after:0}),e=>e.status===409)
  assert.ok(room.snapshot(users[0]).players.every(p=>!p.voiceActive))
 }finally{room.close();s.close()}
})
test('social hints go only to the two involved users, with no message payload or raw identity',()=>{
 const s=createStore(':memory:'),room=createPetRoom(s.db)
 try{
  const a=sign(s,'SocialA').user,b=sign(s,'SocialB').user,c=sign(s,'SocialC').user
  for(const u of [a,b,c])own(s,u)
  const streams=[new Stream(),new Stream(),new Stream()],stop=[a,b,c].map((u,i)=>room.connect(u,streams[i]))
  assert.equal(room.resolvePeer(a,room.snapshot(b).selfId),b.id)
  room.notifySocial([a.id,b.id])
  assert.equal(room.snapshot(a).socialRevision,1);assert.equal(room.snapshot(b).socialRevision,1);assert.equal(room.snapshot(c).socialRevision,0)
  assert.equal(streams[0].events('social').length,1);assert.equal(streams[1].events('social').length,1);assert.equal(streams[2].events('social').length,0)
  const payload=JSON.stringify(streams[0].events('social'));assert.ok(!payload.includes(a.id));assert.ok(!payload.includes('text'))
  stop.forEach(f=>f())
 }finally{room.close();s.close()}
})

test('the café remembers the chosen Dứa appearance separately from the Dứa & Friend pet', () => {
 const store=createStore(':memory:'), room=createPetRoom(store.db)
 try {
  const user=sign(store,'Roster').user
  own(store,user)
  const initial=room.join(user,{visitId:'cafe-lineup-room-test'}).players[0]
  assert.equal(initial.character.species,'data-starter-lime')
  assert.equal(initial.follower.species,'cat')
  const starter=store.shop.claimStarter(user).collection.find(card=>card.species==='sprout')
  const products=store.shop.snapshot(user).products
  const buy=id=>store.shop.buy(user,{productId:id,expectedPrice:products.find(p=>p.id===id).price,requestId:randomUUID()}).pull
  const friend=buy('mystery-egg'),dreamer=buy('dreamers-box')
  const choose=card=>store.shop.careCompanion(user,{action:'select',cardId:card.id})
  const join=()=>room.join(user,{visitId:'cafe-lineup-room-test'}).players[0]

  choose(starter)
  assert.equal(join().character.name,'Mầm Nhỏ')
  assert.equal(join().follower.species,'cat')
  choose(dreamer)
  choose(friend)
  assert.equal(join().character.species,dreamer.species)
  assert.equal(join().follower.species,friend.species)
  choose(starter)
  assert.equal(join().character.species,'sprout')
  assert.equal(join().follower.species,friend.species)
 } finally { room.close();store.close() }
})
