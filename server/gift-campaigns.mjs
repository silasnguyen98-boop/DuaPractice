import {randomBytes,randomUUID,createHash,timingSafeEqual} from 'node:crypto'
import {proDurations,proExpiry} from './pro-membership.mjs'
const codeHash=code=>createHash('sha256').update(code).digest()
const clean=value=>typeof value==='string'?value.trim():''
export function createGiftCampaigns(db,notifyProGranted){
 db.exec(`CREATE TABLE IF NOT EXISTS gift_campaigns(
  id TEXT PRIMARY KEY,token TEXT NOT NULL UNIQUE,title TEXT NOT NULL,
  tier TEXT NOT NULL CHECK(tier IN ('plus','pro')),duration_months INTEGER,
  quantity INTEGER NOT NULL CHECK(quantity>0),referral_code TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published','closed')),
  created_by TEXT NOT NULL REFERENCES users(id),created_at INTEGER NOT NULL,published_at INTEGER
 ); CREATE TABLE IF NOT EXISTS gift_claims(
  id TEXT PRIMARY KEY,campaign_id TEXT NOT NULL REFERENCES gift_campaigns(id),user_id TEXT NOT NULL REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
  requested_at INTEGER NOT NULL,reviewed_at INTEGER,reviewed_by TEXT REFERENCES users(id),
  UNIQUE(campaign_id,user_id)
 ); CREATE INDEX IF NOT EXISTS gift_claims_queue ON gift_claims(status,requested_at);`)
 const admin=id=>{const u=db.prepare('SELECT role,disabled FROM users WHERE id=?').get(id);if(u?.role!=='admin'||u.disabled)throw Error('ADMIN_REQUIRED')}
 const event=(actor,action,target,detail,now)=>db.prepare('INSERT INTO admin_events(actor_id,action,target,detail,created_at) VALUES(?,?,?,?,?)').run(actor,action,target,JSON.stringify(detail),now)
 const present=c=>({id:c.id,token:c.token,title:c.title,tier:c.tier,durationMonths:c.duration_months,quantity:c.quantity,status:c.status,createdAt:c.created_at,publishedAt:c.published_at,referralRequired:Boolean(c.referral_code),referralCode:c.referral_code,reserved:db.prepare("SELECT count(*) AS n FROM gift_claims WHERE campaign_id=? AND status IN ('pending','approved')").get(c.id).n})
 const byId=id=>db.prepare('SELECT * FROM gift_campaigns WHERE id=?').get(id)
 const claimById=id=>db.prepare('SELECT id,campaign_id AS campaignId,user_id AS userId,status,requested_at AS requestedAt,reviewed_at AS reviewedAt FROM gift_claims WHERE id=?').get(id)
 return {
  create(actorId,value,now=Date.now()){
   admin(actorId)
   const title=clean(value?.title),tier=value?.tier,quantity=value?.quantity,code=clean(value?.referralCode),months=tier==='pro'?(value?.durationMonths??12):null
   if(!title||title.length>120||/[\x00-\x1f\x7f]/.test(title)||!['plus','pro'].includes(tier)||!Number.isSafeInteger(quantity)||quantity<1||quantity>100000||code.length>64||/[\x00-\x1f\x7f]/.test(code)||(tier==='pro'&&!proDurations.includes(months)))throw Error('INVALID_CAMPAIGN')
   const id=randomUUID(),token=randomBytes(24).toString('base64url')
   db.exec('BEGIN IMMEDIATE')
   try{
    db.prepare('INSERT INTO gift_campaigns(id,token,title,tier,duration_months,quantity,referral_code,created_by,created_at) VALUES(?,?,?,?,?,?,?,?,?)').run(id,token,title,tier,months,quantity,code,actorId,now)
    event(actorId,'gift.created',id,{title,tier,quantity,durationMonths:months,referralRequired:Boolean(code)},now)
    db.exec('COMMIT');return present(byId(id))
   }catch(e){db.exec('ROLLBACK');throw e}
  },
  list(page=1){
   const total=db.prepare('SELECT count(*) AS n FROM gift_campaigns').get().n
   return {campaigns:db.prepare('SELECT * FROM gift_campaigns ORDER BY created_at DESC,id LIMIT 20 OFFSET ?').all((page-1)*20).map(present),total,page,pageSize:20}
  },
  publish(actorId,id,status,now=Date.now()){
   admin(actorId);const c=byId(id);if(!c)throw Error('NOT_FOUND')
   if(c.status===status)return present(c)
   if(!(c.status==='draft'&&status==='published')&&!(c.status==='published'&&status==='closed'))throw Error('INVALID_TRANSITION')
   db.exec('BEGIN IMMEDIATE')
   try{db.prepare('UPDATE gift_campaigns SET status=?,published_at=COALESCE(published_at,?) WHERE id=?').run(status,now,id);event(actorId,'gift.published',id,{title:c.title,status},now);db.exec('COMMIT');return present(byId(id))}catch(e){db.exec('ROLLBACK');throw e}
  },
  view(token,userId){
   const c=db.prepare("SELECT * FROM gift_campaigns WHERE token=?").get(token)
   if(!c)throw Error('NOT_FOUND')
   if(c.status==='draft'&&db.prepare('SELECT role FROM users WHERE id=? AND disabled=0').get(userId??'')?.role!=='admin')throw Error('CAMPAIGN_DRAFT')
   const p=present(c)
   // The link itself is the invitation; never enumerate campaigns or expose the referral code here.
   const campaign={title:p.title,tier:p.tier,durationMonths:p.durationMonths,status:p.status,referralRequired:p.referralRequired,remaining:Math.max(0,p.quantity-p.reserved)}
   const claim=userId?db.prepare('SELECT id,status,requested_at AS requestedAt,reviewed_at AS reviewedAt FROM gift_claims WHERE campaign_id=? AND user_id=?').get(c.id,userId)??null:null
   return {campaign,claim}
  },
  submit(token,userId,code,now=Date.now()){
   db.exec('BEGIN IMMEDIATE')
   try{
    const c=db.prepare('SELECT * FROM gift_campaigns WHERE token=?').get(token)
    if(!c)throw Error('NOT_FOUND')
    if(c.status==='draft')throw Error('CAMPAIGN_DRAFT')
    const u=db.prepare('SELECT role,disabled FROM users WHERE id=?').get(userId);if(!u||u.disabled)throw Error('ACCOUNT_UNAVAILABLE')
    const old=db.prepare('SELECT * FROM gift_claims WHERE campaign_id=? AND user_id=?').get(c.id,userId)
    if(old&&['pending','approved'].includes(old.status)){db.exec('COMMIT');return claimById(old.id)}
    if(c.status!=='published')throw Error('CAMPAIGN_CLOSED')
    if(c.referral_code&&!timingSafeEqual(codeHash(clean(code)),codeHash(c.referral_code)))throw Error('INVALID_REFERRAL')
    if(u.role==='admin'||u.role==='student'||(u.role==='plus'&&c.tier==='plus'))throw Error('ALREADY_TIER')
    if(present(c).reserved>=c.quantity)throw Error('SOLD_OUT')
    const id=old?.id??randomUUID(),requestedAt=Math.max(now,(old?.requested_at??0)+1)
    db.prepare(`INSERT INTO gift_claims(id,campaign_id,user_id,requested_at) VALUES(?,?,?,?) ON CONFLICT(campaign_id,user_id) DO UPDATE SET status='pending',requested_at=excluded.requested_at,reviewed_at=NULL,reviewed_by=NULL`).run(id,c.id,userId,requestedAt)
    const at=db.prepare("UPDATE app_clocks SET value=MAX(value+1,?) WHERE name='notification' RETURNING value").get(now).value
    db.prepare(`INSERT INTO notifications(id,title,body,link,cta_label,audience,published_at,created_at,updated_at) VALUES(?,?,?,?,?,'admin',?,?,?)`).run(randomUUID(),'Có yêu cầu nhận quà mới',`Có người nhận quà từ link “${c.title}” đang chờ duyệt.`,'/admin?tab=pro-claims','Duyệt nhận quà',at,now,now)
    db.exec('COMMIT');return claimById(id)
   }catch(e){db.exec('ROLLBACK');throw e}
  },
  claims(status='pending',page=1){
   const total=db.prepare('SELECT count(*) AS n FROM gift_claims WHERE status=?').get(status).n
   const claims=db.prepare(`SELECT g.id,g.user_id AS userId,g.status,g.requested_at AS requestedAt,g.reviewed_at AS reviewedAt,c.title,c.tier,c.duration_months AS durationMonths,u.name,u.email,u.role,u.disabled FROM gift_claims g JOIN gift_campaigns c ON c.id=g.campaign_id JOIN users u ON u.id=g.user_id WHERE g.status=? ORDER BY g.requested_at,g.id LIMIT 50 OFFSET ?`).all(status,(page-1)*50)
   return {claims,total,page,pageSize:50}
  },
  review(actorId,id,status,expectedRequestedAt,now=Date.now()){
   db.exec('BEGIN IMMEDIATE')
   try{
    admin(actorId);const claim=claimById(id);if(!claim)throw Error('NOT_FOUND')
    if(claim.requestedAt!==expectedRequestedAt)throw Error('ALREADY_REVIEWED')
    if(claim.status!=='pending'){if(claim.status!==status)throw Error('ALREADY_REVIEWED');db.exec('COMMIT');return claim}
    const c=byId(claim.campaignId),u=db.prepare('SELECT role,disabled FROM users WHERE id=?').get(claim.userId)
    if(!u||u.disabled)throw Error('ACCOUNT_UNAVAILABLE')
    if(status==='approved'&&u.role!=='admin'&&u.role!=='student'){
     if(c.tier==='pro'){
      const expiry=proExpiry(now,c.duration_months)
      db.prepare("UPDATE users SET role='student',pro_granted_at=?,pro_expires_at=?,pro_duration_months=?,updated_at=? WHERE id=?").run(now,expiry,c.duration_months,now,claim.userId)
      notifyProGranted(claim.userId,c.duration_months,now,expiry,false)
     }else if(u.role!=='plus'){
      db.prepare("UPDATE users SET role='plus',plus_expires_at=NULL,pro_granted_at=NULL,pro_expires_at=NULL,pro_duration_months=NULL,updated_at=? WHERE id=?").run(now,claim.userId)
      const at=db.prepare("UPDATE app_clocks SET value=MAX(value+1,?) WHERE name='notification' RETURNING value").get(now).value
      db.prepare(`INSERT INTO notifications(id,title,body,link,cta_label,audience,recipient_user_id,published_at,created_at,updated_at) VALUES(?,?,?,?,?,'all',?,?,?,?)`).run(randomUUID(),'Bạn đã được nâng cấp lên Plus','Quà tặng Plus đã được duyệt. Bạn có thể mở các lớp tự học và bài thực hành.','/profile','Xem gói tài khoản',claim.userId,at,now,now)
     }
    }
    db.prepare('UPDATE gift_claims SET status=?,reviewed_at=?,reviewed_by=? WHERE id=?').run(status,now,actorId,id)
    event(actorId,'gift.review',id,{status,title:c.title,tier:c.tier,userId:claim.userId},now)
    db.exec('COMMIT');return claimById(id)
   }catch(e){db.exec('ROLLBACK');throw e}
  }
 }
}
const errors={CAMPAIGN_DRAFT:[409,'Link này chưa được xuất bản. Vui lòng liên hệ người gửi để xuất bản link nhận quà.'],NOT_FOUND:[404,'Link hoặc yêu cầu không tồn tại.'],ADMIN_REQUIRED:[403,'Chỉ quản trị viên mới được thao tác.'],INVALID_CAMPAIGN:[400,'Nhập tên link, gói Plus/Pro, số lượng từ 1 đến 100.000 và mã giới thiệu tối đa 64 ký tự.'],INVALID_TRANSITION:[409,'Trạng thái link đã thay đổi. Vui lòng làm mới.'],CAMPAIGN_CLOSED:[409,'Link nhận quà đã đóng.'],INVALID_REFERRAL:[400,'Mã giới thiệu không đúng.'],ALREADY_TIER:[409,'Bạn đã có gói tài khoản này hoặc cao hơn.'],SOLD_OUT:[409,'Link này đã hết lượt nhận.'],ALREADY_REVIEWED:[409,'Yêu cầu đã thay đổi. Vui lòng làm mới.'],ACCOUNT_UNAVAILABLE:[409,'Tài khoản không khả dụng.']}
export async function handleGiftCampaigns({request,response,url,user,store,origin,json,readJson}){
 const admin=url.pathname.startsWith('/api/admin/gift-'),base=url.pathname==='/api/admin/gift-campaigns',campaign=/^\/api\/admin\/gift-campaigns\/([^/]+)$/.exec(url.pathname),queue=url.pathname==='/api/admin/gift-claims',review=/^\/api\/admin\/gift-claims\/([^/]+)$/.exec(url.pathname),recipient=/^\/api\/gift-campaigns\/([A-Za-z0-9_-]{32})$/.exec(url.pathname)
 if(!base&&!campaign&&!queue&&!review&&!recipient)return false
 const reply=(status,body)=>{json(response,status,body);return true}
 if(admin&&(!user||user.role!=='admin'))return reply(user?403:401,{error:'Cần tài khoản quản trị.'})
 try{
  if(request.method==='GET'){
   if(recipient)return reply(200,store.gifts.view(recipient[1],user?.id))
   const page=Number(url.searchParams.get('page')||1),status=url.searchParams.get('status')||'pending'
   if(!Number.isSafeInteger(page)||page<1||page>1000000||!['pending','approved','rejected'].includes(status))return reply(400,{error:'Bộ lọc không hợp lệ.'})
   if(base)return reply(200,store.gifts.list(page))
   if(queue)return reply(200,store.gifts.claims(status,page))
   return reply(405,{error:'Phương thức không hợp lệ.'})
  }
  if(!user)return reply(401,{error:'Đăng nhập để nhận quà.'})
  if(!((request.method==='POST'&&(base||recipient))||(request.method==='PATCH'&&(campaign||review))))return reply(405,{error:'Phương thức không hợp lệ.'})
  if(request.headers.origin!==origin||(request.headers['sec-fetch-site']&&!['same-origin','none'].includes(request.headers['sec-fetch-site'])))return reply(403,{error:'Yêu cầu không hợp lệ.'})
  let body;try{body=await readJson(request,6000)}catch{return reply(400,{error:'Dữ liệu không hợp lệ.'})}
  if(base)return reply(201,{campaign:store.gifts.create(user.id,body)})
  if(campaign){if(!['published','closed'].includes(body?.status))return reply(400,{error:'Trạng thái không hợp lệ.'});return reply(200,{campaign:store.gifts.publish(user.id,campaign[1],body.status)})}
  if(recipient){if(body?.referralCode!==undefined&&(typeof body.referralCode!=='string'||body.referralCode.length>64))return reply(400,{error:'Mã giới thiệu không hợp lệ.'});return reply(200,{claim:store.gifts.submit(recipient[1],user.id,body?.referralCode)})}
  if(!['approved','rejected'].includes(body?.status)||!Number.isSafeInteger(body?.requestedAt))return reply(400,{error:'Trạng thái không hợp lệ.'})
  return reply(200,{claim:store.gifts.review(user.id,review[1],body.status,body.requestedAt)})
 }catch(e){if(errors[e.message])return reply(errors[e.message][0],{error:errors[e.message][1]});throw e}
}
