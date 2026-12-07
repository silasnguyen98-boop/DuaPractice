import {randomUUID} from 'node:crypto'
import {migrationHistory} from './database-consolidation.mjs'

function migrateMessageMetadata(db) {
 const history=migrationHistory(db,'world-chat')
 db.exec('BEGIN IMMEDIATE')
 try{
  if(history.record('message-metadata-v1')){
   db.exec(`ALTER TABLE world_chat_messages ADD COLUMN pinned_at INTEGER;
    ALTER TABLE world_chat_messages ADD COLUMN pinned_by TEXT;
    ALTER TABLE world_chat_messages ADD COLUMN pinned_payload TEXT;
    ALTER TABLE world_chat_messages ADD COLUMN reaction_version INTEGER NOT NULL DEFAULT 0;`)
   const exists=db.prepare("SELECT 1 FROM sqlite_schema WHERE type='table' AND name=?")
   if(exists.get('world_chat_pins')){
    db.exec(`INSERT INTO world_chat_messages(id,payload,created_at,pinned_at,pinned_by)
      SELECT id,payload,CAST(json_extract(payload,'$.at') AS INTEGER),pinned_at,pinned_by
      FROM world_chat_pins WHERE 1
      ON CONFLICT(id) DO UPDATE SET pinned_at=excluded.pinned_at,pinned_by=excluded.pinned_by,
      pinned_payload=CASE WHEN payload<>excluded.payload THEN excluded.payload END;
      DROP TABLE world_chat_pins;`)
   }
   if(exists.get('world_chat_reaction_versions')){
    db.exec(`UPDATE world_chat_messages AS message SET reaction_version=legacy.version
      FROM world_chat_reaction_versions AS legacy WHERE legacy.message_id=message.id;
      DROP TABLE world_chat_reaction_versions;`)
   }
   db.exec('CREATE INDEX world_chat_pinned_order ON world_chat_messages(pinned_at DESC,id) WHERE pinned_at IS NOT NULL')
  }
  db.exec('COMMIT')
 }catch(error){db.exec('ROLLBACK');throw error}
}

