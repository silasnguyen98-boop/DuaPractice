import {isAdminOnlyCourse} from './admin-only-courses.mjs'
import nodemailer from 'nodemailer'
import { randomUUID } from 'node:crypto'
import { pathToFileURL } from 'node:url'

export const welcomeSender = { name: 'DUA Edu - DataLab', address: 'datalab@duaedu.net' }
const escapeHtml = text => String(text).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))
export function popularWelcomeCourses(store) {
  const cards = new Map(store.libraryCourses().filter(c => c.visible && !isAdminOnlyCourse(c.course) && !['sheets-case','powerbi-case','python-cases'].includes(c.id)).map(c => [c.course,c]))
  const counts = new Map(store.enrollmentCounts().map(c => [c.course,c.approved]))
  return store.coursePolicies().filter(c => c.pricing === 'free' && cards.has(c.id))
    .sort((a,b) => (counts.get(b.id) || 0) - (counts.get(a.id) || 0) || a.id.localeCompare(b.id))
    .slice(0,3).map(c => ({id:c.id,title:c.title,path:c.path,description:cards.get(c.id).description}))
}
export function welcomeMessage({ email, name, courses = [] }, origin = 'https://learn.duadata.net', messageId = randomUUID()) {
  if (!/^[^\s<>@,;\r\n]+@[^\s<>@,;\r\n]+\.[^\s<>@,;\r\n]+$/.test(email)) throw new Error('INVALID_WELCOME_RECIPIENT')
  const site = new URL(origin).origin
  const greeting = `Chào ${String(name || 'bạn').replace(/[\r\n]/g, ' ')},`
  const intro = 'Chào mừng bạn đến với DataLab của DUA Edu! Tài khoản của bạn đã sẵn sàng.'
  const links = courses.slice(0,3).map(c => [c.title,c.path,c.description])
  const note = 'Bắt đầu với 3 khóa miễn phí được nhiều học viên tham gia nhất trên DataLab. Với lớp cần duyệt, bạn sẽ nhận thông báo trong chuông trên DataLab khi được duyệt.'
  const contact = 'https://www.facebook.com/dua.edu/'
  const follow = 'Theo dõi fanpage DUA Edu để cập nhật bài học mới, lịch mở lớp và những chia sẻ về phân tích dữ liệu.'
  const footer = 'Bạn nhận email này vì vừa tạo tài khoản bằng lần đăng nhập đầu tiên trên DataLab.'
  return {
    from: welcomeSender, to: {address: email}, replyTo: welcomeSender.address,
    messageId: `<${messageId}@duaedu.net>`, subject: 'Chào mừng bạn đến với DataLab - DUA Edu',
    text: `${greeting}\n\n${intro}\n\n${note}\n\n${links.map(([title,path,description])=>`${title}\n${description}\n${site}${path}`).join('\n\n')}\n\n${follow}\n${contact}\n\nCần hỗ trợ? Nhắn DUA Edu qua fanpage trên nhé.\n\nHẹn gặp bạn trong lớp!\nDUA Edu\n\n${footer}`,
    html: `<!doctype html><html lang="vi"><body style="margin:0;background:#f5f7f3;color:#273b30;font:16px/1.7 Arial,sans-serif"><table role="presentation" style="width:100%;max-width:600px;margin:auto;background:#fff;border-spacing:0"><tr><td style="padding:32px"><p style="color:#397359;font-weight:bold">DUA Edu / DataLab</p><h1 style="font-size:26px;line-height:1.4">Rất vui được gặp bạn ở đây!</h1><p>${escapeHtml(greeting)}</p><p>${intro}</p><p>${note}</p>${links.map(([title,path,description])=>`<div style="padding:16px 0;border-top:1px solid #e4ebe2"><a style="color:#21654d;font-weight:bold" href="${escapeHtml(site+path)}">${escapeHtml(title)}</a><p style="margin:6px 0">${escapeHtml(description)}</p></div>`).join('')}<p><a href="${escapeHtml(site)}" style="display:inline-block;padding:12px 22px;background:#21654d;color:#fff;text-decoration:none;border-radius:6px">Vào DataLab</a></p><div style="padding:20px;background:#f0f5ed;border-radius:8px"><p style="margin:0 0 12px">${follow}</p><a href="${escapeHtml(contact)}" style="color:#21654d;text-decoration:underline">Theo dõi DUA Edu trên Facebook</a></div><p>Cần hỗ trợ? Bạn cứ nhắn DUA Edu qua fanpage nhé.</p><p>Hẹn gặp bạn trong lớp!<br>DUA Edu</p><p style="font-size:12px;color:#738076;border-top:1px solid #e4ebe2;padding-top:16px">${footer}</p></td></tr></table></body></html>`,
    disableFileAccess: true, disableUrlAccess: true,
  }
}
export function createSmtpTransport(env = process.env) {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) return null
  const port = Number(env.SMTP_PORT || 465)
  if (![465,587].includes(port)) throw new Error('INVALID_SMTP_PORT')
  return nodemailer.createTransport({
    host: env.SMTP_HOST, port, secure: port === 465, requireTLS: port === 587,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    connectionTimeout: 15000, greetingTimeout: 15000, socketTimeout: 30000,
    disableFileAccess: true, disableUrlAccess: true,
  })
}
export function createWelcomeMailer(env = process.env) {
  const transport=createSmtpTransport(env)
  if(!transport)return null
  return async (user, id) => {
    const result = await transport.sendMail(welcomeMessage(user, env.APP_ORIGIN, id))
    if (!result.accepted?.length || result.rejected?.length) throw new Error('WELCOME_RECIPIENT_REJECTED')
    return result.messageId
  }
}

