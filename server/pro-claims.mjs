import {randomUUID} from 'node:crypto'
import {proExpiry} from './pro-membership.mjs'
export function createProClaims(db, notifyProGranted) {
 db.exec(`CREATE TABLE IF NOT EXISTS pro_claims (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  class_name TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
  requested_at INTEGER NOT NULL, reviewed_at INTEGER, reviewed_by TEXT REFERENCES users(id)
 ); CREATE INDEX IF NOT EXISTS pro_claims_pending ON pro_claims(status,requested_at)`)
 const get=userId=>db.prepare('SELECT user_id AS userId,class_name AS className,status,requested_at AS requestedAt,reviewed_at AS reviewedAt FROM pro_claims WHERE user_id=?').get(userId)??null
 return {
  get,
  submit(userId,className,now=Date.now()) {
   db.exec('BEGIN IMMEDIATE')
   try {
    const user=db.prepare('SELECT role,disabled FROM users WHERE id=?').get(userId)
    if(!user||user.disabled)throw new Error('ACCOUNT_UNAVAILABLE')
    const previous=get(userId)
    if(previous?.status==='pending'||previous?.status==='approved'){db.exec('COMMIT');return previous}
    if(user.role==='student'||user.role==='admin')throw new Error('ALREADY_PRO')
    db.prepare(`INSERT INTO pro_claims(user_id,class_name,requested_at) VALUES(?,?,?) ON CONFLICT(user_id) DO UPDATE SET class_name=excluded.class_name,requested_at=excluded.requested_at,status='pending',reviewed_at=NULL,reviewed_by=NULL`).run(userId,className,now)
    const publishedAt=db.prepare("UPDATE app_clocks SET value=MAX(value+1,?) WHERE name='notification' RETURNING value").get(now).value
    db.prepare(`INSERT INTO notifications(id,title,body,link,cta_label,audience,published_at,created_at,updated_at) VALUES(?,?,?,?,?,'admin',?,?,?)`).run(randomUUID(),'Có yêu cầu nhận Pro mới',`Học viên lớp ${className} vừa gửi yêu cầu nhận Pro 1 năm.`,'/admin?tab=pro-claims','Duyệt Pro',publishedAt,now,now)
    db.exec('COMMIT');return get(userId)
   } catch(error){db.exec('ROLLBACK');throw error}
  },
  list(status='pending',page=1) {
   const total=db.prepare('SELECT count(*) AS n FROM pro_claims WHERE status=?').get(status).n
   const claims=db.prepare(`SELECT c.user_id AS userId,c.class_name AS className,c.status,c.requested_at AS requestedAt,c.reviewed_at AS reviewedAt,u.name,u.email,u.role,u.disabled FROM pro_claims c JOIN users u ON u.id=c.user_id WHERE c.status=? ORDER BY c.requested_at,c.user_id LIMIT 50 OFFSET ?`).all(status,(page-1)*50)
   return {claims,total,page,pageSize:50}
  },
  review(userId,status,actorId,now=Date.now(),expectedRequestedAt) {
   db.exec('BEGIN IMMEDIATE')
   try {
    const actor=db.prepare('SELECT role,disabled FROM users WHERE id=?').get(actorId)
    if(actor?.role!=='admin'||actor.disabled)throw new Error('ADMIN_REQUIRED')
    const claim=get(userId)
    if(!claim)throw new Error('NOT_FOUND')
    if(expectedRequestedAt!==undefined&&claim.requestedAt!==expectedRequestedAt)throw new Error('ALREADY_REVIEWED')
    if(claim.status!=='pending'){if(claim.status!==status)throw new Error('ALREADY_REVIEWED');db.exec('COMMIT');return claim}
    const user=db.prepare('SELECT role,disabled FROM users WHERE id=?').get(userId)
    if(!user||user.disabled)throw new Error('ACCOUNT_UNAVAILABLE')
    if(status==='approved') {
     // A concurrent manual Pro grant must not be extended by reviewing a claim.
     if(!['student','admin'].includes(user.role)) {
      const expiresAt=proExpiry(now,12)
      db.prepare("UPDATE users SET role='student',pro_granted_at=?,pro_expires_at=?,pro_duration_months=12,updated_at=? WHERE id=?").run(now,expiresAt,now,userId)
      notifyProGranted(userId,12,now,expiresAt,false)
     }
    }
    db.prepare('UPDATE pro_claims SET status=?,reviewed_at=?,reviewed_by=? WHERE user_id=?').run(status,now,actorId,userId)
    db.prepare('INSERT INTO admin_events(actor_id,action,target,detail,created_at) VALUES(?,?,?,?,?)').run(actorId,'pro-claim.review',userId,JSON.stringify({status,className:claim.className,durationMonths:status==='approved'?12:null}),now)
    db.exec('COMMIT');return get(userId)
   }catch(error){db.exec('ROLLBACK');throw error}
  }
 }
}

