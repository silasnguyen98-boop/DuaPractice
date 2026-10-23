import {randomUUID} from 'node:crypto'
const ttl=30*60*1000
const fail=(status,message)=>{throw Object.assign(new Error(message),{status})}
// Process-local only: never serialize chat into SQLite, rewards or application logs.
export function createArenaChat(){
 const rooms=new Map(),senders=new Map()
 let timer
 function prune(now){
  for(const [id,messages]of rooms){const fresh=messages.filter(m=>m.at>now-ttl);if(fresh.length)rooms.set(id,fresh);else rooms.delete(id)}
  for(const [id,at]of senders)if(at<=now-2000)senders.delete(id)
  if(!rooms.size&&timer){clearInterval(timer);timer=undefined}
 }
 return {
  forget(roomId){rooms.delete(roomId);if(!rooms.size&&timer){clearInterval(timer);timer=undefined}},
  read(roomId,userId,now){prune(now);return (rooms.get(roomId)??[]).map(({userId:sender,...message})=>({...message,isYou:sender===userId}))},
  send(roomId,user,text,now){
   prune(now)
   if(typeof text!=='string'||!text.trim()||text.length>500)fail(400,'Tin nhắn cần có từ 1 đến 500 ký tự.')
   if(senders.has(user.id))fail(429,'Bạn gửi hơi nhanh. Chờ 2 giây rồi gửi tiếp nhé.')
   if(!rooms.has(roomId)&&rooms.size>=256)fail(503,'Chat đang bận. Bạn thử lại sau nhé.')
   if(senders.size>=10000)fail(503,'Chat đang bận. Bạn thử lại sau nhé.')
   const messages=rooms.get(roomId)??[]
   messages.push({id:randomUUID(),userId:user.id,name:String(user.name??'Người chơi').slice(0,100),text:text.trim(),at:now})
   rooms.set(roomId,messages.slice(-50));senders.set(user.id,now)
   if(!timer){const startedAt=Date.now(),logicalStart=now;timer=setInterval(()=>prune(logicalStart+Date.now()-startedAt),60000);timer.unref()}
   return this.read(roomId,user.id,now)
  }
 }
}