// Messages, attachments and reactions persist until explicitly deleted by an admin.
export function createWorldChat(db){
 db.exec('CREATE TABLE IF NOT EXISTS world_chat_images(id TEXT PRIMARY KEY,mime TEXT NOT NULL,data BLOB NOT NULL)')
 db.exec('CREATE TABLE IF NOT EXISTS world_chat_reactions(message_id TEXT NOT NULL,user_id TEXT NOT NULL,emoji TEXT NOT NULL,PRIMARY KEY(message_id,user_id))')
 db.exec('CREATE TABLE IF NOT EXISTS world_chat_messages(id TEXT PRIMARY KEY,payload TEXT NOT NULL,created_at INTEGER NOT NULL)')
 migrateMessageMetadata(db)
 const allowedReactions=['👍','❤️','😂','😮','😢','🎉']
 const reactionSummary=id=>{const counts=new Map(db.prepare('SELECT emoji,COUNT(*) AS count FROM world_chat_reactions WHERE message_id=? GROUP BY emoji').all(id).map(r=>[r.emoji,r.count]));return allowedReactions.flatMap(emoji=>counts.has(emoji)?[{emoji,count:counts.get(emoji)}]:[])}
 const decorate=(message,viewerId)=>({...message,reactions:reactionSummary(message.id),myReaction:viewerId?db.prepare('SELECT emoji FROM world_chat_reactions WHERE message_id=? AND user_id=?').get(message.id,viewerId)?.emoji??null:null,reactionVersion:db.prepare('SELECT reaction_version FROM world_chat_messages WHERE id=?').get(message.id)?.reaction_version??0})
 const pins=viewerId=>db.prepare('SELECT COALESCE(pinned_payload,payload) AS payload FROM world_chat_messages WHERE pinned_at IS NOT NULL ORDER BY pinned_at DESC,id').all().map(row=>decorate(JSON.parse(row.payload),viewerId))
 const clients=new Map(),lastSent=new Map()
 const messages={
  get(id){const row=db.prepare('SELECT payload FROM world_chat_messages WHERE id=?').get(id);return row?JSON.parse(row.payload):null},
  values(){return db.prepare('SELECT payload FROM world_chat_messages ORDER BY created_at,rowid').all().map(row=>JSON.parse(row.payload))},
  set(id,message){db.prepare('INSERT INTO world_chat_messages(id,payload,created_at) VALUES(?,?,?)').run(id,JSON.stringify(message),message.at)},
  delete(id){return Boolean(db.prepare('DELETE FROM world_chat_messages WHERE id=?').run(id).changes)},
 }
 const online=()=>new Set([...clients.values()].map(c=>c.user.id)).size
 const send=(response,type,data)=>{if(response.destroyed)return; if(response.writableLength>65536){response.destroy();return}response.write(`event: ${type}\ndata: ${JSON.stringify(data)}\n\n`)}
 const broadcast=(type,data)=>{for(const {response} of clients.values())send(response,type,data)}
 const presence=()=>broadcast('presence',{online:online()})
 return {
  notifyPrivate(userIds){const recipients=new Set(userIds);for(const client of clients.values())if(recipients.has(client.user.id))send(client.response,'private-changed',{})},
  async handle({request,response,url,user,origin,json,readJson,sessionUser}){
   if(!user)return json(response,401,{error:'Đăng nhập để tham gia chat thế giới.'})
   const imageRequest=/^\/api\/world-chat\/images\/([A-Za-z0-9_-]{1,128})$/.exec(url.pathname)
   if(request.method==='GET'&&imageRequest){
    const image=db.prepare('SELECT mime,data FROM world_chat_images WHERE id=?').get(imageRequest[1])
    if(!image)return json(response,404,{error:'Ảnh không còn khả dụng.'})
    response.writeHead(200,{'Content-Type':image.mime,'Content-Length':image.data.length,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'"});return response.end(image.data)
   }
   if(request.method==='GET'&&url.pathname==='/api/world-chat/stream'){
    if(request.headers.origin&&request.headers.origin!==origin)return json(response,403,{error:'Nguồn kết nối không hợp lệ.'})
    if(clients.size>=2000||[...clients.values()].filter(c=>c.user.id===user.id).length>=5)return json(response,429,{error:'Quá nhiều kết nối chat.'})
    response.writeHead(200,{'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-store, no-transform','Connection':'keep-alive','X-Accel-Buffering':'no'})
    response.flushHeaders();const id=randomUUID();clients.set(id,{response,user});send(response,'history',{messages:[...messages.values()].map(message=>decorate(message,user.id)),pins:pins(user.id)});presence()
    const timer=setInterval(()=>{const current=sessionUser();if(!current){response.end();return}send(response,'heartbeat',{online:online()})},15000);timer.unref()
    response.on('close',()=>{clearInterval(timer);clients.delete(id);if(![...clients.values()].some(c=>c.user.id===user.id))lastSent.delete(user.id);presence()})
    return
   }
   const reaction=/^\/api\/world-chat\/messages\/([A-Za-z0-9_-]{1,128})\/reaction$/.exec(url.pathname)
   if(reaction&&request.method==='PUT'){
    if(request.headers.origin!==origin||!['same-origin','none',undefined].includes(request.headers['sec-fetch-site']))return json(response,403,{error:'Nguồn gửi không hợp lệ.'})
    let body;try{body=await readJson(request,512)}catch{return json(response,400,{error:'Cảm xúc không hợp lệ.'})}
    if(!body||(body.emoji!==null&&!allowedReactions.includes(body.emoji)))return json(response,400,{error:'Chọn cảm xúc hợp lệ.'})
    const id=reaction[1]
    db.exec('BEGIN IMMEDIATE')
    let version
    try{
     const updated=db.prepare('UPDATE world_chat_messages SET reaction_version=reaction_version+1 WHERE id=? RETURNING reaction_version').get(id)
     if(!updated){db.exec('ROLLBACK');return json(response,404,{error:'Tin nhắn không còn khả dụng.'})}
     if(body.emoji===null)db.prepare('DELETE FROM world_chat_reactions WHERE message_id=? AND user_id=?').run(id,user.id)
     else db.prepare('INSERT INTO world_chat_reactions(message_id,user_id,emoji) VALUES(?,?,?) ON CONFLICT(message_id,user_id) DO UPDATE SET emoji=excluded.emoji').run(id,user.id,body.emoji)
     version=updated.reaction_version
     db.exec('COMMIT')
    }catch(error){db.exec('ROLLBACK');throw error}
    const update={id,reactions:reactionSummary(id),reactionVersion:version}
    for(const client of clients.values())send(client.response,'reactions',{...update,...(client.user.id===user.id?{myReaction:body.emoji}:{})})
    return json(response,200,{...update,myReaction:body.emoji})
   }
   const moderation=/^\/api\/world-chat\/(pins|messages)\/([A-Za-z0-9_-]{1,128})$/.exec(url.pathname)
   if(moderation&&((moderation[1]==='pins'&&request.method==='PUT')||request.method==='DELETE')){
    if(request.headers.origin!==origin)return json(response,403,{error:'Nguồn gửi không hợp lệ.'})
    if(user.role!=='admin')return json(response,403,{error:'Chỉ admin được ghim hoặc xóa tin nhắn.'})
    const [,resource,id]=moderation
    if(request.method==='PUT'){
     const pin=db.prepare(`UPDATE world_chat_messages
      SET pinned_by=CASE WHEN pinned_at IS NULL THEN ? ELSE pinned_by END,
      pinned_at=COALESCE(pinned_at,?) WHERE id=?`).run(user.id,Date.now(),id)
     if(!pin.changes)return json(response,404,{error:'Tin nhắn không còn khả dụng để ghim.'})
    }else if(resource==='pins'){
     const unpin=db.prepare('UPDATE world_chat_messages SET pinned_at=NULL,pinned_by=NULL,pinned_payload=NULL WHERE id=? AND pinned_at IS NOT NULL').run(id)
     if(!unpin.changes)return json(response,404,{error:'Không tìm thấy tin nhắn.'})
    }else{
     db.exec('BEGIN IMMEDIATE')
     try{
      if(!messages.delete(id)){db.exec('ROLLBACK');return json(response,404,{error:'Không tìm thấy tin nhắn.'})}
      db.prepare('DELETE FROM world_chat_images WHERE id=?').run(id)
      db.prepare('DELETE FROM world_chat_reactions WHERE message_id=?').run(id)
      db.exec('COMMIT')
     }catch(error){db.exec('ROLLBACK');throw error}
     broadcast('message-deleted',{id})
    }
    const current=pins(user.id);for(const client of clients.values())send(client.response,'pins',{pins:pins(client.user.id)});return json(response,200,{pins:current})
   }
   if(request.method==='POST'&&url.pathname==='/api/world-chat/messages'){
    if(request.headers.origin!==origin)return json(response,403,{error:'Nguồn gửi không hợp lệ.'})
    if(![...clients.values()].some(c=>c.user.id===user.id))return json(response,409,{error:'Đang kết nối lại chat. Bạn thử lại nhé.'})
    let body;try{body=await readJson(request,user.role==='admin'?1000000:4096)}catch{return json(response,400,{error:'Tin nhắn không hợp lệ.'})}
    if(!body||typeof body!=='object')return json(response,400,{error:'Tin nhắn không hợp lệ.'})
    let attachment=null
    if(body.attachment!=null){
     if(user.role!=='admin')return json(response,403,{error:'Chỉ admin được gửi ảnh trong chat.'})
     const match=typeof body.attachment==='string'&&/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(body.attachment)
     if(!match)return json(response,400,{error:'Chọn ảnh PNG, JPEG hoặc WebP hợp lệ.'})
     const data=Buffer.from(match[2],'base64'),mime=match[1]
     const valid=mime==='image/png'?data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):mime==='image/jpeg'?data[0]===255&&data[1]===216&&data[2]===255:data.toString('ascii',0,4)==='RIFF'&&data.toString('ascii',8,12)==='WEBP'
     if(!valid||data.length>700*1024||data.toString('base64')!==match[2])return json(response,400,{error:'Ảnh không hợp lệ hoặc vượt quá 700 KB.'})
     attachment={mime,data}
    }
    const text=typeof body.text==='string'?body.text.trim():''
    if((!text&&!attachment)||text.length>500||[...text].some(c=>{const code=c.charCodeAt(0);return code<32&&code!==9&&code!==10||code===127}))return json(response,400,{error:'Nhập tin nhắn từ 1 đến 500 ký tự.'})
    if(body.replyToId!=null&&(typeof body.replyToId!=='string'||body.replyToId.length>128))return json(response,400,{error:'Tin nhắn trả lời không hợp lệ.'})
    const target=body.replyToId==null?null:messages.get(body.replyToId)
    if(body.replyToId!=null&&!target)return json(response,409,{error:'Tin nhắn gốc không còn khả dụng. Bạn có thể gửi lại mà không trích dẫn.',code:'REPLY_UNAVAILABLE'})
    const now=Date.now();if(now-(lastSent.get(user.id)??0)<1500)return json(response,429,{error:'Chờ một chút trước khi gửi tiếp nhé.'})
    lastSent.set(user.id,now)
    const message={id:randomUUID(),name:user.name,image:user.image?.startsWith('https://')?user.image:null,avatarFrame:user.avatarFrame??null,text,at:now}
    if(attachment){db.prepare('INSERT INTO world_chat_images(id,mime,data) VALUES(?,?,?)').run(message.id,attachment.mime,attachment.data);message.attachment=`/api/world-chat/images/${message.id}`}
    if(target)message.replyTo={id:target.id,name:target.name,text:target.text.slice(0,180)||'[Ảnh]'}
    messages.set(message.id,message)
    broadcast('message',decorate(message,null));return json(response,201,{ok:true})
   }
   return json(response,405,{error:'Phương thức không được hỗ trợ.'})
  },
  close(){for(const {response} of clients.values())response.end();clients.clear();lastSent.clear()},
 }
}