export async function handleProClaims({request,response,url,user,store,origin,json,readJson}) {
 const own=url.pathname==='/api/pro-program/claim'
 const list=url.pathname==='/api/admin/pro-claims'
 const review=/^\/api\/admin\/pro-claims\/([^/]+)$/.exec(url.pathname)
 if(!own&&!list&&!review)return false
 const reply=(code,body)=>{json(response,code,body);return true}
 if(!user)return reply(401,{error:'Vui lòng đăng nhập để tiếp tục.'})
 if(own&&request.method==='POST')return reply(410,{error:'Nhận quà qua link riêng do admin cung cấp.'})
 if(!own&&user.role!=='admin')return reply(403,{error:'Chỉ quản trị viên mới được duyệt Pro.'})
 if(request.method==='GET'&&own)return reply(200,{claim:store.proClaims.get(user.id)})
 if(request.method==='GET'&&list){
  const status=url.searchParams.get('status')||'pending',page=Number(url.searchParams.get('page')||1)
  if(!['pending','approved','rejected'].includes(status)||!Number.isSafeInteger(page)||page<1||page>1000000)return reply(400,{error:'Bộ lọc không hợp lệ.'})
  return reply(200,store.proClaims.list(status,page))
 }
 if(!(own&&request.method==='POST')&&!(review&&request.method==='PATCH'))return reply(405,{error:'Phương thức không hợp lệ.'})
 if(request.headers.origin!==origin||(request.headers['sec-fetch-site']&&!['same-origin','none'].includes(request.headers['sec-fetch-site'])))return reply(403,{error:'Yêu cầu không hợp lệ.'})
 let body;try{body=await readJson(request,4000)}catch{return reply(400,{error:'Dữ liệu không hợp lệ.'})}
 if(own){
  const className=typeof body?.className==='string'?body.className.trim():''
  if(!className||className.length>120||/[\x00-\x1f\x7f]/.test(className))return reply(400,{error:'Vui lòng nhập tên hoặc mã lớp (tối đa 120 ký tự).'})
  try{return reply(200,{claim:store.proClaims.submit(user.id,className)})}catch(error){if(['ALREADY_PRO','ACCOUNT_UNAVAILABLE'].includes(error.message))return reply(409,{error:error.message==='ALREADY_PRO'?'Tài khoản của bạn đã có quyền Pro.':'Tài khoản không khả dụng.'});throw error}
 }
 if(!['approved','rejected'].includes(body?.status)||!Number.isSafeInteger(body?.requestedAt))return reply(400,{error:'Trạng thái duyệt không hợp lệ.'})
 try{return reply(200,{claim:store.proClaims.review(review[1],body.status,user.id,Date.now(),body.requestedAt)})}catch(error){
  const messages={NOT_FOUND:'Không tìm thấy yêu cầu.',ALREADY_REVIEWED:'Yêu cầu đã được xử lý. Vui lòng làm mới.',ACCOUNT_UNAVAILABLE:'Tài khoản đã bị khóa hoặc không còn tồn tại.',ADMIN_REQUIRED:'Quyền quản trị đã thay đổi.'}
  if(messages[error.message])return reply(error.message==='NOT_FOUND'?404:error.message==='ADMIN_REQUIRED'?403:409,{error:messages[error.message]})
  throw error
 }
}
