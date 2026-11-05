// One private support thread per learner, shared by the admin team.
const emojis=new Set(['👍','❤️','😂','😮','😢','🎉'])
export function createInbox(db) {
 db.exec(`CREATE TABLE IF NOT EXISTS inbox_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, from_admin INTEGER NOT NULL,
  text TEXT NOT NULL, at INTEGER NOT NULL);
  CREATE INDEX IF NOT EXISTS inbox_thread ON inbox_messages(user_id,id);
  CREATE TABLE IF NOT EXISTS inbox_reads(viewer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,last_id INTEGER NOT NULL,PRIMARY KEY(viewer_id,user_id));
  CREATE TABLE IF NOT EXISTS inbox_images(message_id INTEGER PRIMARY KEY REFERENCES inbox_messages(id) ON DELETE CASCADE,mime TEXT NOT NULL,data BLOB NOT NULL);
  CREATE TABLE IF NOT EXISTS inbox_reactions(message_id INTEGER NOT NULL REFERENCES inbox_messages(id) ON DELETE CASCADE,viewer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,emoji TEXT NOT NULL,PRIMARY KEY(message_id,viewer_id));`)
 const columns=new Set(db.prepare('PRAGMA table_info(inbox_messages)').all().map(column=>column.name))
 if(!columns.has('reply_to'))db.exec('ALTER TABLE inbox_messages ADD COLUMN reply_to INTEGER')
 if(!columns.has('pinned'))db.exec('ALTER TABLE inbox_messages ADD COLUMN pinned INTEGER NOT NULL DEFAULT 0')
 const select=`SELECT id,text,at,from_admin AS fromAdmin,reply_to AS replyToId,pinned,EXISTS(SELECT 1 FROM inbox_images WHERE message_id=inbox_messages.id) AS hasImage FROM inbox_messages`
 const decorate=(row,viewer)=>{
  const {replyToId,hasImage,...message}=row
  const reactions=db.prepare('SELECT emoji,COUNT(*) AS count FROM inbox_reactions WHERE message_id=? GROUP BY emoji').all(row.id)
  const myReaction=db.prepare('SELECT emoji FROM inbox_reactions WHERE message_id=? AND viewer_id=?').get(row.id,viewer)?.emoji??null
  const reply=replyToId?db.prepare('SELECT id,text,from_admin AS fromAdmin FROM inbox_messages WHERE id=? AND user_id=(SELECT user_id FROM inbox_messages WHERE id=?)').get(replyToId,row.id):null
  return {...message,reactions,myReaction,...(reply?{replyTo:{...reply,text:reply.text||'[Ảnh]'}}:{}),...(hasImage?{attachment:`/api/inbox/${encodeURIComponent(db.prepare('SELECT user_id FROM inbox_messages WHERE id=?').get(row.id).user_id)}/messages/${row.id}/image`}:{})}
 }
 return {async handle({request,response,url,user,origin,json,readJson}) {
  if(!user)return json(response,401,{error:'Vui lòng đăng nhập để mở inbox.'})
  const admin=user.role==='admin'
  if(request.method!=='GET'&&(request.headers.origin!==origin||!['same-origin','none',undefined].includes(request.headers['sec-fetch-site'])))return json(response,403,{error:'Nguồn gửi không hợp lệ.'})
  if(url.pathname==='/api/inbox'&&request.method==='GET'){
   const unread=db.prepare(`SELECT COUNT(*) AS n FROM inbox_messages m WHERE ${admin?'m.from_admin=0':'m.user_id=? AND m.from_admin=1'} AND m.id>COALESCE((SELECT last_id FROM inbox_reads r WHERE r.viewer_id=? AND r.user_id=m.user_id),0)`).get(...(admin?[]:[user.id]),user.id).n
   if(!admin)return json(response,200,{unread,contacts:[{id:user.id,name:'DUA Edu'}]})
   const q=(url.searchParams.get('q')??'').trim().slice(0,100)
   const contacts=db.prepare(`SELECT u.id,COALESCE(u.display_name,u.name) AS name,u.image,
    (SELECT CASE WHEN text='' THEN '[Ảnh]' ELSE text END FROM inbox_messages WHERE user_id=u.id ORDER BY id DESC LIMIT 1) AS preview,
    (SELECT at FROM inbox_messages WHERE user_id=u.id ORDER BY id DESC LIMIT 1) AS at,
    (SELECT COUNT(*) FROM inbox_messages m WHERE m.user_id=u.id AND m.from_admin=0 AND m.id>COALESCE((SELECT last_id FROM inbox_reads WHERE viewer_id=? AND user_id=u.id),0)) AS unread
    FROM users u WHERE u.role!='admin' AND u.disabled=0 AND (?!='' OR EXISTS(SELECT 1 FROM inbox_messages WHERE user_id=u.id)) AND (instr(lower(u.name),lower(?))>0 OR instr(lower(u.email),lower(?))>0 OR instr(lower(COALESCE(u.display_name,'')),lower(?))>0)
    ORDER BY (SELECT MAX(id) FROM inbox_messages WHERE user_id=u.id) DESC,u.name LIMIT 50`).all(user.id,q,q,q,q)
   return json(response,200,{unread,contacts})
  }
  const match=/^\/api\/inbox\/([^/]+)\/(messages|read)(?:\/(\d+)(?:\/(reaction|pin|image))?)?$/.exec(url.pathname)
  if(!match)return json(response,404,{error:'Không tìm thấy inbox.'})
  const targetId=match[1]
  if(!admin&&targetId!==user.id)return json(response,403,{error:'Bạn chỉ được nhắn với admin.'})
  const target=db.prepare('SELECT role,disabled FROM users WHERE id=?').get(targetId)
  if(!target||target.disabled||target.role==='admin')return json(response,404,{error:'Không tìm thấy hội thoại với user.'})
  if(match[3]){
   if(match[2]!=='messages')return json(response,404,{error:'Không tìm thấy tin nhắn.'})
   const id=Number(match[3]),message=db.prepare(select+' WHERE user_id=? AND id=?').get(targetId,id)
   if(!message)return json(response,404,{error:'Tin nhắn không còn khả dụng.'})
   const action=match[4]
   if(action==='image'&&request.method==='GET'){
    const image=db.prepare('SELECT mime,data FROM inbox_images WHERE message_id=?').get(id)
    if(!image)return json(response,404,{error:'Ảnh không còn khả dụng.'})
    response.writeHead(200,{'Content-Type':image.mime,'Content-Length':image.data.length,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'"});return response.end(image.data)
   }
   if(action==='reaction'&&request.method==='PUT'){
    let body;try{body=await readJson(request,200)}catch{return json(response,400,{error:'Cảm xúc không hợp lệ.'})}
    if(body?.emoji!==null&&!emojis.has(body?.emoji))return json(response,400,{error:'Cảm xúc không hợp lệ.'})
    if(body.emoji===null)db.prepare('DELETE FROM inbox_reactions WHERE message_id=? AND viewer_id=?').run(id,user.id)
    else db.prepare('INSERT INTO inbox_reactions VALUES(?,?,?) ON CONFLICT(message_id,viewer_id) DO UPDATE SET emoji=excluded.emoji').run(id,user.id,body.emoji)
    return json(response,200,{message:decorate(message,user.id)})
   }
   if(action==='pin'&&request.method==='PUT'){
    if(!admin)return json(response,403,{error:'Chỉ admin được ghim tin nhắn.'})
    let body;try{body=await readJson(request,200)}catch{return json(response,400,{error:'Dữ liệu không hợp lệ.'})}
    if(typeof body?.pinned!=='boolean')return json(response,400,{error:'Trạng thái ghim không hợp lệ.'})
    if(body.pinned&&!message.pinned&&db.prepare('SELECT COUNT(*) AS n FROM inbox_messages WHERE user_id=? AND pinned=1').get(targetId).n>=5)return json(response,400,{error:'Mỗi hội thoại ghim tối đa 5 tin nhắn.'})
    db.prepare('UPDATE inbox_messages SET pinned=? WHERE id=?').run(body.pinned?1:0,id)
    return json(response,200,{message:decorate({...message,pinned:body.pinned?1:0},user.id)})
   }
   if(!action&&request.method==='DELETE'){
    if(!admin)return json(response,403,{error:'Chỉ admin được xóa tin nhắn.'})
    db.prepare('DELETE FROM inbox_messages WHERE id=?').run(id)
    return json(response,200,{ok:true})
   }
   return json(response,405,{error:'Phương thức không hợp lệ.'})
  }
  if(match[2]==='messages'&&request.method==='GET'){
   const raw=url.searchParams.get('before'),before=raw===null?Number.MAX_SAFE_INTEGER:Number(raw)
   if(!Number.isSafeInteger(before)||before<1)return json(response,400,{error:'Mốc tin nhắn không hợp lệ.'})
   const rows=db.prepare(select+' WHERE user_id=? AND id<? ORDER BY id DESC LIMIT 51').all(targetId,before)
   const pins=db.prepare(select+' WHERE user_id=? AND pinned=1 ORDER BY id DESC LIMIT 5').all(targetId).map(row=>decorate(row,user.id))
   return json(response,200,{hasMore:rows.length>50,messages:rows.slice(0,50).reverse().map(row=>decorate(row,user.id)),pins})
  }
  if(request.method==='POST'){
   let body;try{body=await readJson(request,1024*1024)}catch{return json(response,400,{error:'Dữ liệu không hợp lệ hoặc quá lớn.'})}
   if(match[2]==='read'){
    if(!Number.isSafeInteger(body?.lastId)||body.lastId<1||!db.prepare('SELECT 1 FROM inbox_messages WHERE user_id=? AND id=?').get(targetId,body.lastId))return json(response,400,{error:'Mốc đã đọc không hợp lệ.'})
    db.prepare('INSERT INTO inbox_reads VALUES(?,?,?) ON CONFLICT(viewer_id,user_id) DO UPDATE SET last_id=MAX(last_id,excluded.last_id)').run(user.id,targetId,body.lastId)
    return json(response,200,{ok:true})
   }
   const text=typeof body?.text==='string'?body.text.trim():''
   let attachment=null
   if(body?.attachment!=null){
    if(!admin)return json(response,403,{error:'Chỉ admin được gửi ảnh trong chat.'})
    const image=typeof body.attachment==='string'&&/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(body.attachment)
    if(!image)return json(response,400,{error:'Ảnh không hợp lệ.'})
    const mime=image[1],data=Buffer.from(image[2],'base64')
    const valid=mime==='image/png'?data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):mime==='image/jpeg'?data[0]===255&&data[1]===216&&data[2]===255:data.toString('ascii',0,4)==='RIFF'&&data.toString('ascii',8,12)==='WEBP'
    if(!valid||data.length>700*1024||data.toString('base64')!==image[2])return json(response,400,{error:'Ảnh không hợp lệ hoặc vượt quá 700 KB.'})
    attachment={mime,data}
   }
   if((!text&&!attachment)||text.length>2000)return json(response,400,{error:'Tin nhắn cần từ 1 đến 2.000 ký tự hoặc một ảnh.'})
   const replyToId=body?.replyToId??null
   if(replyToId!==null&&(!Number.isSafeInteger(replyToId)||!db.prepare('SELECT 1 FROM inbox_messages WHERE id=? AND user_id=?').get(replyToId,targetId)))return json(response,400,{error:'Tin nhắn trả lời không còn khả dụng.',code:'REPLY_UNAVAILABLE'})
   const at=Date.now(),last=db.prepare('SELECT at FROM inbox_messages WHERE sender_id=? ORDER BY id DESC LIMIT 1').get(user.id)
   if(last&&at-last.at<1000)return json(response,429,{error:'Bạn gửi quá nhanh. Vui lòng chờ một giây.'})
   db.exec('BEGIN')
   let id
   try{
    id=Number(db.prepare('INSERT INTO inbox_messages(user_id,sender_id,from_admin,text,at,reply_to) VALUES(?,?,?,?,?,?)').run(targetId,user.id,admin?1:0,text,at,replyToId).lastInsertRowid)
    if(attachment)db.prepare('INSERT INTO inbox_images VALUES(?,?,?)').run(id,attachment.mime,attachment.data)
    db.exec('COMMIT')
   }catch(error){db.exec('ROLLBACK');throw error}
   return json(response,201,{message:decorate(db.prepare(select+' WHERE id=?').get(id),user.id)})
  }
  return json(response,405,{error:'Phương thức không hợp lệ.'})
 }}
}
