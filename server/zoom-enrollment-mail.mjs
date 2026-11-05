import {randomUUID} from 'node:crypto'
import {createSmtpTransport} from './welcome-mail.mjs'
const zoomSender={name:'DUA Edu - DataLab',address:'noreply@duaedu.net'}
export const zoomContactUrl='https://www.facebook.com/profile.php?id=61568059236647'
const escapeHtml=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function zoomEnrollmentMessage({email,name,courseTitle,coursePath,pricing,priceVnd},origin='https://duaedu.net',id=randomUUID()) {
 if(!/^[^\s<>@,;\r\n]+@[^\s<>@,;\r\n]+\.[^\s<>@,;\r\n]+$/.test(email))throw new Error('INVALID_ZOOM_RECIPIENT')
 const site=new URL(origin).origin,path=/^\/courses(?:[#?]|$)/.test(coursePath||'')?coursePath:'/courses'
 const greeting=`Chào ${String(name||'bạn').replace(/[\r\n]/g,' ')},`
 const title=String(courseTitle).replace(/[\r\n]/g,' ')
 const intro=`Bạn đã đăng ký thành công lớp Zoom “${title}” trên DUA Edu.`
 const instruction='Để hoàn tất ghi danh, bạn vui lòng nhắn tin qua fanpage DUA Edu. Đội ngũ DUA Edu sẽ hướng dẫn thanh toán học phí, xác nhận lịch học và các bước tham gia lớp.'
 const reminder='Khi nhắn tin, bạn gửi tên lớp và email đã đăng ký để DUA Edu đối chiếu thông tin và hướng dẫn thanh toán.'
 const contactMessage=`Chào DUA Edu, mình vừa đăng ký “${title}” bằng email ${email}. Nhờ page hướng dẫn mình thanh toán học phí và hoàn tất thủ tục tham gia lớp nhé.`
 const nextStep='Sau khi học phí được xác nhận và ghi danh được duyệt, DUA Edu sẽ gửi hướng dẫn tham gia lớp cho bạn. Bạn cũng sẽ nhận thông báo trên DataLab khi được duyệt.'
 const tuition=pricing==='free'?'Miễn phí':pricing==='paid'&&Number.isSafeInteger(priceVnd)&&priceVnd>0?`${new Intl.NumberFormat('vi-VN').format(priceVnd)} VNĐ`:null
 if(!tuition)throw new Error('ZOOM_TUITION_REQUIRED')
 const facts=[['Lớp đã đăng ký',title],['Email đăng ký',email],['Học phí lúc đăng ký',tuition]]
 return {from:zoomSender,to:{address:email},replyTo:'datalab@duaedu.net',messageId:`<zoom-enrollment-${id}@duaedu.net>`,subject:`Đăng ký thành công lớp Zoom: ${title} — Hướng dẫn bước tiếp theo`,
  text:`${greeting}\n\n${intro}\n\n${facts.map(([key,value])=>`${key}: ${value}`).join('\n')}\n\n${instruction}\n\nNhắn tin qua fanpage DUA Edu:\n${zoomContactUrl}\n\n${reminder}\n\nBạn có thể sao chép tin nhắn này gửi cho page:\n${contactMessage}\n\n${nextStep}\n\nXem thông tin lớp: ${site}${path}\n\nHẹn gặp bạn trong lớp!\nDUA Edu\n\nBạn nhận email này vì đã đăng ký lớp Zoom trên DataLab.`,
  html:`<!doctype html><html lang="vi"><body style="margin:0;background:#f5f7f3;color:#273b30;font:16px/1.7 Arial,sans-serif"><table role="presentation" style="width:100%;max-width:600px;margin:auto;background:#fff;border-spacing:0"><tr><td style="padding:32px"><p style="color:#19775f;font-weight:bold">DUA Edu / DataLab</p><h1 style="font-size:25px;line-height:1.4">Đăng ký lớp Zoom thành công</h1><p>${escapeHtml(greeting)}</p><p>${escapeHtml(intro)}</p><div style="padding:16px 20px;background:#f0f6f1;border-radius:8px">${facts.map(([key,value])=>`<p style="margin:5px 0"><strong>${escapeHtml(key)}:</strong> ${escapeHtml(value)}</p>`).join('')}</div><p>${instruction}</p><p><a href="${zoomContactUrl}" style="display:inline-block;padding:12px 20px;border-radius:7px;background:#19775f;color:white;text-decoration:none">Nhắn fanpage DUA Edu</a></p><p>${reminder}</p><p>Bạn có thể sao chép tin nhắn này gửi cho page:</p><blockquote style="margin:0;padding:14px 18px;border-left:3px solid #19775f;background:#f0f6f1">${escapeHtml(contactMessage)}</blockquote><p>${nextStep}</p><p><a href="${escapeHtml(site+path)}" style="color:#19775f">Xem thông tin lớp học</a></p><p>Hẹn gặp bạn trong lớp!<br>DUA Edu</p><p style="font-size:12px;color:#738076;border-top:1px solid #e4ebe2;padding-top:16px">Bạn nhận email này vì đã đăng ký lớp Zoom trên DataLab.</p></td></tr></table></body></html>`,disableFileAccess:true,disableUrlAccess:true}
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
      AND json_extract(w.payload,'$.tuitionCapturedAt')=w.enrolled_at
      AND (json_extract(w.payload,'$.pricing')='free' OR
        (json_extract(w.payload,'$.pricing')='paid' AND json_type(w.payload,'$.priceVnd')='integer'
          AND json_extract(w.payload,'$.priceVnd') BETWEEN 1 AND 9007199254740991))
      AND ((w.status='pending' AND w.next_attempt_at<=?) OR (w.status='sending' AND w.locked_until<=?))
      ORDER BY w.created_at,w.id LIMIT 1) RETURNING id,user_id,course,payload,attempts`).get(lease,time+300000,time,time)
   if(!job)return
   try{
    const user=store.db.prepare('SELECT email,name FROM users WHERE id=?').get(job.user_id)
    const payload=JSON.parse(job.payload)
    const id=await send({...user,...payload},job.id)
    store.db.prepare("UPDATE zoom_enrollment_emails SET status='sent',sent_at=?,message_id=?,lease=NULL,locked_until=NULL WHERE id=? AND lease=?").run(now(),id||null,job.id,lease)
   }catch{
    store.db.prepare("UPDATE zoom_enrollment_emails SET status='pending',next_attempt_at=?,lease=NULL,locked_until=NULL WHERE id=? AND lease=?").run(now()+Math.min(86400000,60000*2**(job.attempts-1)),job.id,lease)
    log.error('Zoom enrollment email send failed; queued for retry')
   }
  }
 }
 return {run(){if(!running)running=drain().catch(()=>log.error('Zoom enrollment email worker failed')).finally(()=>{running=null});return running}}
}