// Durable per-user outbox. SMTP errors never affect the login response.
export function createWelcomeWorker({store,send,log=console,now=Date.now}) {
  let running = null
  async function drain() {
    if (!send) return
    for (let i=0;i<10;i++) {
      const time=now(), lease=randomUUID()
      const job=store.db.prepare(`UPDATE welcome_emails SET status='sending', lease=?, locked_until=?, attempts=attempts+1
        WHERE user_id=(SELECT w.user_id FROM welcome_emails w JOIN users u ON u.id=w.user_id
          WHERE u.disabled=0 AND w.attempts<10 AND ((w.status='pending' AND w.next_attempt_at<=?) OR (w.status='sending' AND w.locked_until<=?))
          ORDER BY w.created_at LIMIT 1) RETURNING user_id,attempts`).get(lease,time+300000,time,time)
      if (!job) return
      const user=store.db.prepare('SELECT email,name FROM users WHERE id=?').get(job.user_id)
      try {
        const id=await send({...user,courses:popularWelcomeCourses(store)},`welcome-${job.user_id}`)
        store.db.prepare("UPDATE welcome_emails SET status='sent',sent_at=?,message_id=?,lease=NULL,locked_until=NULL WHERE user_id=? AND lease=?").run(now(),id || null,job.user_id,lease)
      } catch {
        store.db.prepare("UPDATE welcome_emails SET status='pending',next_attempt_at=?,lease=NULL,locked_until=NULL WHERE user_id=? AND lease=?").run(now()+Math.min(86400000,60000*2**(job.attempts-1)),job.user_id,lease)
        log.error('Welcome email send failed; queued for retry')
      }
    }
  }
  return { run() { if(!running)running=drain().catch(()=>log.error('Welcome email worker failed')).finally(()=>{running=null});return running } }
}

// Explicit manual test; does not sign in, enroll or modify any user.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const recipient=process.argv[2]
    if(!recipient)throw new Error('TEST_RECIPIENT_REQUIRED')
    const send=createWelcomeMailer()
    if(!send)throw new Error('SMTP_NOT_CONFIGURED')
    const {createStore}=await import('./store.mjs')
    const store=createStore(process.env.AUTH_DATABASE_PATH || './data/auth.sqlite')
    let courses
    try { courses=popularWelcomeCourses(store) } finally { store.close() }
    const id=await send({email:recipient,name:'bạn',courses},`welcome-test-${randomUUID()}`)
    console.log(`SMTP accepted test email; messageId=${id}`)
  } catch (error) {
    console.error(`Welcome email test failed: ${['SMTP_NOT_CONFIGURED','TEST_RECIPIENT_REQUIRED','INVALID_WELCOME_RECIPIENT'].includes(error.message)?error.message:'SMTP_DELIVERY_FAILED'}`)
    process.exitCode=1
  }
}
