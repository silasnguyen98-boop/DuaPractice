import {randomUUID} from 'node:crypto'
import {createSmtpTransport,welcomeSender} from './welcome-mail.mjs'
export const zoomContactUrl='https://www.facebook.com/profile.php?id=61568059236647'
const escapeHtml=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function zoomEnrollmentMessage({email,name,courseTitle,coursePath,scheduleLabel,timeLabel},origin='https://duaedu.net',id=randomUUID()) {
 if(!/^[^\s<>@,;\r\n]+@[^\s<>@,;\r\n]+\.[^\s<>@,;\r\n]+$/.test(email))throw new Error('INVALID_ZOOM_RECIPIENT')
 const site=new URL(origin).origin,path=/^\/courses(?:[#?]|$)/.test(coursePath||'')?coursePath:'/courses'
 const greeting=`Chào ${String(name||'bạn').replace(/[\r\n]/g,' ')},`
 const title=String(courseTitle).replace(/[\r\n]/g,' ')
 const intro=`DUA Edu đã nhận đăng ký lớp Zoom “${title}” của bạn.`
 const instruction='Vui lòng liên hệ DUA Edu để được tư vấn lịch học, học phí và hoàn tất ghi danh. Đăng ký này chưa đồng nghĩa với việc đã được duyệt vào lớp.'
 const reminder='Khi nhắn tin, bạn gửi tên lớp và email đã đăng ký để DUA Edu kiểm tra.'
 const facts=[['Lớp đã đăng ký',title],['Email đăng ký',email],...(scheduleLabel?[['Lịch dự kiến',scheduleLabel]]:[]),...(timeLabel?[['Thời gian học',timeLabel]]:[])]
 return {from:welcomeSender,to:{address:email},replyTo:welcomeSender.address,messageId:`<zoom-enrollment-${id}@duaedu.net>`,subject:`Đã nhận đăng ký lớp Zoom: ${title}`,
  text:`${greeting}\n\n${intro}\n\n${facts.map(([key,value])=>`${key}: ${value}`).join('\n')}\n\n${instruction}\n\nLiên hệ DUA Edu qua Facebook:\n${zoomContactUrl}\n\n${reminder}\n\nXem thông tin lớp: ${site}${path}\n\nBạn sẽ nhận thông báo trên DataLab khi được duyệt vào lớp.\nDUA Edu\n\nBạn nhận email này vì đã đăng ký lớp Zoom trên DataLab.`,
  html:`<!doctype html><html lang="vi"><body style="margin:0;background:#f5f7f3;color:#273b30;font:16px/1.7 Arial,sans-serif"><table role="presentation" style="width:100%;max-width:600px;margin:auto;background:#fff;border-spacing:0"><tr><td style="padding:32px"><p style="color:#19775f;font-weight:bold">DUA Edu / DataLab</p><h1 style="font-size:25px;line-height:1.4">Đã nhận đăng ký lớp Zoom</h1><p>${escapeHtml(greeting)}</p><p>${escapeHtml(intro)}</p><div style="padding:16px 20px;background:#f0f6f1;border-radius:8px">${facts.map(([key,value])=>`<p style="margin:5px 0"><strong>${escapeHtml(key)}:</strong> ${escapeHtml(value)}</p>`).join('')}</div><p>${instruction}</p><p><a href="${zoomContactUrl}" style="display:inline-block;padding:12px 20px;border-radius:7px;background:#19775f;color:white;text-decoration:none">Liên hệ DUA Edu qua Facebook</a></p><p>${reminder}</p><p><a href="${escapeHtml(site+path)}" style="color:#19775f">Xem thông tin lớp học</a></p><p>Bạn sẽ nhận thông báo trên DataLab khi được duyệt vào lớp.</p><p>Hẹn gặp bạn trong lớp!<br>DUA Edu</p><p style="font-size:12px;color:#738076;border-top:1px solid #e4ebe2;padding-top:16px">Bạn nhận email này vì đã đăng ký lớp Zoom trên DataLab.</p></td></tr></table></body></html>`,disableFileAccess:true,disableUrlAccess:true}
}
export function createZoomEnrollmentMailer(env=process.env) {
 if(env.ZOOM_ENROLLMENT_MAIL_ENABLED!=='true')return null
 const transport=createSmtpTransport(env)
 if(!transport)return null
 return async(user,id)=>{
  const result=await transport.sendMail(zoomEnrollmentMessage(user,env.APP_ORIGIN,id))
  if(!result.accepted?.length||result.rejected?.length)throw new Error('ZOOM_RECIPIENT_REJECTED')
  return result.messageId
 }
}
export function createZoomEnrollmentWorker({store,send,log=console,now=Date.now}) {
 let running=null
 async function drain(){
  if(!send)return
  for(let i=0;i<10;i++){
   const time=now(),lease=randomUUID()
   const job=store.db.prepare(`UPDATE zoom_enrollment_emails SET status='sending',lease=?,locked_until=?,attempts=attempts+1
    WHERE id=(SELECT w.id FROM zoom_enrollment_emails w JOIN users u ON u.id=w.user_id
      JOIN course_enrollments e ON e.user_id=w.user_id AND e.course=w.course AND e.enrolled_at=w.enrolled_at
      WHERE u.disabled=0 AND e.status IN ('pending','approved') AND w.attempts<10
      AND ((w.status='pending' AND w.next_attempt_at<=?) OR (w.status='sending' AND w.locked_until<=?))
      ORDER BY w.created_at,w.id LIMIT 1) RETURNING id,user_id,payload,attempts`).get(lease,time+300000,time,time)
   if(!job)return
   try{
    const user=store.db.prepare('SELECT email,name FROM users WHERE id=?').get(job.user_id)
    const id=await send({...user,...JSON.parse(job.payload)},job.id)
    store.db.prepare("UPDATE zoom_enrollment_emails SET status='sent',sent_at=?,message_id=?,lease=NULL,locked_until=NULL WHERE id=? AND lease=?").run(now(),id||null,job.id,lease)
   }catch{
    store.db.prepare("UPDATE zoom_enrollment_emails SET status='pending',next_attempt_at=?,lease=NULL,locked_until=NULL WHERE id=? AND lease=?").run(now()+Math.min(86400000,60000*2**(job.attempts-1)),job.id,lease)
    log.error('Zoom enrollment email send failed; queued for retry')
   }
  }
 }
 return {run(){if(!running)running=drain().catch(()=>log.error('Zoom enrollment email worker failed')).finally(()=>{running=null});return running}}
}
