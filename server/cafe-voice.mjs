import {createHmac} from 'node:crypto'

// Audio is peer-to-peer. This server only relays short, table-scoped signaling.
export function createCafeVoice({players,now,fail,presence}){
 const sessions=new Map()
 const validId=value=>typeof value==='string'&&/^[A-Za-z0-9_-]{16,80}$/.test(value)
 const drop=userId=>sessions.delete(userId)
 const prune=()=>{let changed=false;for(const [id,s] of sessions)if(s.until<=now()||players.get(id)?.tableId!==s.tableId){sessions.delete(id);changed=true}return changed}
 const requireSession=(user,body)=>{const p=players.get(user.id),s=sessions.get(user.id);if(!p?.tableId||!s||s.sessionId!==body?.sessionId||s.tableId!==p.tableId||s.until<=now())fail(409,'Bạn đã rời mic của bàn. Bật mic lại nếu muốn trò chuyện nhé.');return s}
 const peers=(userId,s)=>[...sessions].filter(([id,v])=>id!==userId&&v.tableId===s.tableId&&v.until>now()&&players.get(id)?.tableId===s.tableId).map(([id,v])=>({id:players.get(id).id,sessionId:v.sessionId}))
 const iceServers=user=>{
  const servers=[{urls:'stun:stun.cloudflare.com:3478'}]
  const urls=(process.env.PET_ROOM_TURN_URLS??'').split(',').map(v=>v.trim()).filter(v=>/^turns?:[^\s]+$/.test(v)).slice(0,4),secret=process.env.PET_ROOM_TURN_SECRET
  if(urls.length&&secret){const username=`${Math.floor(now()/1000)+3600}:${players.get(user.id).id}`;servers.push({urls,username,credential:createHmac('sha1',secret).update(username).digest('base64')})}
  return servers
 }
 return {
  drop,prune,has:userId=>!!sessions.get(userId)&&sessions.get(userId).until>now(),
  join(user,body){
   if(prune())presence();const p=players.get(user.id)
   if(!p?.tableId)fail(409,'Ngồi vào một bàn trước khi bật mic nhé.')
   if(!validId(body?.sessionId))fail(400,'Phiên mic không hợp lệ.')
   const old=sessions.get(user.id)
   if(old&&old.sessionId!==body.sessionId)fail(409,'Mic của bạn đang mở ở cửa sổ khác. Tắt mic ở đó trước nhé.')
   const s=old??{sessionId:body.sessionId,tableId:p.tableId,events:[],seq:0,rateAt:now(),rateCount:0}
   s.until=now()+15000;sessions.set(user.id,s);presence()
   return {sessionId:s.sessionId,tableId:s.tableId,selfId:p.id,peers:peers(user.id,s),iceServers:iceServers(user)}
  },
  poll(user,body){
   if(prune())presence();const s=requireSession(user,body)
   if(!Number.isSafeInteger(body?.after)||body.after<0)fail(400,'Mốc nhận mic không hợp lệ.')
   s.until=now()+15000;s.events=s.events.filter(e=>e.at>now()-30000)
   return {sessionId:s.sessionId,tableId:s.tableId,peers:peers(user.id,s),events:s.events.filter(e=>e.seq>body.after)}
  },
  signal(user,body){
   const s=requireSession(user,body),p=players.get(user.id)
   const target=[...players].find(([,other])=>other.id===body?.to),recipient=target&&sessions.get(target[0])
   if(!target||target[0]===user.id||target[1].tableId!==s.tableId)fail(403,'Mic chỉ kết nối với người cùng bàn.')
   if(!recipient||recipient.until<=now()||recipient.sessionId!==body?.toSessionId||recipient.tableId!==s.tableId)fail(409,'Bạn cùng bàn đã rời phiên mic này.')
   let signal
   if(body.description&&!body.candidate){
    const d=body.description
    if(!['offer','answer'].includes(d.type)||typeof d.sdp!=='string'||d.sdp.length>16000||!/^m=audio\s/m.test(d.sdp)||/^m=(?:video|application)\s/m.test(d.sdp))fail(400,'Kết nối chỉ hỗ trợ âm thanh.')
    signal={description:{type:d.type,sdp:d.sdp}}
   }else if(body.candidate&&!body.description){
    const c=body.candidate
    if(typeof c.candidate!=='string'||c.candidate.length>2048||!(c.sdpMid===null||typeof c.sdpMid==='string'&&c.sdpMid.length<=64)||!(c.sdpMLineIndex===null||Number.isInteger(c.sdpMLineIndex)&&c.sdpMLineIndex>=0&&c.sdpMLineIndex<128))fail(400,'Thông tin kết nối mic không hợp lệ.')
    signal={candidate:{candidate:c.candidate,sdpMid:c.sdpMid,sdpMLineIndex:c.sdpMLineIndex,...(typeof c.usernameFragment==='string'&&c.usernameFragment.length<=256?{usernameFragment:c.usernameFragment}:{})}}
   }else fail(400,'Tín hiệu mic không hợp lệ.')
   if(now()-s.rateAt>=5000){s.rateAt=now();s.rateCount=0}
   if(++s.rateCount>80)fail(429,'Kết nối mic đang gửi quá nhanh. Thử lại sau một chút nhé.')
   recipient.events=recipient.events.filter(e=>e.at>now()-30000)
   if(recipient.events.length>=128)fail(429,'Bạn cùng bàn đang nhận kết nối chậm.')
   recipient.events.push({seq:++recipient.seq,at:now(),from:p.id,fromSessionId:s.sessionId,...signal})
   return {sent:true}
  },
  leave(user,body){const s=sessions.get(user.id);if(s&&s.sessionId===body?.sessionId){drop(user.id);presence()}return {left:true}},
  close(){sessions.clear()},
 }
}
