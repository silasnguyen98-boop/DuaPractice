import {randomBytes,randomUUID} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {isAdminOnlyCourse} from './admin-only-courses.mjs'
import {proExpiry} from './pro-membership.mjs'
const giftCourses=JSON.parse(readFileSync(new URL('./course-catalog.json',import.meta.url),'utf8')).filter(c=>!c.id.startsWith('classes/')&&!isAdminOnlyCourse(c.id))
const durations={'7d':'7 ngày','14d':'14 ngày','1m':'1 tháng','3m':'3 tháng'}
const normalize=value=>typeof value==='string'?value.trim().toUpperCase():''
const validCode=code=>/^[A-Z0-9][A-Z0-9_-]{7}$/.test(code)
const expiry=(base,duration)=>duration.endsWith('d')?base+Number(duration.slice(0,-1))*86400000:proExpiry(base,Number(duration.slice(0,-1)))
const columns='id,code,duration,reward_type AS rewardType,course_id AS courseId,valid_until AS validUntil,quantity,used_count AS used,active,deleted_at AS deletedAt,created_at AS createdAt,updated_at AS updatedAt'
const present=row=>({...row,active:Boolean(row.active),rewardLabel:row.rewardType==='course'?(giftCourses.find(c=>c.id===row.courseId)?.title??row.courseId):row.rewardType==='pro'?'Pro':'Plus',durationLabel:durations[row.duration],remaining:row.quantity-row.used})
export function createPromoCodes(db){
 db.exec(`CREATE TABLE IF NOT EXISTS promo_codes(
  id TEXT PRIMARY KEY,code TEXT NOT NULL UNIQUE,duration TEXT NOT NULL CHECK(duration IN ('7d','14d','1m','3m')),
  quantity INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 100000),used_count INTEGER NOT NULL DEFAULT 0 CHECK(used_count>=0 AND used_count<=quantity),
  active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),created_at INTEGER NOT NULL,updated_at INTEGER NOT NULL,created_by TEXT NOT NULL REFERENCES users(id)
 );CREATE TABLE IF NOT EXISTS promo_code_redemptions(
  code_id TEXT NOT NULL REFERENCES promo_codes(id),user_id TEXT NOT NULL REFERENCES users(id),redeemed_at INTEGER NOT NULL,expires_at INTEGER NOT NULL,
  PRIMARY KEY(code_id,user_id)
 );CREATE INDEX IF NOT EXISTS promo_redemptions_user ON promo_code_redemptions(user_id,redeemed_at)`)
 if(!db.prepare('PRAGMA table_info(promo_codes)').all().some(column=>column.name==='deleted_at'))db.exec('ALTER TABLE promo_codes ADD COLUMN deleted_at INTEGER')
 for(const [name,type] of [['reward_type',"TEXT NOT NULL DEFAULT 'plus'"],['course_id','TEXT'],['valid_until','INTEGER']])if(!db.prepare('PRAGMA table_info(promo_codes)').all().some(c=>c.name===name))db.exec(`ALTER TABLE promo_codes ADD COLUMN ${name} ${type}`)
 db.exec('CREATE TABLE IF NOT EXISTS promo_course_grants(user_id TEXT NOT NULL REFERENCES users(id),course TEXT NOT NULL,expires_at INTEGER NOT NULL,granted_at INTEGER NOT NULL,PRIMARY KEY(user_id,course))')
 db.exec('CREATE TABLE IF NOT EXISTS promo_pro_fallback(user_id TEXT PRIMARY KEY REFERENCES users(id))')
 const find=id=>db.prepare(`SELECT ${columns} FROM promo_codes WHERE id=?`).get(id)
 const get=code=>db.prepare(`SELECT ${columns} FROM promo_codes WHERE code=?`).get(code)
 const actor=id=>{const user=db.prepare('SELECT role,disabled FROM users WHERE id=?').get(id);if(user?.role!=='admin'||user.disabled)throw Error('ADMIN_REQUIRED')}
 const account=id=>{const user=db.prepare('SELECT role,disabled,plus_expires_at AS plusExpiresAt,pro_expires_at AS proExpiresAt FROM users WHERE id=?').get(id);if(!user||user.disabled)throw Error('ACCOUNT_UNAVAILABLE');return user}
 const eligible=(user,now,code)=>{
  if(code.rewardType==='course')return
  if(code.rewardType==='pro'){if(user.role==='admin'||user.role==='student'&&user.proExpiresAt==null)throw Error('ALREADY_PRO');return}
  if(user.role==='admin'||user.role==='student'&&(user.proExpiresAt==null||user.proExpiresAt>now))throw Error('ALREADY_PRO')
  if(user.role==='plus'&&user.plusExpiresAt==null)throw Error('UNLIMITED_PLUS')
 }
 const available=(code,now)=>{if(!code||code.deletedAt!=null||!code.active||code.validUntil!=null&&code.validUntil<=now)throw Error('CODE_UNAVAILABLE');if(code.used>=code.quantity)throw Error('CODE_EXHAUSTED')}
 const redemption=(codeId,userId)=>db.prepare('SELECT redeemed_at AS redeemedAt,expires_at AS expiresAt FROM promo_code_redemptions WHERE code_id=? AND user_id=?').get(codeId,userId)
 const audit=(actorId,action,id,detail,now)=>db.prepare('INSERT INTO admin_events(actor_id,action,target,detail,created_at) VALUES(?,?,?,?,?)').run(actorId,action,id,JSON.stringify(detail),now)
 const benefit=code=>({rewardType:code.rewardType,courseId:code.courseId,coursePath:code.rewardType==='course'?giftCourses.find(c=>c.id===code.courseId)?.path:null,rewardLabel:present(code).rewardLabel,durationLabel:durations[code.duration],validUntil:code.validUntil})
 const baseTime=(userId,user,code,now)=>code.rewardType==='course'?Math.max(now,db.prepare('SELECT expires_at AS expiry FROM promo_course_grants WHERE user_id=? AND course=?').get(userId,code.courseId)?.expiry??0):code.rewardType==='pro'&&user.role==='student'?Math.max(now,user.proExpiresAt??now):code.rewardType==='plus'&&user.role==='plus'?Math.max(now,user.plusExpiresAt??now):now
 return {
  restoreMemberships(now){
   if(!db.prepare('SELECT 1 FROM promo_pro_fallback LIMIT 1').get())return
   db.prepare("UPDATE users SET role='plus' WHERE role='guest' AND pro_expires_at<=? AND id IN (SELECT user_id FROM promo_pro_fallback)").run(now)
   db.prepare("DELETE FROM promo_pro_fallback WHERE EXISTS (SELECT 1 FROM users u WHERE u.id=promo_pro_fallback.user_id AND (u.role!='student' OR u.pro_expires_at IS NULL))").run()
  },
  courses(){return giftCourses},
  hasCourseAccess(userId,course,now=Date.now()){return Boolean(db.prepare('SELECT 1 FROM promo_course_grants WHERE user_id=? AND course=? AND expires_at>?').get(userId,course,now))},
  courseGrants(userId,now=Date.now()){return db.prepare('SELECT course,granted_at AS enrolledAt,expires_at AS expiresAt FROM promo_course_grants WHERE user_id=? AND expires_at>?').all(userId,now).map(row=>({...row,status:'approved',giftAccess:true}))},
  acceptsCode(value){const code=normalize(value);return validCode(code)||/^[A-Z0-9][A-Z0-9_-]{2,39}$/.test(code)&&Boolean(get(code))},
  list(page=1){return {codes:db.prepare(`SELECT ${columns} FROM promo_codes WHERE deleted_at IS NULL ORDER BY created_at DESC,id LIMIT 20 OFFSET ?`).all((page-1)*20).map(present),total:db.prepare('SELECT count(*) AS n FROM promo_codes WHERE deleted_at IS NULL').get().n,page}},
  history(id,page=1){if(!find(id))throw Error('NOT_FOUND');return {redemptions:db.prepare('SELECT u.name,u.email,r.redeemed_at AS redeemedAt,r.expires_at AS expiresAt FROM promo_code_redemptions r JOIN users u ON u.id=r.user_id WHERE r.code_id=? ORDER BY r.redeemed_at DESC,r.user_id LIMIT 50 OFFSET ?').all(id,(page-1)*50),total:db.prepare('SELECT count(*) AS n FROM promo_code_redemptions WHERE code_id=?').get(id).n,page}},
  create(actorId,body,now=Date.now()){
   actor(actorId)
   const rewardType=body.rewardType??'plus',courseId=body.courseId??null,validUntil=body.validUntil??null
   if(!['plus','pro','course'].includes(rewardType)||rewardType==='course'&&!giftCourses.some(c=>c.id===courseId)||rewardType!=='course'&&courseId!==null||validUntil!==null&&(!Number.isSafeInteger(validUntil)||validUntil<=now||validUntil>8640000000000000))throw Error('INVALID_INPUT')
   let code=normalize(body.code)
   if((code&&!validCode(code))||!Object.hasOwn(durations,body.duration)||!Number.isSafeInteger(body.quantity)||body.quantity<1||body.quantity>100000)throw Error('INVALID_INPUT')
   db.exec('BEGIN IMMEDIATE')
   try{
    if(!code){do{code=randomBytes(4).toString('hex').toUpperCase()}while(get(code))}
    if(get(code))throw Error('CODE_EXISTS')
    const id=randomUUID();db.prepare('INSERT INTO promo_codes(id,code,duration,quantity,created_at,updated_at,created_by,reward_type,course_id,valid_until) VALUES(?,?,?,?,?,?,?,?,?,?)').run(id,code,body.duration,body.quantity,now,now,actorId,rewardType,courseId,validUntil)
    audit(actorId,'promo-code.create',id,{code,duration:body.duration,quantity:body.quantity,rewardType,courseId,validUntil},now)
    db.exec('COMMIT');return present(find(id))
   }catch(error){db.exec('ROLLBACK');throw error}
  },
  update(actorId,id,body,now=Date.now()){
   actor(actorId);db.exec('BEGIN IMMEDIATE')
   try{
    const code=find(id);if(!code||code.deletedAt!=null)throw Error('NOT_FOUND')
    if(!Number.isSafeInteger(body.updatedAt)||body.updatedAt!==code.updatedAt)throw Error('CONFLICT')
    if(!Number.isSafeInteger(body.quantity)||body.quantity<1||body.quantity>100000||body.quantity<code.used||typeof body.active!=='boolean')throw Error('INVALID_INPUT')
    db.prepare('UPDATE promo_codes SET quantity=?,active=?,updated_at=? WHERE id=?').run(body.quantity,Number(body.active),Math.max(now,code.updatedAt+1),id)
    audit(actorId,'promo-code.update',id,{code:code.code,quantity:body.quantity,active:body.active},now)
    db.exec('COMMIT');return present(find(id))
   }catch(error){db.exec('ROLLBACK');throw error}
  },
  remove(actorId,id,body,now=Date.now()){
   actor(actorId);db.exec('BEGIN IMMEDIATE')
   try{
    const code=find(id);if(!code||code.deletedAt!=null)throw Error('NOT_FOUND')
    if(!Number.isSafeInteger(body.updatedAt)||body.updatedAt!==code.updatedAt)throw Error('CONFLICT')
    db.prepare('UPDATE promo_codes SET deleted_at=?,active=0,updated_at=? WHERE id=?').run(now,Math.max(now,code.updatedAt+1),id)
    audit(actorId,'promo-code.delete',id,{code:code.code,used:code.used},now)
    db.exec('COMMIT');return {deleted:true}
   }catch(error){db.exec('ROLLBACK');throw error}
  },
  preview(userId,value,now=Date.now()){
   const user=account(userId),code=get(normalize(value));available(code,now);eligible(user,now,code)
   if(redemption(code.id,userId))throw Error('ALREADY_REDEEMED')
   const base=baseTime(userId,user,code,now)
   return {...benefit(code),code:code.code,duration:code.duration,durationLabel:durations[code.duration],remaining:code.quantity-code.used,expiresAt:expiry(base,code.duration)}
  },
  redeem(userId,value,now=Date.now()){
   db.exec('BEGIN IMMEDIATE')
   try{
    const user=account(userId),code=get(normalize(value));if(!code||code.deletedAt!=null)throw Error('CODE_UNAVAILABLE')
    const previous=redemption(code.id,userId)
    if(previous){db.exec('COMMIT');return {...benefit(code),...previous,code:code.code,durationLabel:durations[code.duration],alreadyRedeemed:true}}
    eligible(user,now,code);available(code,now)
    const base=baseTime(userId,user,code,now),expiresAt=expiry(base,code.duration)
    const claimed=db.prepare('UPDATE promo_codes SET used_count=used_count+1 WHERE id=? AND active=1 AND used_count<quantity').run(code.id).changes
    if(!claimed)throw Error('CODE_EXHAUSTED')
    db.prepare('INSERT INTO promo_code_redemptions(code_id,user_id,redeemed_at,expires_at) VALUES(?,?,?,?)').run(code.id,userId,now,expiresAt)
    if(code.rewardType==='pro'&&user.role==='plus'&&user.plusExpiresAt==null)db.prepare('INSERT OR IGNORE INTO promo_pro_fallback(user_id) VALUES(?)').run(userId)
    if(code.rewardType==='course')db.prepare('INSERT INTO promo_course_grants(user_id,course,expires_at,granted_at) VALUES(?,?,?,?) ON CONFLICT(user_id,course) DO UPDATE SET expires_at=excluded.expires_at,granted_at=excluded.granted_at').run(userId,code.courseId,expiresAt,now)
    else if(code.rewardType==='pro')db.prepare("UPDATE users SET role='student',pro_granted_at=?,pro_expires_at=?,pro_duration_months=NULL,updated_at=? WHERE id=?").run(now,expiresAt,now,userId)
    else db.prepare("UPDATE users SET role='plus',plus_expires_at=?,pro_granted_at=NULL,pro_expires_at=NULL,pro_duration_months=NULL,updated_at=? WHERE id=?").run(expiresAt,now,userId)
    db.exec('COMMIT');return {...benefit(code),code:code.code,durationLabel:durations[code.duration],expiresAt,redeemedAt:now,alreadyRedeemed:false}
   }catch(error){db.exec('ROLLBACK');throw error}
  }
 }
}
const errors={ADMIN_REQUIRED:[403,'Chỉ admin được quản lý mã quà tặng.'],ACCOUNT_UNAVAILABLE:[403,'Tài khoản không khả dụng.'],ALREADY_PRO:[409,'Bạn đang có quyền Pro hoặc quản trị. Mã quà tặng không thay đổi gói hiện tại.'],UNLIMITED_PLUS:[409,'Bạn đã có Plus không giới hạn thời gian, không cần đổi mã này.'],CODE_UNAVAILABLE:[404,'Mã không tồn tại, đã tạm dừng hoặc hết hạn nhận.'],CODE_EXHAUSTED:[409,'Mã đã hết lượt nhận.'],ALREADY_REDEEMED:[409,'Bạn đã nhận quà từ mã này. Mỗi tài khoản chỉ nhận một lần cho mỗi mã.'],CODE_EXISTS:[409,'Mã này đã tồn tại. Hãy chọn mã khác.'],INVALID_INPUT:[400,'Mã gồm đúng 8 ký tự: chữ cái, số, dấu gạch ngang hoặc gạch dưới. Chọn thời hạn hợp lệ và số lượng từ 1 đến 100.000, không ít hơn số lượt đã nhận.'],NOT_FOUND:[404,'Không tìm thấy mã.'],CONFLICT:[409,'Mã đã được cập nhật ở phiên khác. Hãy tải lại trước khi lưu.']}
const attempts=new Map()
export async function handlePromoCodes({request,response,url,user,store,origin,json,readJson}){
 const admin=url.pathname.startsWith('/api/admin/promo-codes'),own=['/api/promo-codes/preview','/api/promo-codes/redeem'].includes(url.pathname)
 if(!admin&&!own)return false
 const reply=(status,body)=>{json(response,status,body);return true}
 if(!user)return reply(401,{error:'Đăng nhập để nhận quà.'})
 if(admin&&user.role!=='admin')return reply(403,{error:errors.ADMIN_REQUIRED[1]})
 const list=url.pathname==='/api/admin/promo-codes',history=/^\/api\/admin\/promo-codes\/([\w-]+)\/redemptions$/.exec(url.pathname),update=/^\/api\/admin\/promo-codes\/([\w-]+)$/.exec(url.pathname)
 try{
  if(admin&&request.method==='GET'&&(list||history)){
   const page=Number(url.searchParams.get('page')||1);if(!Number.isSafeInteger(page)||page<1||page>1000000)return reply(400,{error:'Trang không hợp lệ.'})
   return reply(200,list?{...store.promoCodes.list(page),courses:store.promoCodes.courses()}:store.promoCodes.history(history[1],page))
  }
  if(!(request.method==='POST'&&(own||list))&&!(['PATCH','DELETE'].includes(request.method)&&update))return reply(405,{error:'Phương thức không hợp lệ.'})
  if(request.headers.origin!==origin||request.headers['sec-fetch-site']&&!['same-origin','none'].includes(request.headers['sec-fetch-site']))return reply(403,{error:'Nguồn gửi không hợp lệ.'})
  if(own){const now=Date.now();if(attempts.size>1000)for(const [id,bucket] of attempts)if(bucket.until<=now)attempts.delete(id);const bucket=attempts.get(user.id);if(bucket&&bucket.until>now){if(bucket.count>=20)return reply(429,{error:'Bạn thử quá nhiều lần. Vui lòng chờ một phút.'});bucket.count++}else attempts.set(user.id,{count:1,until:now+60000})}
  let body;try{body=await readJson(request,2048)}catch{return reply(400,{error:'Dữ liệu không hợp lệ.'})}
  if(!body||typeof body!=='object'||Array.isArray(body))return reply(400,{error:'Dữ liệu không hợp lệ.'})
  if(own){if(!store.promoCodes.acceptsCode(body.code))return reply(400,{error:'Nhập mã quà tặng hợp lệ gồm 8 ký tự.'})
   return reply(200,url.pathname.endsWith('/preview')?store.promoCodes.preview(user.id,body.code):store.promoCodes.redeem(user.id,body.code))
  }
  if(request.method==='DELETE')return reply(200,store.promoCodes.remove(user.id,update[1],body))
  return reply(list?201:200,{code:list?store.promoCodes.create(user.id,body):store.promoCodes.update(user.id,update[1],body)})
 }catch(error){if(errors[error.message]){const [status,message]=errors[error.message];return reply(status,{error:message})}throw error}
}
