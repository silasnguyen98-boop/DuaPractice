import {createPetDuels} from './pet-duels.mjs'
import {createHash} from 'node:crypto'
const memberId=id=>createHash('sha256').update(`member:${id}`).digest('hex').slice(0,32)
const pair=(a,b)=>a<b?[a,b]:[b,a]
const fail=(status,message)=>{throw Object.assign(Error(message),{status})}
export function createPetSocial(db,{resolvePeer,notify=()=>{},now=()=>Date.now()}){
 db.exec(`CREATE TABLE IF NOT EXISTS pet_social_profiles(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,member_id TEXT NOT NULL UNIQUE);
 CREATE TABLE IF NOT EXISTS pet_social_links(low_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,high_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,status TEXT NOT NULL DEFAULT 'none' CHECK(status IN ('none','pending','accepted')),requester_id TEXT,requested_at INTEGER NOT NULL DEFAULT 0,created_at INTEGER NOT NULL,updated_at INTEGER NOT NULL,PRIMARY KEY(low_id,high_id),CHECK(low_id<high_id));
 CREATE INDEX IF NOT EXISTS pet_social_links_high ON pet_social_links(high_id,updated_at);
 CREATE INDEX IF NOT EXISTS pet_social_requests ON pet_social_links(requester_id,requested_at);
 CREATE TABLE IF NOT EXISTS pet_social_messages(id INTEGER PRIMARY KEY AUTOINCREMENT,low_id TEXT NOT NULL,high_id TEXT NOT NULL,sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,recipient_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,request_id TEXT NOT NULL,text TEXT NOT NULL,at INTEGER NOT NULL,UNIQUE(sender_id,request_id),FOREIGN KEY(low_id,high_id) REFERENCES pet_social_links(low_id,high_id) ON DELETE CASCADE);
 CREATE INDEX IF NOT EXISTS pet_social_thread ON pet_social_messages(low_id,high_id,id);
 CREATE INDEX IF NOT EXISTS pet_social_received ON pet_social_messages(recipient_id,id);
 CREATE INDEX IF NOT EXISTS pet_social_sent ON pet_social_messages(sender_id,at);
 CREATE TABLE IF NOT EXISTS pet_social_reads(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,low_id TEXT NOT NULL,high_id TEXT NOT NULL,last_id INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(user_id,low_id,high_id),FOREIGN KEY(low_id,high_id) REFERENCES pet_social_links(low_id,high_id) ON DELETE CASCADE);
 CREATE TABLE IF NOT EXISTS pet_social_blocks(blocker_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,blocked_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,PRIMARY KEY(blocker_id,blocked_id),CHECK(blocker_id<>blocked_id));
 CREATE TABLE IF NOT EXISTS pet_social_follows(follower_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,followed_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,PRIMARY KEY(follower_id,followed_id),CHECK(follower_id<>followed_id));
 CREATE INDEX IF NOT EXISTS pet_social_followed ON pet_social_follows(followed_id); `)
 const ping=ids=>{try{notify(ids)}catch{ /* Notification delivery must not invalidate a committed operation. */ }}
 const account=id=>db.prepare('SELECT id,COALESCE(display_name,name) AS name,image FROM users WHERE id=? AND disabled=0').get(id)
 const blocked=(a,b)=>!!db.prepare('SELECT 1 FROM pet_social_blocks WHERE (blocker_id=? AND blocked_id=?) OR (blocker_id=? AND blocked_id=?)').get(a,b,b,a)
 const linked=(a,b)=>db.prepare('SELECT * FROM pet_social_links WHERE low_id=? AND high_id=?').get(...pair(a,b))
 function peer(user,id){
  if(typeof id!=='string'||!/^[a-f0-9]{32}$/.test(id))fail(404,'Không tìm thấy người bạn này.')
  const p=db.prepare('SELECT user_id FROM pet_social_profiles WHERE member_id=?').get(id),target=p&&account(p.user_id)
  if(!target||target.id===user.id||!linked(user.id,target.id))fail(404,'Không tìm thấy cuộc trò chuyện của bạn.')
  return target
 }
 const follows=(from,to)=>!!db.prepare('SELECT 1 FROM pet_social_follows WHERE follower_id=? AND followed_id=?').get(from,to)
 function contact(user,target){
  const link=linked(user.id,target.id),mine=!!db.prepare('SELECT 1 FROM pet_social_blocks WHERE blocker_id=? AND blocked_id=?').get(user.id,target.id)
  return {id:memberId(target.id),name:target.name,image:target.image?.startsWith('https://')?target.image:null,friendStatus:link.status==='accepted'?'friends':link.status==='pending'?(link.requester_id===user.id?'outgoing':'incoming'):'none',blockedByMe:mine,canMessage:!blocked(user.id,target.id),following:follows(user.id,target.id),followsMe:follows(target.id,user.id)}
 }
 const duels=createPetDuels(db,{resolveContact:peer,canPlay:(user,target)=>resolvePeer(user,createHash('sha256').update(`dua-pet-room:${target.id}`).digest('hex').slice(0,24)),notify:ping,now})
 const present=(message,user)=>({id:message.id,text:message.text,at:message.at,mine:message.sender_id===user.id,...(message.sender_id===user.id?{requestId:message.request_id}:{})})
 const service={duels,
  meet(user,body){
   const target=account(resolvePeer(user,body?.playerId))
   if(!target||target.id===user.id)fail(404,'Người bạn này không còn ở trong quán.')
   const at=now(),ids=pair(user.id,target.id)
   db.exec('BEGIN IMMEDIATE')
   try{
    for(const id of [user.id,target.id])db.prepare('INSERT OR IGNORE INTO pet_social_profiles VALUES(?,?)').run(id,memberId(id))
    db.prepare('INSERT OR IGNORE INTO pet_social_links(low_id,high_id,created_at,updated_at) VALUES(?,?,?,?)').run(...ids,at,at)
    db.exec('COMMIT')
   }catch(e){db.exec('ROLLBACK');throw e}
   return {contact:contact(user,target)}
  },
  status(user){
   const unread=db.prepare(`SELECT COUNT(*) AS n FROM pet_social_messages m JOIN users u ON u.id=m.sender_id AND u.disabled=0 WHERE m.recipient_id=? AND m.id>COALESCE((SELECT last_id FROM pet_social_reads WHERE user_id=? AND low_id=m.low_id AND high_id=m.high_id),0) AND NOT EXISTS(SELECT 1 FROM pet_social_blocks b WHERE (b.blocker_id=? AND b.blocked_id=m.sender_id) OR (b.blocker_id=m.sender_id AND b.blocked_id=?))`).get(user.id,user.id,user.id,user.id).n
   const incomingRequests=db.prepare(`SELECT COUNT(*) AS n FROM pet_social_links l JOIN users u ON u.id=l.requester_id AND u.disabled=0 WHERE (low_id=? OR high_id=?) AND status='pending' AND requester_id<>? AND NOT EXISTS(SELECT 1 FROM pet_social_blocks b WHERE (b.blocker_id=? AND b.blocked_id=l.requester_id) OR (b.blocker_id=l.requester_id AND b.blocked_id=?))`).get(user.id,user.id,user.id,user.id,user.id).n
   return {unread,incomingRequests,duelInvites:duels.notifications(user)}
  },
  list(user,query=new URLSearchParams()){
   const offset=Number(query.get('offset')??0)
   if(!Number.isSafeInteger(offset)||offset<0||offset>100000)fail(400,'Trang liên hệ không hợp lệ.')
   const rows=db.prepare(`SELECT u.id,COALESCE(u.display_name,u.name) AS name,u.image,l.status,l.requester_id,
    (SELECT substr(text,1,120) FROM pet_social_messages WHERE low_id=l.low_id AND high_id=l.high_id ORDER BY id DESC LIMIT 1) AS preview,
    (SELECT MAX(id) FROM pet_social_messages WHERE low_id=l.low_id AND high_id=l.high_id) AS lastMessageId,
    (SELECT MAX(at) FROM pet_social_messages WHERE low_id=l.low_id AND high_id=l.high_id) AS at,
    (SELECT COUNT(*) FROM pet_social_messages m WHERE m.low_id=l.low_id AND m.high_id=l.high_id AND m.recipient_id=? AND m.id>COALESCE((SELECT last_id FROM pet_social_reads WHERE user_id=? AND low_id=l.low_id AND high_id=l.high_id),0)) AS unread,
    EXISTS(SELECT 1 FROM pet_social_blocks WHERE blocker_id=? AND blocked_id=u.id) AS blockedByMe,
    EXISTS(SELECT 1 FROM pet_social_blocks WHERE blocker_id=u.id AND blocked_id=?) AS blockedByPeer,
    EXISTS(SELECT 1 FROM pet_social_follows WHERE follower_id=? AND followed_id=u.id) AS following,
    EXISTS(SELECT 1 FROM pet_social_follows WHERE follower_id=u.id AND followed_id=?) AS followsMe
    FROM pet_social_links l JOIN users u ON u.id=CASE WHEN l.low_id=? THEN l.high_id ELSE l.low_id END
    WHERE (l.low_id=? OR l.high_id=?) AND u.disabled=0
    ORDER BY COALESCE((SELECT MAX(at) FROM pet_social_messages WHERE low_id=l.low_id AND high_id=l.high_id),l.updated_at) DESC,u.name,u.id LIMIT 101 OFFSET ?`).all(user.id,user.id,user.id,user.id,user.id,user.id,user.id,user.id,user.id,offset)
   const contacts=rows.slice(0,100).map(r=>({id:memberId(r.id),name:r.name,image:r.image?.startsWith('https://')?r.image:null,friendStatus:r.status==='accepted'?'friends':r.status==='pending'?(r.requester_id===user.id?'outgoing':'incoming'):'none',blockedByMe:!!r.blockedByMe,canMessage:!r.blockedByMe&&!r.blockedByPeer,following:!!r.following,followsMe:!!r.followsMe,preview:r.preview,lastMessageId:r.lastMessageId,at:r.at,unread:r.blockedByMe||r.blockedByPeer?0:r.unread}))
   return {contacts,...service.status(user),hasMore:rows.length>100,nextOffset:offset+100}
  },
  follow(user,id,body){
   const target=peer(user,id)
   if(typeof body?.following!=='boolean')fail(400,'Thao tác theo dõi không hợp lệ.')
   if(body.following){
    const result=db.prepare(`INSERT OR IGNORE INTO pet_social_follows
      SELECT ?,? WHERE NOT EXISTS(SELECT 1 FROM pet_social_blocks WHERE (blocker_id=? AND blocked_id=?) OR (blocker_id=? AND blocked_id=?))`)
      .run(user.id,target.id,user.id,target.id,target.id,user.id)
    if(!result.changes&&blocked(user.id,target.id))fail(403,'Không thể theo dõi tài khoản này.')
   }else db.prepare('DELETE FROM pet_social_follows WHERE follower_id=? AND followed_id=?').run(user.id,target.id)
   ping([user.id,target.id])
   return {contact:contact(user,target)}
  },
  friend(user,id,body){
   const target=peer(user,id),ids=pair(user.id,target.id),action=body?.action,at=now()
   if(!['request','accept','decline','cancel','remove'].includes(action))fail(400,'Thao tác kết bạn không hợp lệ.')
   db.exec('BEGIN IMMEDIATE')
   try{
    const link=linked(user.id,target.id)
    if(blocked(user.id,target.id))fail(403,'Không thể kết bạn với tài khoản này.')
    if(action==='request'){
     if(link.status==='accepted'||link.status==='pending'&&link.requester_id===user.id){db.exec('COMMIT');return {contact:contact(user,target)}}
     if(link.status==='pending')fail(409,'Bạn đã nhận lời mời từ người này. Chọn Chấp nhận để kết bạn nhé.')
     if(link.requested_at&&at-link.requested_at<30000)fail(429,'Bạn chờ một chút trước khi gửi lại lời mời nhé.')
     if(db.prepare('SELECT COUNT(*) AS n FROM pet_social_links WHERE requester_id=? AND requested_at>?').get(user.id,at-3600000).n>=20)fail(429,'Bạn đã gửi nhiều lời mời. Hãy quay lại sau nhé.')
     db.prepare("UPDATE pet_social_links SET status='pending',requester_id=?,requested_at=?,updated_at=? WHERE low_id=? AND high_id=?").run(user.id,at,at,...ids)
    }else if(action==='accept'){
     if(link.status==='accepted'){db.exec('COMMIT');return {contact:contact(user,target)}}
     if(link.status!=='pending'||link.requester_id===user.id)fail(409,'Không có lời mời để chấp nhận.')
     db.prepare("UPDATE pet_social_links SET status='accepted',updated_at=? WHERE low_id=? AND high_id=?").run(at,...ids)
    }else{
     if(link.status==='none'){db.exec('COMMIT');return {contact:contact(user,target)}}
     if(action==='decline'&&(link.status!=='pending'||link.requester_id===user.id)||action==='cancel'&&(link.status!=='pending'||link.requester_id!==user.id)||action==='remove'&&link.status!=='accepted')fail(409,'Trạng thái kết bạn vừa thay đổi. Bạn tải lại nhé.')
     db.prepare("UPDATE pet_social_links SET status='none',updated_at=? WHERE low_id=? AND high_id=?").run(at,...ids)
    }
    db.exec('COMMIT')
   }catch(e){db.exec('ROLLBACK');throw e}
   ping([user.id,target.id]);return {contact:contact(user,target)}
  },
  block(user,id,body){
   const target=peer(user,id)
   if(typeof body?.blocked!=='boolean')fail(400,'Thao tác không hợp lệ.')
   db.exec('BEGIN IMMEDIATE')
   try{
    if(body.blocked){db.prepare('INSERT OR IGNORE INTO pet_social_blocks VALUES(?,?)').run(user.id,target.id);db.prepare('DELETE FROM pet_social_follows WHERE (follower_id=? AND followed_id=?) OR (follower_id=? AND followed_id=?)').run(user.id,target.id,target.id,user.id);db.prepare("UPDATE pet_social_links SET status='none',updated_at=? WHERE low_id=? AND high_id=?").run(now(),...pair(user.id,target.id))}
    else db.prepare('DELETE FROM pet_social_blocks WHERE blocker_id=? AND blocked_id=?').run(user.id,target.id)
    db.exec('COMMIT')
   }catch(e){db.exec('ROLLBACK');throw e}
   ping([user.id,target.id]);return {contact:contact(user,target)}
  },
  messages(user,id,query){
   const target=peer(user,id),ids=pair(user.id,target.id),after=query.get('after'),before=query.get('before')
   const cursor=after??before
   if(after!==null&&before!==null||cursor!==null&&(!/^\d{1,16}$/.test(cursor)||!Number.isSafeInteger(Number(cursor))))fail(400,'Mốc tin nhắn không hợp lệ.')
   const rows=db.prepare(`SELECT * FROM pet_social_messages WHERE low_id=? AND high_id=? ${after!==null?'AND id>?':before!==null?'AND id<?':''} ORDER BY id ${after!==null?'ASC':'DESC'} LIMIT 51`).all(...ids,...(cursor===null?[]:[Number(cursor)]))
   const messages=rows.slice(0,50);if(after===null)messages.reverse()
   return {contact:contact(user,target),messages:messages.map(m=>present(m,user)),hasMore:rows.length>50}
  },
  send(user,id,body){
   const target=peer(user,id),text=typeof body?.text==='string'?body.text.trim():'',requestId=body?.requestId,at=now(),ids=pair(user.id,target.id)
   if(!text||[...text].length>1000||/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(text))fail(400,'Tin nhắn cần từ 1 đến 1.000 ký tự.')
   if(typeof requestId!=='string'||!/^[A-Za-z0-9_-]{16,80}$/.test(requestId))fail(400,'Mã gửi tin nhắn không hợp lệ.')
   db.exec('BEGIN IMMEDIATE')
   try{
    if(blocked(user.id,target.id))fail(403,'Không thể nhắn tin cho tài khoản này.')
    const old=db.prepare('SELECT * FROM pet_social_messages WHERE sender_id=? AND request_id=?').get(user.id,requestId)
    if(old){if(old.recipient_id!==target.id||old.text!==text)fail(409,'Mã gửi này đã dùng cho một tin nhắn khác.');db.exec('COMMIT');return {message:present(old,user),alreadySent:true}}
    const last=db.prepare('SELECT at FROM pet_social_messages WHERE sender_id=? ORDER BY at DESC LIMIT 1').get(user.id)
    if(last&&at-last.at<700||db.prepare('SELECT COUNT(*) AS n FROM pet_social_messages WHERE sender_id=? AND at>?').get(user.id,at-60000).n>=40)fail(429,'Bạn gửi hơi nhanh. Chờ một chút nhé.')
    const row=db.prepare('INSERT INTO pet_social_messages(low_id,high_id,sender_id,recipient_id,request_id,text,at) VALUES(?,?,?,?,?,?,?) RETURNING *').get(...ids,user.id,target.id,requestId,text,at)
    db.prepare('UPDATE pet_social_links SET updated_at=? WHERE low_id=? AND high_id=?').run(at,...ids)
    db.exec('COMMIT');ping([user.id,target.id]);return {message:present(row,user),alreadySent:false}
   }catch(e){db.exec('ROLLBACK');throw e}
  },
  read(user,id,body){
   const target=peer(user,id),ids=pair(user.id,target.id),lastId=body?.lastId
   if(!Number.isSafeInteger(lastId)||lastId<1||!db.prepare('SELECT 1 FROM pet_social_messages WHERE low_id=? AND high_id=? AND id=?').get(...ids,lastId))fail(400,'Mốc đã đọc không hợp lệ.')
   db.prepare('INSERT INTO pet_social_reads VALUES(?,?,?,?) ON CONFLICT(user_id,low_id,high_id) DO UPDATE SET last_id=MAX(last_id,excluded.last_id)').run(user.id,...ids,lastId)
   return {ok:true}
  },
  async handle({request,response,url,user,origin,json,readJson}){
   try{
    if(!user||user.disabled)fail(401,'Đăng nhập để kết bạn và nhắn tin.')
    if(request.method!=='GET'&&(request.headers.origin!==origin||!['same-origin','none',undefined].includes(request.headers['sec-fetch-site'])))fail(403,'Nguồn gửi không hợp lệ.')
    if(url.pathname==='/api/pet-social/status'&&request.method==='GET')return json(response,200,service.status(user))
    if(url.pathname==='/api/pet-social'&&request.method==='GET')return json(response,200,service.list(user,url.searchParams))
    if(url.pathname==='/api/pet-social/meet'&&request.method==='POST')return json(response,200,service.meet(user,await readJson(request,4096)))
    if(url.pathname==='/api/pet-social/challenges'&&request.method==='GET')return json(response,200,duels.list(user))
    const game=/^\/api\/pet-social\/challenges\/([a-f0-9-]{36})(?:\/(accept|decline|cancel|answer|forfeit))?$/.exec(url.pathname)
    if(game){
     if(request.method==='GET'&&!game[2])return json(response,200,duels.state(user,game[1]))
     if(request.method!=='POST'||!game[2])fail(405,'Phương thức không hợp lệ.')
     return json(response,200,duels.action(user,game[1],game[2],await readJson(request,4096)))
    }
    const invite=/^\/api\/pet-social\/([a-f0-9]{32})\/challenges$/.exec(url.pathname)
    if(invite){if(request.method!=='POST')fail(405,'Phương thức không hợp lệ.');return json(response,200,duels.create(user,invite[1],await readJson(request,4096)))}
    const match=/^\/api\/pet-social\/([a-f0-9]{32})\/(friend|follow|messages|read|block)$/.exec(url.pathname)
    if(!match)fail(404,'Không tìm thấy cuộc trò chuyện.')
    const [,id,action]=match
    if(action==='messages'&&request.method==='GET')return json(response,200,service.messages(user,id,url.searchParams))
    if(request.method!=='POST')fail(405,'Phương thức không hợp lệ.')
    const body=await readJson(request,8192)
    return json(response,200,action==='messages'?service.send(user,id,body):service[action](user,id,body))
   }catch(e){if(e.status)return json(response,e.status,{error:e.message});if(e.message==='BODY_TOO_LARGE'||e instanceof SyntaxError)return json(response,400,{error:'Nội dung gửi không hợp lệ.'});throw e}
  },
 }
 return service
}
