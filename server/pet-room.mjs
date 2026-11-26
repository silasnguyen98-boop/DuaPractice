import {createCafeCompanions} from './cafe-companions.mjs'
import {createCafeTeacher} from './cafe-teacher.mjs'
import {createCafeTreats} from './cafe-treats.mjs'
import {createCafeOrders} from './cafe-orders.mjs'
import {createCafeVoice} from './cafe-voice.mjs'
import {createHash,randomUUID,randomInt} from 'node:crypto'
import {CAFE_TABLES,CAFE_SEATS,CAFE_LOBBY_CAPACITY,cafeWalkIsClear,cafeWalkPoint} from '../shared/pet-cafe.mjs'
const roomId=id=>createHash('sha256').update(`dua-pet-room:${id}`).digest('hex').slice(0,24)
export function createPetRoom(db,{now=()=>Date.now()}={}){
 db.exec('CREATE TABLE IF NOT EXISTS pet_room_messages(id TEXT PRIMARY KEY,player_id TEXT NOT NULL,name TEXT NOT NULL,text TEXT NOT NULL,created_at INTEGER NOT NULL)')
 if(!db.prepare('PRAGMA table_info(pet_room_messages)').all().some(column=>column.name==='table_id'))db.exec('ALTER TABLE pet_room_messages ADD COLUMN table_id TEXT')
 const leases=new Map(),clients=new Map(),players=new Map(),lastChat=new Map(),lastMove=new Map(),socialRevisions=new Map(),treatRevisions=new Map()
 const fail=(status,message)=>{throw Object.assign(Error(message),{status})}
 const orders=createCafeOrders(db,{fail})
 const pet=createCafeCompanions(db)
 const saveMessage=message=>{
  db.prepare('INSERT INTO pet_room_messages(id,player_id,name,text,created_at,table_id) VALUES(?,?,?,?,?,?)').run(message.id,message.playerId,message.name,message.text,message.at,message.tableId)
  db.prepare('DELETE FROM pet_room_messages WHERE id IN (SELECT id FROM pet_room_messages ORDER BY created_at DESC,rowid DESC LIMIT -1 OFFSET 500)').run()
 }
 const publishMessage=message=>{
  for(const client of clients.values())if((players.get(client.userId)?.tableId??null)===message.tableId)send(client.response,'chat',message)
 }
 const history=user=>db.prepare('SELECT id,player_id AS playerId,name,text,created_at AS at,table_id AS tableId FROM pet_room_messages WHERE table_id IS ? ORDER BY created_at DESC,rowid DESC LIMIT 60').all(players.get(user.id)?.tableId??null).reverse()
 const publicPlayer=p=>({id:p.id,name:p.name,pet:p.pet,character:p.character,follower:p.follower,x:p.x,y:p.y,facing:p.facing,tableId:p.tableId??null,seat:p.seat??null,drinkId:p.drinkId??null,drinkExpiresAt:p.drinkExpiresAt??null,chatUntil:p.chatUntil??0,voiceActive:voice.has(p.userId)})
 const send=(response,event,data)=>{if(response.destroyed)return;if(response.writableLength>65536){response.destroy();return}response.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)}
 const broadcast=(event,data)=>{for(const c of clients.values())send(c.response,event,data)}
 const lobbyCount=()=>[...players.values()].filter(p=>!p.tableId).length
 const restoreSeat=order=>{
  if(!order?.tableId)return null
  const table=CAFE_TABLES.find(t=>t.id===order.tableId);if(!table)return null
  const candidates=[order.seat,...CAFE_SEATS.map((_,i)=>i).filter(i=>i!==order.seat)]
  const seat=candidates.find(i=>Number.isInteger(i)&&i>=0&&i<CAFE_SEATS.length&&![...players.values()].some(p=>p.tableId===table.id&&p.seat===i))
  return seat===undefined?null:{table,seat}
 }
 const admit=user=>{if(!players.has(user.id)&&lobbyCount()>=CAFE_LOBBY_CAPACITY&&!restoreSeat(orders.active(user.id,now())))fail(429,'Sảnh đã đủ 50 bạn. Bạn chờ một chút rồi thử vào lại nhé.')}
 const newPlayer=(user,companion)=>{
  const order=orders.active(user.id,now()),place=restoreSeat(order)
  const p={userId:user.id,id:roomId(user.id),name:user.name,pet:companion.active,character:companion.character,follower:companion.follower,...cafeWalkPoint({x:38+randomInt(25),y:57+randomInt(16)}),facing:1,movedAt:now()}
  if(order){p.orderId=order.id;p.drinkId=order.itemId;p.drinkExpiresAt=order.expiresAt;if(place){p.tableId=place.table.id;p.seat=place.seat;p.x=place.table.x+CAFE_SEATS[place.seat].x;p.y=place.table.y+CAFE_SEATS[place.seat].y;p.facing=CAFE_SEATS[place.seat].x>0?-1:1}orders.remember(order.id,p.tableId,p.seat)}
  return p
 }

 const roster=()=>[...players.values()].map(publicPlayer)
 const presence=()=>broadcast('presence',{players:roster()})
 const voice=createCafeVoice({players,now,fail,presence})
 const hasLease=userId=>[...leases.values()].some(l=>l.userId===userId&&l.until>now())
 function refreshCompanion(user){
  const player=players.get(user.id)
  if(!player)return
  const companion=pet(user)
  if(player.name===user.name&&JSON.stringify([player.pet,player.character,player.follower])===JSON.stringify([companion.active,companion.character,companion.follower]))return
  player.name=user.name
  player.pet=companion.active
  player.character=companion.character
  player.follower=companion.follower
  presence()
 }
 const cleanPresence=userId=>{if(![...clients.values()].some(c=>c.userId===userId)&&!hasLease(userId)){players.delete(userId);socialRevisions.delete(userId);treatRevisions.delete(userId);voice.drop(userId);lastMove.delete(userId)}}
 const prune=()=>{for(const [id,at] of lastChat)if(now()-at>60000)lastChat.delete(id);let changed=voice.prune();for(const p of players.values())if(p.drinkId&&p.drinkExpiresAt<=now()){p.drinkId=null;p.drinkExpiresAt=null;p.orderId=null;changed=true}for(const [id,l] of leases)if(l.until<=now()){leases.delete(id);cleanPresence(l.userId);changed=true}if(changed)presence()}
 const teacher=createCafeTeacher(db,{now,fail,broadcast:()=>{
  for(const client of clients.values())send(client.response,'teacher',teacher.snapshot({id:client.userId}))
 }})
 const cleanup=setInterval(prune,3000);cleanup.unref()
 const teacherTimer=setInterval(()=>{
  try{teacher.advance(players.size>0)}catch(error){console.error('Chưa chốt được lượt SQL tại Tiệm Trà:',error.message)}
 },500);teacherTimer.unref()
 const active=user=>{prune();const p=players.get(user.id);if(!p)fail(409,'Kết nối lại sân chơi trước khi tương tác.');return p}
 const detach=id=>{const client=clients.get(id);if(!client)return;clients.delete(id);clearInterval(client.timer);cleanPresence(client.userId);presence()}
 const treats=createCafeTreats(db,{players,active,orders,now,fail,notify:ids=>{for(const id of ids){if(!players.has(id))continue;treatRevisions.set(id,(treatRevisions.get(id)??0)+1);for(const c of clients.values())if(c.userId===id)send(c.response,'treats',{revision:treatRevisions.get(id)})}}})
 const snapshot=user=>{prune();const companion=pet(user);return {selfId:roomId(user.id),socialRevision:socialRevisions.get(user.id)??0,treatRevision:treatRevisions.get(user.id)??0,pet:companion.active,players:roster(),messages:history(user),teacher:teacher.snapshot(user),coins:orders.wallet(user.id).coins,activeOrderId:players.get(user.id)?.orderId??null}}
 return {snapshot,voice,treats,refreshCompanion,
  resolvePeer(user,playerId){
   active(user)
   const target=[...players.values()].find(p=>p.id===playerId&&p.userId!==user.id)
   if(!target)fail(404,'Người bạn này không còn ở trong quán.')
   return target.userId
  },
  notifySocial(userIds){const recipients=new Set(userIds);for(const id of recipients)if(players.has(id))socialRevisions.set(id,(socialRevisions.get(id)??0)+1);for(const c of clients.values())if(recipients.has(c.userId))send(c.response,'social',{at:now(),revision:socialRevisions.get(c.userId)??0})},
  join(user,body){
   const companion=pet(user);prune()
   if(typeof body?.visitId!=='string'||!/^[A-Za-z0-9_-]{16,80}$/.test(body.visitId))fail(400,'Yêu cầu vào sân không hợp lệ.')
   admit(user)
   const key=`${user.id}:${body.visitId}`
   if(!leases.has(key)&&[...leases.values()].filter(l=>l.userId===user.id).length>=3)fail(429,'Bạn đang mở quá nhiều cửa sổ sân chơi.')
   const fresh=!players.has(user.id)
   leases.set(key,{userId:user.id,until:now()+15000})
   if(fresh)players.set(user.id,newPlayer(user,companion))
   const p=players.get(user.id);p.name=user.name;p.pet=companion.active;p.character=companion.character;p.follower=companion.follower
   if(fresh){teacher.advance(true);presence()}
   return snapshot(user)
  },
  leave(user,body){
   if(typeof body?.visitId==='string'){
    leases.delete(`${user.id}:${body.visitId}`)
    for(const [id,client] of [...clients])if(client.userId===user.id&&client.visitId===body.visitId){client.response.end();detach(id)}
   }
   if(body?.exit===true&&![...clients.values()].some(c=>c.userId===user.id)&&!hasLease(user.id))orders.end(user.id,now())
   cleanPresence(user.id);presence();return {left:true}
  },

  connect(user,response,sessionUser=()=>user,visitId){
   if(visitId!==undefined&&(typeof visitId!=='string'||!/^[A-Za-z0-9_-]{16,80}$/.test(visitId)))fail(400,'Mã lượt ghé quán không hợp lệ.')
   const companion=pet(user);prune()
   for(const [id,at] of lastChat)if(now()-at>60000)lastChat.delete(id)
   if(clients.size>=240||[...clients.values()].filter(c=>c.userId===user.id).length>=3)fail(429,'Bạn đang mở quá nhiều cửa sổ sân chơi.')
   admit(user)
   const id=randomUUID()
   response.writeHead(200,{'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-store, no-transform',Connection:'keep-alive','X-Accel-Buffering':'no'});response.flushHeaders()
   if(!players.has(user.id)){players.set(user.id,newPlayer(user,companion));teacher.advance(true)}
   const timer=setInterval(()=>{try{const current=sessionUser();if(!current||current.disabled){response.end();detach(id);return}refreshCompanion(current);send(response,'heartbeat',{at:now()})}catch{response.end();detach(id)}},15000);timer.unref()
   clients.set(id,{response,userId:user.id,timer,visitId});response.on('close',()=>detach(id))
   send(response,'snapshot',snapshot(user));presence()
   return ()=>{response.end();detach(id)}
  },
  move(user,body){
   const p=active(user),at=now()
   if(p.tableId)fail(409,'Đứng dậy trước khi đi dạo nhé.')
   if(!Number.isFinite(body?.x)||!Number.isFinite(body?.y)||body.x<8||body.x>92||body.y<30||body.y>86)fail(400,'Điểm đến nằm ngoài sân chơi.')
   if(at-(lastMove.get(user.id)??-Infinity)<65)fail(429,'Bé cần chậm lại một chút.')
   const distance=Math.hypot(body.x-p.x,body.y-p.y),allowed=3+Math.min(1,(at-p.movedAt)/1000)*22
   if(distance>allowed)fail(400,'Đi từng bước nhỏ trong sân nhé.')
   if(!cafeWalkIsClear(p,body))fail(400,'Đi vòng quanh cây thông nhé.')
   lastMove.set(user.id,at);p.facing=body.x===p.x?p.facing:body.x>p.x?1:-1;p.x=body.x;p.y=body.y;p.movedAt=at
   const update={id:p.id,x:p.x,y:p.y,facing:p.facing,at};broadcast('move',update);return update
  },
  seat(user,body){
   const p=active(user)
   const oldTable=p.tableId??null
   if(body?.tableId===null){
    if(p.tableId&&lobbyCount()>=CAFE_LOBBY_CAPACITY)fail(409,'Sảnh đang đủ 50 bạn. Bạn có thể ở lại bàn, đổi bàn hoặc rời quán; thử đứng dậy khi sảnh có chỗ nhé.')
    if(p.orderId)orders.remember(p.orderId,null,null)
    if(p.tableId){const table=CAFE_TABLES.find(t=>t.id===p.tableId);p.x=table.x;p.y=table.y+13;p.tableId=null;p.seat=null;p.movedAt=now()}
   }else{
    const table=CAFE_TABLES.find(t=>t.id===body?.tableId),seat=body?.seat
    if(!table||!Number.isInteger(seat)||seat<0||seat>=CAFE_SEATS.length)fail(400,'Ghế không hợp lệ.')
    const validateSeat=()=>{if([...players.values()].some(other=>other.id!==p.id&&other.tableId===table.id&&other.seat===seat))fail(409,'Ghế này vừa có bạn ngồi. Chọn ghế khác nhé.')}
    if(body.drinkId!==undefined){
     const purchase=body.treatId?treats.redeem(user,body,validateSeat):orders.buy(user,body,validateSeat,now())
     if(purchase.alreadyPurchased)return {...snapshot(user),...purchase}
     p.drinkId=purchase.order.itemId;p.drinkExpiresAt=purchase.order.expiresAt;p.orderId=purchase.order.id
     p.tableId=table.id;p.seat=seat;p.x=table.x+CAFE_SEATS[seat].x;p.y=table.y+CAFE_SEATS[seat].y;p.facing=CAFE_SEATS[seat].x>0?-1:1;p.movedAt=now();orders.remember(p.orderId,p.tableId,p.seat)
     if((p.tableId??null)!==oldTable)voice.drop(user.id)
     presence();const value={...snapshot(user),...purchase}
     for(const c of clients.values())if(c.userId===user.id)send(c.response,'channel',value)
     return value
    }
    validateSeat()
    if(!p.orderId||!p.drinkId||p.drinkExpiresAt<=now())fail(409,'Bạn cần đặt nước hoặc đồ ăn trước khi chọn ghế nhé.')
    p.tableId=table.id;p.seat=seat;p.x=table.x+CAFE_SEATS[seat].x;p.y=table.y+CAFE_SEATS[seat].y;p.facing=CAFE_SEATS[seat].x>0?-1:1;p.movedAt=now();orders.remember(p.orderId,p.tableId,p.seat)
   }
   if((p.tableId??null)!==oldTable)voice.drop(user.id)
   presence()
   const value=snapshot(user)
   for(const c of clients.values())if(c.userId===user.id)send(c.response,'channel',value)
   return value
  },
  chat(user,body){
   const p=active(user),text=typeof body?.text==='string'?body.text.trim():''
   if(!text||[...text].length>240||[...text].some(c=>c.charCodeAt(0)<32&&![9,10,13].includes(c.charCodeAt(0))))fail(400,'Tin nhắn cần từ 1 đến 240 ký tự.')
   const at=now();if(at-(lastChat.get(user.id)??-Infinity)<1200)fail(429,'Chờ một chút trước khi gửi tin tiếp nhé.')
   const message={id:randomUUID(),playerId:p.id,name:user.name,text,at,tableId:p.tableId??null}
   saveMessage(message)
   p.chatUntil=at+3000;broadcast('activity',{playerId:p.id,until:p.chatUntil})
   lastChat.set(user.id,at);publishMessage(message);return message
  },
  close(){voice.close();clearInterval(cleanup);clearInterval(teacherTimer);leases.clear();for(const c of clients.values()){clearInterval(c.timer);c.response.end()}clients.clear();players.clear();lastChat.clear();lastMove.clear();socialRevisions.clear()},
  async handle({request,response,url,user,origin,json,readJson,sessionUser}){
   try{
    if(!user||user.disabled)fail(401,'Đăng nhập để cùng bé vào khu nuôi thú.')
    if(request.method==='GET'&&url.pathname==='/api/pet-room/teacher/lessons'){active(user);return json(response,200,teacher.lessons(user))}
    if(request.method==='GET'&&url.pathname==='/api/pet-room/treats')return json(response,200,treats.list(user))
    if(request.method==='GET'&&url.pathname==='/api/pet-room')return json(response,200,snapshot(user))
    if(request.method==='GET'&&url.pathname==='/api/pet-room/stream'){
     if(request.headers.origin&&request.headers.origin!==origin)fail(403,'Nguồn kết nối không hợp lệ.')
     this.connect(user,response,sessionUser,url.searchParams.get('visitId')??undefined);return
    }
    if(request.method!=='POST')fail(405,'Phương thức không hợp lệ.')
    if(request.headers.origin!==origin||!['same-origin','none',undefined].includes(request.headers['sec-fetch-site']))fail(403,'Nguồn gửi không hợp lệ.')
    const body=await readJson(request,url.pathname==='/api/pet-room/voice/signal'?32768:2048)
    if(['/api/pet-room/teacher/play','/api/pet-room/teacher/study'].includes(url.pathname)){
     if(sessionUser&&!sessionUser())fail(401,'Bạn cần đăng nhập lại.')
     const player=active(user)
     if (url.pathname.endsWith('/study')) return json(response,200,teacher.study(user,body))
     if (player.tableId) fail(409,'Về sảnh chung để trả lời câu hỏi nhé.')
     let message
     const result=teacher.play(user,body,(choice,answer,at)=>{
      message={id:randomUUID(),playerId:player.id,name:user.name,text:`Chọn ${'ABCD'[choice]} · ${answer}`,at,tableId:null}
      saveMessage(message)
     })
     if(message)publishMessage(message)
     return json(response,200,result)
    }
    if(url.pathname.startsWith('/api/pet-room/voice/')){
     if(url.pathname==='/api/pet-room/voice/leave')return json(response,200,voice.leave(user,body))
     active(user)
     const action=url.pathname.slice('/api/pet-room/voice/'.length)
     if(!['join','poll','signal'].includes(action))fail(404,'Không tìm thấy thao tác mic.')
     return json(response,200,voice[action](user,body))
    }
    if(url.pathname==='/api/pet-room/treats')return json(response,200,body.action?treats.close(user,body):treats.create(user,body))
    if(url.pathname==='/api/pet-room/join')return json(response,200,this.join(user,body))
    if(url.pathname==='/api/pet-room/leave')return json(response,200,this.leave(user,body))
    if(url.pathname==='/api/pet-room/move')return json(response,200,this.move(user,body))
    if(url.pathname==='/api/pet-room/seat')return json(response,200,this.seat(user,body))
    if(url.pathname==='/api/pet-room/chat')return json(response,200,this.chat(user,body))
    fail(404,'Không tìm thấy thao tác.')
   }catch(error){if(error.status)return json(response,error.status,{error:error.message,code:error.code});if(error.message==='BODY_TOO_LARGE'||error instanceof SyntaxError)return json(response,400,{error:'Nội dung gửi không hợp lệ.'});throw error}
  },
 }
}
