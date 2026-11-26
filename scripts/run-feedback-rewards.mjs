// Run inside the production auth container using the generated stdin bundle.
import {DatabaseSync} from 'node:sqlite'
import {createFeedbackRewards} from './server/feedback-rewards.mjs'
const db=new DatabaseSync(process.env.AUTH_DATABASE_PATH)
db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=10000')
const emails=[...new Set(RECIPIENTS.map(e=>e.trim().toLowerCase()).filter(Boolean))]
const accounts=emails.map(email=>({email,...db.prepare('SELECT id,role,disabled,plus_expires_at AS expiry FROM users WHERE lower(email)=?').get(email)}))
const missing=accounts.filter(u=>!u.id).map(u=>u.email)
const found=accounts.filter(u=>u.id)
const previous=found.filter(u=>db.prepare('SELECT 1 FROM feedback_reward_grants WHERE user_id=?').get(u.id))
console.log(JSON.stringify({mode:APPLY?'apply':'preview',input:RECIPIENTS.length,unique:emails.length,found:found.length,missing,disabled:found.filter(u=>u.disabled).map(u=>u.email),roles:found.reduce((a,u)=>(a[u.role]=(a[u.role]||0)+1,a),{}),alreadyGranted:previous.map(u=>u.email)}))
if(APPLY){
 const actor=db.prepare("SELECT id FROM users WHERE lower(email)='silasnguyen98@gmail.com' AND role='admin' AND disabled=0").get()
 if(!actor)throw Error('ADMIN_NOT_FOUND')
 const transport=createSmtpTransport()
 if(!transport)throw Error('SMTP_NOT_CONFIGURED')
 db.exec(`CREATE TABLE IF NOT EXISTS feedback_reward_mail_outbox(user_id TEXT PRIMARY KEY REFERENCES users(id),status TEXT NOT NULL DEFAULT 'pending',message_id TEXT,sent_at INTEGER,error TEXT)`)
 const rewards=createFeedbackRewards(db),results=[]
 for(const u of found){
  if(u.disabled)continue
  const preserved=['admin','student'].includes(u.role)||u.role==='plus'&&u.expiry==null
  const grant=rewards.grant(actor.id,u.email,'base',true,'Danh sách feedback do quản trị viên xác nhận; mỗi tài khoản một lần.')
  const title='DUA Edu tặng bạn 14 ngày Plus'
  const body=preserved?'Cảm ơn bạn đã góp ý trong chương trình “Góp ý trải nghiệm, nhận Plus”. DUA Edu đã ghi nhận phần quà 14 ngày Plus và giữ nguyên quyền lợi hiện có của bạn.':u.role==='plus'&&u.expiry>Date.now()?'Cảm ơn bạn đã góp ý trong chương trình “Góp ý trải nghiệm, nhận Plus”. DUA Edu đã cộng thêm 14 ngày vào hạn Plus hiện tại của bạn. Chúc bạn học vui!':'Cảm ơn bạn đã góp ý trong chương trình “Góp ý trải nghiệm, nhận Plus”. DUA Edu tặng bạn 14 ngày Plus. Quà đã được thêm vào tài khoản, bạn vào học nhé!'
  db.prepare("UPDATE notifications SET title=?,body=?,updated_at=? WHERE recipient_user_id=? AND created_at=? AND title IN ('Cảm ơn feedback của bạn · Plus 14 ngày','DUA Edu tặng bạn 14 ngày Plus')").run(title,body,Date.now(),u.id,grant.baseAt)
  db.prepare('INSERT OR IGNORE INTO feedback_reward_mail_outbox(user_id) VALUES(?)').run(u.id)
  const job=db.prepare('SELECT status FROM feedback_reward_mail_outbox WHERE user_id=?').get(u.id)
  const row={email:u.email,alreadyGranted:grant.alreadyGranted,preserved,expiresAt:grant.expiresAt}
  if(job.status==='sent'){row.mail='alreadySent';results.push(row);continue}
  if(job.status==='sending'){row.mail='needsReview';results.push(row);continue}
  db.prepare("UPDATE feedback_reward_mail_outbox SET status='sending',error=NULL WHERE user_id=?").run(u.id)
  try{
   const message=feedbackRewardMessage(u.email,'https://learn.duadata.net',`base-${u.id}`,{preserved})
   const sent=await transport.sendMail(message)
   if(sent.accepted?.length!==1||sent.rejected?.length)throw Error('RECIPIENT_REJECTED')
   db.prepare("UPDATE feedback_reward_mail_outbox SET status='sent',sent_at=?,message_id=? WHERE user_id=?").run(Date.now(),sent.messageId,u.id)
   row.mail='sent'
  }catch(e){db.prepare("UPDATE feedback_reward_mail_outbox SET status='review',error=? WHERE user_id=?").run(e.code||e.message,u.id);row.mail='failed';row.error=e.code||e.message}
  results.push(row)
  console.log(JSON.stringify(row))
 }
 transport.close()
 console.log(JSON.stringify({summary:true,granted:results.filter(r=>!r.alreadyGranted).length,preserved:results.filter(r=>r.preserved).length,sent:results.filter(r=>r.mail==='sent').length,failed:results.filter(r=>r.mail==='failed').length,needsReview:results.filter(r=>r.mail==='needsReview').length}))
}
db.close()
