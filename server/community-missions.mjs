import {randomUUID} from 'node:crypto'
export const missionStartsAt=Date.parse('2026-10-22T00:00:00+07:00'),missionEndsAt=Date.parse('2026-10-29T22:37:18+07:00')
export const missionReopensAt=Date.parse('2026-11-06T00:00:00+07:00')
export const missionNewRoundAt=Date.parse('2026-11-16T13:22:46+07:00')
const currentCampaign='threads-20261116',limit=100,day=86400000
const campaignFor=now=>now>=missionNewRoundAt?currentCampaign:'legacy'
const campaignStatus=now=>now<missionStartsAt?'upcoming':now>=missionReopensAt?'active':now>=missionEndsAt?'ended':'active'
export function threadsPost(value){
 if(typeof value!=='string'||value.length>500)throw Error('INVALID_LINK')
 let url;try{url=new URL(value.trim())}catch{throw Error('INVALID_LINK')}
 if(url.protocol!=='https:'||!['threads.net','www.threads.net','threads.com','www.threads.com'].includes(url.hostname)||url.port||url.username||url.password||!/^\/(?:@[A-Za-z0-9._]+\/post\/[A-Za-z0-9_-]+|share\/[A-Za-z0-9_-]+={0,2})\/?$/.test(url.pathname))throw Error('INVALID_LINK')
 return `https://www.threads.com${url.pathname.replace(/\/$/,'')}`
}
export function createCommunityMissions(db){
 db.exec(`CREATE TABLE IF NOT EXISTS community_mission_claims(
 user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, post_url TEXT NOT NULL UNIQUE,
 status TEXT NOT NULL CHECK(status IN ('pending','approved','rejected')),requested_at INTEGER NOT NULL,
 reviewed_at INTEGER,reviewed_by TEXT REFERENCES users(id),note TEXT NOT NULL DEFAULT '',expires_at INTEGER
 )`)
 if(!db.prepare('PRAGMA table_info(community_mission_claims)').all().some(c=>c.name==='campaign_id'))db.exec("ALTER TABLE community_mission_claims ADD COLUMN campaign_id TEXT NOT NULL DEFAULT 'legacy'")
 const get=id=>db.prepare('SELECT user_id AS userId,post_url AS postUrl,status,requested_at AS requestedAt,note,expires_at AS expiresAt FROM community_mission_claims WHERE user_id=?').get(id)??null
 const remaining=(now=Date.now())=>Math.max(0,(now>=missionNewRoundAt?limit:150)-db.prepare("SELECT count(*) AS n FROM community_mission_claims WHERE campaign_id=? AND status IN ('pending','approved')").get(campaignFor(now)).n)
 const notify=(userId,title,body,now)=>{
 const at=db.prepare("UPDATE app_clocks SET value=MAX(value+1,?) WHERE name='notification' RETURNING value").get(now).value
 db.prepare(`INSERT INTO notifications(id,title,body,link,cta_label,audience,recipient_user_id,published_at,created_at,updated_at) VALUES(?,?,?,?,?,'all',?,?,?,?)`).run(randomUUID(),title,body,'/missions?tab=events&mission=threads','Xem nhiệm vụ',userId,at,now,now)
 }
 return {
 view(userId,now=Date.now()){
 const recipients=db.prepare(`SELECT u.name,u.image,c.reviewed_at AS receivedAt FROM community_mission_claims c JOIN users u ON u.id=c.user_id WHERE c.status='approved' AND u.disabled=0 ORDER BY c.reviewed_at DESC,c.user_id LIMIT 1000`).all()
 const feedbackRow=userId&&db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='feedback_reward_grants'").get()?db.prepare('SELECT base_at,bonus_at FROM feedback_reward_grants WHERE user_id=?').get(userId):null
 const feedback={baseClaimed:Boolean(feedbackRow?.base_at),bonusClaimed:Boolean(feedbackRow?.bonus_at)}
 const recipientCount=db.prepare("SELECT count(*) AS n FROM community_mission_claims c JOIN users u ON u.id=c.user_id WHERE c.status='approved' AND u.disabled=0").get().n
 const previousRecipientCount=db.prepare("SELECT COUNT(*) AS n FROM community_mission_claims c JOIN users u ON u.id=c.user_id WHERE c.status='approved' AND c.campaign_id='legacy' AND u.disabled=0").get().n
 const previousRecipients=db.prepare("SELECT u.name,u.image,c.reviewed_at AS receivedAt FROM community_mission_claims c JOIN users u ON u.id=c.user_id WHERE c.status='approved' AND c.campaign_id='legacy' AND u.disabled=0 ORDER BY c.reviewed_at DESC,c.user_id LIMIT 1000").all()
 const currentCounts=db.prepare("SELECT COALESCE(SUM(status='approved'),0) AS roundApprovedCount,COALESCE(SUM(status='pending'),0) AS roundPendingCount FROM community_mission_claims WHERE campaign_id=?").get(campaignFor(now))
 const counts=db.prepare("SELECT COALESCE(SUM(status='approved'),0) AS approvedCount,COALESCE(SUM(status='pending'),0) AS pendingCount FROM community_mission_claims").get()
 return {...counts,...currentCounts,previousRecipientCount,previousRecipients,roundId:campaignFor(now),previousQuantity:now>=missionNewRoundAt?150:100,addedQuantity:now>=missionNewRoundAt?100:50,remaining:remaining(now),quantity:now>=missionNewRoundAt?limit:150,startsAt:now>=missionNewRoundAt?missionNewRoundAt:missionStartsAt,endsAt:now>=missionReopensAt?null:missionEndsAt,feedback,status:campaignStatus(now),claim:userId?get(userId):null,recipients,recipientCount}
 },
 submit(userId,value,now=Date.now()){
 const postUrl=threadsPost(value)
 db.exec('BEGIN IMMEDIATE')
 try{
 const user=db.prepare('SELECT role,disabled FROM users WHERE id=?').get(userId)
 if(!user||user.disabled)throw Error('ACCOUNT_UNAVAILABLE')
 const old=get(userId)
 if(old&&old.status!=='rejected'){db.exec('COMMIT');return old}
 if(campaignStatus(now)==='upcoming')throw Error('NOT_STARTED')
 if(campaignStatus(now)==='ended')throw Error('CAMPAIGN_ENDED')
 if(['student','admin'].includes(user.role))throw Error('ALREADY_TIER')
 if(remaining(now)===0)throw Error('SOLD_OUT')
 if(db.prepare('SELECT 1 FROM community_mission_claims WHERE post_url=? AND user_id<>?').get(postUrl,userId))throw Error('DUPLICATE_LINK')
 const requestedAt=Math.max(now,(old?.requestedAt??0)+1)
 db.prepare(`INSERT INTO community_mission_claims(user_id,post_url,status,requested_at,campaign_id) VALUES(?,?,'pending',?,?) ON CONFLICT(user_id) DO UPDATE SET post_url=excluded.post_url,status='pending',requested_at=excluded.requested_at,reviewed_at=NULL,reviewed_by=NULL,note='',expires_at=NULL,campaign_id=excluded.campaign_id`).run(userId,postUrl,requestedAt,campaignFor(now))
 const at=db.prepare("UPDATE app_clocks SET value=MAX(value+1,?) WHERE name='notification' RETURNING value").get(now).value
 db.prepare(`INSERT INTO notifications(id,title,body,link,cta_label,audience,published_at,created_at,updated_at) VALUES(?,?,?,?,?,'admin',?,?,?)`).run(randomUUID(),'Nhiệm vụ cộng đồng chờ duyệt','Có bài chia sẻ Threads mới cần kiểm tra.','/admin?tab=community-missions','Duyệt bài',at,now,now)
 db.exec('COMMIT');return get(userId)
 }catch(e){db.exec('ROLLBACK');throw e}
 },
 list(status='pending',page=1){return {claims:db.prepare(`SELECT c.user_id AS userId,c.post_url AS postUrl,c.status,c.requested_at AS requestedAt,c.reviewed_at AS reviewedAt,c.expires_at AS expiresAt,c.note,u.name,u.email,u.disabled FROM community_mission_claims c JOIN users u ON u.id=c.user_id WHERE c.status=? ORDER BY c.requested_at,c.user_id LIMIT 50 OFFSET ?`).all(status,(page-1)*50),total:db.prepare('SELECT count(*) AS n FROM community_mission_claims WHERE status=?').get(status).n,pageSize:50}},
 review(actorId,userId,status,requestedAt,note='',now=Date.now()){
 if(!['approved','rejected'].includes(status)||!Number.isSafeInteger(requestedAt)||typeof note!=='string'||note.length>500||(status==='rejected'&&!note.trim()))throw Error('INVALID_REVIEW')
 db.exec('BEGIN IMMEDIATE')
 try{
 const actor=db.prepare('SELECT role,disabled FROM users WHERE id=?').get(actorId)
 if(actor?.role!=='admin'||actor.disabled)throw Error('ADMIN_REQUIRED')
 const claim=get(userId)
 if(!claim)throw Error('NOT_FOUND')
 if(claim.requestedAt!==requestedAt)throw Error('STALE_REVIEW')
 if(claim.status!=='pending'){if(claim.status!==status)throw Error('STALE_REVIEW');db.exec('COMMIT');return claim}
 const user=db.prepare('SELECT role,disabled,plus_expires_at AS expires FROM users WHERE id=?').get(userId)
 if(!user||user.disabled)throw Error('ACCOUNT_UNAVAILABLE')
 let expiry=null
 if(status==='approved'&&!['student','admin'].includes(user.role)){
 // Preserve an existing permanent Plus grant; extend a timed grant by 30 days.
 if(user.role!=='plus'||user.expires!=null){expiry=Math.max(now,user.role==='plus'?user.expires??now:now)+30*day;db.prepare("UPDATE users SET role='plus',plus_expires_at=?,updated_at=? WHERE id=?").run(expiry,now,userId)}
 }
 db.prepare('UPDATE community_mission_claims SET status=?,note=?,reviewed_at=?,reviewed_by=?,expires_at=? WHERE user_id=?').run(status,note.trim(),now,actorId,expiry,userId)
 notify(userId,status==='approved'?'Nhiệm vụ cộng đồng đã được duyệt':'Bài chia sẻ cần bổ sung',status==='approved'?'Cảm ơn bạn đã chia sẻ! Quyền Plus 30 ngày đã được cấp; quyền Plus vĩnh viễn hoặc Pro hiện có được giữ nguyên.':note.trim(),now)
 db.prepare('INSERT INTO admin_events(actor_id,action,target,detail,created_at) VALUES(?,?,?,?,?)').run(actorId,'community-mission.review',userId,JSON.stringify({status,note:note.trim(),postUrl:claim.postUrl}),now)
 db.exec('COMMIT');return get(userId)
 }catch(e){db.exec('ROLLBACK');throw e}
 }
 }
}
const messages={NOT_STARTED:'Nhiệm vụ mở từ 22/10/2026. Hẹn bạn quay lại!',CAMPAIGN_ENDED:'Sự kiện chia sẻ Threads đã kết thúc. Theo dõi các sự kiện tiếp theo tại DUA Edu.',INVALID_LINK:'Nhập link Threads hợp lệ dạng /@ten/post/... hoặc /share/... trên threads.com hoặc threads.net.',DUPLICATE_LINK:'Bài đăng này đã được gửi bởi tài khoản khác.',ACCOUNT_UNAVAILABLE:'Tài khoản không khả dụng.',ALREADY_TIER:'Tài khoản Pro hoặc quản trị đã có quyền cao hơn Plus.',SOLD_OUT:'Đã hết suất nhận thưởng đợt này.',ADMIN_REQUIRED:'Bạn không có quyền quản trị.',NOT_FOUND:'Không tìm thấy yêu cầu.',STALE_REVIEW:'Yêu cầu đã thay đổi. Vui lòng làm mới.',INVALID_REVIEW:'Vui lòng nhập lý do cần bổ sung (tối đa 500 ký tự) và trạng thái hợp lệ.'}
export async function handleCommunityMissions({request,response,url,user,store,origin,json,readJson}){
 const own=url.pathname==='/api/community-missions',admin=url.pathname==='/api/admin/community-missions',review=/^\/api\/admin\/community-missions\/([^/]+)$/.exec(url.pathname)
 if(!own&&!admin&&!review)return false
 const reply=(code,data)=>{json(response,code,data);return true}
 if(own&&request.method==='GET')return reply(200,store.communityMissions.view(user?.id))
 if(!user)return reply(401,{error:'Vui lòng đăng nhập để tiếp tục.'})
 if(!own&&user.role!=='admin')return reply(403,{error:messages.ADMIN_REQUIRED})
 const daily=!own&&url.searchParams.get('scope')==='daily'
 if(admin&&request.method==='GET'){
 const status=url.searchParams.get('status')||'pending',page=Number(url.searchParams.get('page')||1)
 if(!['pending','approved','rejected'].includes(status)||!Number.isSafeInteger(page)||page<1||page>100000)return reply(400,{error:'Bộ lọc không hợp lệ.'})
 return reply(200,daily?store.dailyMissions.threads.list(status,page):store.communityMissions.list(status,page))
 }
 if(!(own&&request.method==='POST')&&!(review&&request.method==='PATCH'))return reply(405,{error:'Phương thức không hợp lệ.'})
 if(request.headers.origin!==origin||(request.headers['sec-fetch-site']&&!['same-origin','none'].includes(request.headers['sec-fetch-site'])))return reply(403,{error:'Yêu cầu không hợp lệ.'})
 let body;try{body=await readJson(request,4000)}catch{return reply(400,{error:'Dữ liệu không hợp lệ.'})}
 if(own&&body?.accepted!==true)return reply(400,{error:'Vui lòng xác nhận điều kiện tham gia.'})
 if(daily){
  try{return reply(200,{claim:store.dailyMissions.threads.review(user.id,review[1],body??{},Date.now())})}
  catch(e){if(e.status)return reply(e.status,{error:e.message});throw e}
 }
 try{return reply(200,{claim:own?store.communityMissions.submit(user.id,body.postUrl):store.communityMissions.review(user.id,review[1],body?.status,body?.requestedAt,body?.note)})}catch(e){if(messages[e.message])return reply(e.message==='ADMIN_REQUIRED'?403:e.message==='NOT_FOUND'?404:400,{error:messages[e.message]});throw e}
}
