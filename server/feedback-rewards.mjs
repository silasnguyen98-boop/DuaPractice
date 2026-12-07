import {randomUUID} from 'node:crypto'
import campaign from './feedback-campaign.json' with {type:'json'}
const day=86400000
const errors={ADMIN_REQUIRED:'Bạn không có quyền quản trị.',NOT_FOUND:'Không tìm thấy tài khoản theo email.',ACCOUNT_UNAVAILABLE:'Tài khoản đã bị khóa.',INVALID_REQUEST:'Kiểm tra email, loại phần thưởng và xác nhận đã đối chiếu form.',BASE_REQUIRED:'Cần cấp 14 ngày từ form trước khi cộng thêm 16 ngày.',NOTE_REQUIRED:'Nhập nhận xét về đóng góp chi tiết, hữu ích trước khi cấp thêm 16 ngày.'}
export function createFeedbackRewards(db){
 db.exec(`CREATE TABLE IF NOT EXISTS feedback_reward_grants(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,base_at INTEGER NOT NULL,base_by TEXT NOT NULL REFERENCES users(id),bonus_at INTEGER,bonus_by TEXT REFERENCES users(id),note TEXT NOT NULL DEFAULT '',expires_at INTEGER)`)
 const fields=`SELECT u.id AS userId,u.name,u.email,u.role,u.disabled,g.base_at AS baseAt,g.bonus_at AS bonusAt,g.note,g.expires_at AS expiresAt FROM users u LEFT JOIN feedback_reward_grants g ON g.user_id=u.id`
 const get=id=>db.prepare(fields+' WHERE u.id=?').get(id)
 const service={
 list(q='',page=1){
  const where=" WHERE (?!='' OR g.user_id IS NOT NULL) AND (instr(lower(u.email),lower(?))>0 OR instr(lower(COALESCE(u.display_name,u.name)),lower(?))>0)"
  return {entries:db.prepare(fields+where+' ORDER BY COALESCE(g.bonus_at,g.base_at,0) DESC,u.name,u.id LIMIT 50 OFFSET ?').all(q,q,q,(page-1)*50),total:db.prepare('SELECT COUNT(*) AS n FROM users u LEFT JOIN feedback_reward_grants g ON g.user_id=u.id'+where).get(q,q,q).n,pageSize:50}
 },
 grant(actorId,email,stage,verified,note='',now=Date.now()){
  if(typeof email!=='string'||email.length>254||!email.trim()||!['base','bonus'].includes(stage)||verified!==true||typeof note!=='string'||note.length>1000)throw Error('INVALID_REQUEST')
  db.exec('BEGIN IMMEDIATE')
  try{
   const actor=db.prepare('SELECT role,disabled FROM users WHERE id=?').get(actorId)
   if(actor?.role!=='admin'||actor.disabled)throw Error('ADMIN_REQUIRED')
   const target=db.prepare('SELECT id,role,disabled,plus_expires_at AS expires FROM users WHERE lower(email)=?').get(email.trim().toLowerCase())
   if(!target)throw Error('NOT_FOUND')
   if(target.disabled)throw Error('ACCOUNT_UNAVAILABLE')
   const old=get(target.id)
   if(stage==='base'&&old.baseAt!=null||stage==='bonus'&&old.bonusAt!=null){db.exec('COMMIT');return {...old,alreadyGranted:true}}
   if(stage==='bonus'&&old.baseAt==null)throw Error('BASE_REQUIRED')
   if(stage==='bonus'&&!note.trim())throw Error('NOTE_REQUIRED')
   const days=stage==='base'?campaign.baseDays:campaign.bonusDays
   let expiresAt=null
   const preserved=['student','admin'].includes(target.role)||target.role==='plus'&&target.expires==null
   if(!preserved){expiresAt=Math.max(now,target.role==='plus'?target.expires??now:now)+days*day;db.prepare("UPDATE users SET role='plus',plus_expires_at=?,updated_at=? WHERE id=?").run(expiresAt,now,target.id)}
   if(stage==='base')db.prepare('INSERT INTO feedback_reward_grants(user_id,base_at,base_by,note,expires_at) VALUES(?,?,?,?,?)').run(target.id,now,actorId,note.trim(),expiresAt)
   else db.prepare('UPDATE feedback_reward_grants SET bonus_at=?,bonus_by=?,note=?,expires_at=? WHERE user_id=?').run(now,actorId,note.trim(),expiresAt,target.id)
   db.prepare('INSERT INTO admin_events(actor_id,action,target,detail,created_at) VALUES(?,?,?,?,?)').run(actorId,'feedback-reward.'+stage,target.id,JSON.stringify({days,note:note.trim(),preserved,expiresAt}),now)
   const at=db.prepare("UPDATE app_clocks SET value=MAX(value+1,?) WHERE name='notification' RETURNING value").get(now).value
   const title=stage==='base'?'Cảm ơn feedback của bạn · Plus 14 ngày':'Feedback hữu ích · Tặng thêm Plus 16 ngày'
   const body=preserved?'DUA Edu đã ghi nhận phản hồi của bạn. Quyền Plus vĩnh viễn hoặc Pro hiện có được giữ nguyên.':stage==='base'?'Cảm ơn bạn đã điền form góp ý trải nghiệm. DUA Edu đã cấp Plus 14 ngày cho tài khoản của bạn.':'Góp ý chi tiết và hữu ích của bạn đã được ghi nhận. DUA Edu đã cộng thêm Plus 16 ngày; tổng phần thưởng sự kiện là 30 ngày.'
   db.prepare(`INSERT INTO notifications(id,title,body,link,cta_label,audience,recipient_user_id,published_at,created_at,updated_at) VALUES(?,?,?,?,?,'all',?,?,?,?)`).run(randomUUID(),title,body,'/profile#profile-membership-title','Xem gói tài khoản',target.id,at,now,now)
   db.exec('COMMIT');return {...get(target.id),alreadyGranted:false}
  }catch(error){db.exec('ROLLBACK');throw error}
 },
 async handle({request,response,url,user,origin,json,readJson}){
  if(!user)return json(response,401,{error:'Vui lòng đăng nhập.'})
  if(user.role!=='admin')return json(response,403,{error:errors.ADMIN_REQUIRED})
  if(request.method==='GET'){
   const q=(url.searchParams.get('q')??'').trim().slice(0,100),page=Number(url.searchParams.get('page')??1)
   if(!Number.isSafeInteger(page)||page<1||page>100000)return json(response,400,{error:'Trang không hợp lệ.'})
   return json(response,200,service.list(q,page))
  }
  if(request.method!=='POST')return json(response,405,{error:'Phương thức không hợp lệ.'})
  if(request.headers.origin!==origin||!['same-origin','none',undefined].includes(request.headers['sec-fetch-site']))return json(response,403,{error:'Yêu cầu không hợp lệ.'})
  let body;try{body=await readJson(request,4000)}catch{return json(response,400,{error:'Dữ liệu không hợp lệ.'})}
  try{return json(response,200,{entry:service.grant(user.id,body?.email,body?.stage,body?.verified,body?.note??'')})}catch(error){if(errors[error.message])return json(response,error.message==='ADMIN_REQUIRED'?403:error.message==='NOT_FOUND'?404:400,{error:errors[error.message]});throw error}
 }
 }
 return service
}
