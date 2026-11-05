import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {createStore} from './store.mjs'
import {applyClassOffer} from './class-pricing.mjs'
import {zoomEnrollmentMessage,createZoomEnrollmentMailer,createZoomEnrollmentWorker,zoomContactUrl} from './zoom-enrollment-mail.mjs'
const login=(s,id)=>s.signIn({sub:id,email:`${id}@zoom.test`,name:'Dừa',email_verified:true},60000)
const course='classes/binh-dan-hoc-data-2026-11'
test('Zoom registration queues one durable mail and one private contact notification; repeated submissions do not duplicate',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'zoom-mail-')),file=join(dir,'db.sqlite');let s=createStore(file)
 try{
  const person=login(s,'owner'),other=login(s,'other');assert.equal(s.enroll(person.user.id,course,'0912345678').status,'pending')
  s.enroll(person.user.id,course,'0912345678');s.enroll(person.user.id,course,'0912345678')
  assert.equal(s.db.prepare('SELECT count(*) n FROM zoom_enrollment_emails').get().n,1)
  const notice=s.listNotifications({userId:person.user.id}).items[0]
  assert.equal(notice.title,'Đã nhận đăng ký lớp Zoom');assert.ok(notice.body.includes('DUA Edu'));assert.ok(notice.body.includes('email đã đăng ký'));assert.equal(notice.link,zoomContactUrl)
  assert.equal(s.listNotifications({userId:other.user.id}).total,0);assert.equal(s.listNotifications().total,0)
  s.close();s=createStore(file);const sent=[]
  const worker=createZoomEnrollmentWorker({store:s,send:async(user,id)=>{sent.push({user,id});return 'accepted'}})
  await Promise.all([worker.run(),worker.run()]);await worker.run()
  assert.equal(sent.length,1);assert.equal(sent[0].user.email,person.user.email);assert.ok(sent[0].user.courseTitle.includes('DA09'));assert.equal(sent[0].user.pricing,'paid');assert.equal(sent[0].user.priceVnd,applyClassOffer(s.coursePolicies().find(c=>c.id===course)).priceVnd)
  assert.equal(s.db.prepare('SELECT status FROM zoom_enrollment_emails').get().status,'sent')
  s.enroll(person.user.id,course);await worker.run();assert.equal(sent.length,1)
  s.enroll(person.user.id,'classes/binh-dan-hoc-data-2026-12');await worker.run();assert.equal(sent.length,2)
 }finally{s.close();rmSync(dir,{recursive:true,force:true})}
})
test('SMTP failure retries with a stable ID; concurrent workers and active leases do not send twice',async()=>{
 const s=createStore(':memory:');let time=Date.now(),calls=0,release;const ids=[]
 try{
  const person=login(s,'retry');s.enroll(person.user.id,course)
  const worker=createZoomEnrollmentWorker({store:s,now:()=>time,log:{error(){}},send:async(_,id)=>{ids.push(id);if(++calls===1)throw Error('secret not logged');return 'accepted'}})
  await worker.run();await worker.run();assert.equal(calls,1)
  time+=60000;await worker.run();assert.equal(calls,2);assert.equal(ids[0],ids[1])
  s.enroll(person.user.id,'classes/binh-dan-hoc-data-2026-12')
  const a=createZoomEnrollmentWorker({store:s,now:()=>time,send:async()=>{calls++;await new Promise(resolve=>release=resolve);return 'ok'}})
  const b=createZoomEnrollmentWorker({store:s,now:()=>time,send:async()=>{calls++;return 'ok'}})
  const first=a.run();await b.run();assert.equal(calls,3);release();await first
  s.db.prepare("UPDATE zoom_enrollment_emails SET status='sending',locked_until=?,lease='crashed' WHERE course=?").run(time+100,course)
  await b.run();assert.equal(calls,3);time+=101;await b.run();assert.equal(calls,4)
 }finally{s.close()}
})
test('mail absence and disabled or removed enrollments do not send; queue is not backfilled',async()=>{
 const s=createStore(':memory:')
 try{
  const person=login(s,'skip');s.enroll(person.user.id,course)
  await createZoomEnrollmentWorker({store:s,send:null}).run();assert.equal(createZoomEnrollmentMailer({}),null)
  assert.equal(s.db.prepare('SELECT attempts FROM zoom_enrollment_emails').get().attempts,0)
  let calls=0;const w=createZoomEnrollmentWorker({store:s,send:async()=>{calls++;return 'ok'}})
  s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(person.user.id);await w.run();assert.equal(calls,0)
  s.db.prepare('UPDATE users SET disabled=0 WHERE id=?').run(person.user.id);s.db.prepare('DELETE FROM course_enrollments WHERE user_id=?').run(person.user.id);await w.run();assert.equal(calls,0)
  s.db.exec('DELETE FROM zoom_enrollment_emails');s.enroll(person.user.id,'theory/sql');assert.equal(s.db.prepare('SELECT count(*) n FROM zoom_enrollment_emails').get().n,0)
 }finally{s.close()}
})
test('queue and receipt notification roll back together if queue storage fails',()=>{
 const s=createStore(':memory:')
 try{
  const person=login(s,'rollback')
  s.db.exec("CREATE TRIGGER queue_fail BEFORE INSERT ON zoom_enrollment_emails BEGIN SELECT RAISE(ABORT,'queue fail');END")
  assert.throws(()=>s.enroll(person.user.id,course),/queue fail/)
  assert.equal(s.enrollments(person.user.id).length,0);assert.equal(s.listNotifications({userId:person.user.id}).total,0)
 }finally{s.close()}
})
test('Zoom email is branded, safely escaped and contains class, contact and registration email in text/HTML',()=>{
 const payload={email:'owner@example.test',name:'<img src=x>',courseTitle:'DA09 <script>bad</script>\r\nextra',coursePath:'/courses#binh-dan-hoc-data-2026-11',scheduleLabel:'Tháng 11/2026',timeLabel:'20:00 - 22:00',pricing:'paid',priceVnd:3500000}
 const message=zoomEnrollmentMessage(payload,'https://duaedu.net','job-1')
 assert.equal(message.from.address,'noreply@duaedu.net');assert.equal(message.replyTo,'datalab@duaedu.net');assert.equal(message.to.address,payload.email);assert.equal(message.messageId,'<zoom-enrollment-job-1@duaedu.net>')
 assert.ok(!message.subject.includes('\n'));assert.ok(!message.html.includes('<script>'));assert.ok(message.html.includes('&lt;img src=x&gt;'))
 for(const body of [message.text,message.html]){assert.ok(body.includes(zoomContactUrl));assert.ok(body.includes(payload.email));assert.ok(body.includes('3.500.000 VNĐ'));assert.ok(body.includes('Học phí'));assert.ok(!body.includes('Lịch dự kiến'));assert.ok(!body.includes('Thời gian học'));assert.ok(!body.includes(payload.timeLabel));assert.ok(body.includes('thanh toán học phí'));assert.ok(body.includes('hoàn tất ghi danh'));assert.ok(body.includes('ghi danh được duyệt'));assert.ok(body.includes('Bạn có thể sao chép tin nhắn'));assert.ok(body.includes('fanpage DUA Edu'));assert.ok(body.includes('tên lớp và email'))}
 assert.throws(()=>zoomEnrollmentMessage({...payload,email:'x@example.test\r\nBcc:evil@example.test'}))
})

test('Zoom sending stays disabled even when SMTP is configured until explicitly enabled',()=>{
 assert.equal(createZoomEnrollmentMailer({SMTP_HOST:'smtp.test',SMTP_USER:'user',SMTP_PASS:'unused',SMTP_PORT:'25',ZOOM_ENROLLMENT_MAIL_ENABLED:'false'}),null)
})


test('queued tuition respects admin prices, is saved with enrollment and survives later price changes',async()=>{
 const s=createStore(':memory:')
 try{
  const person=login(s,'tuition-snapshot')
  s.setCoursePricing(course,'paid',4200000)
  s.enroll(person.user.id,course)
  s.setCoursePricing(course,'paid',4600000)
  const sent=[]
  await createZoomEnrollmentWorker({store:s,send:async(user)=>{sent.push(user);return 'ok'}}).run()
  assert.equal(sent[0].priceVnd,4200000)
  assert.ok(zoomEnrollmentMessage(sent[0]).text.includes('4.200.000 VNĐ'));assert.ok(Number.isSafeInteger(sent[0].tuitionCapturedAt))
 }finally{s.close()}
})
test('legacy jobs without captured tuition stay pending and never substitute the current price',async()=>{
 const s=createStore(':memory:')
 try{
  const person=login(s,'legacy-tuition');s.enroll(person.user.id,course)
  s.db.prepare('UPDATE zoom_enrollment_emails SET payload=?').run(JSON.stringify({courseTitle:'DA09',coursePath:'/courses'}))
  s.setCoursePricing(course,'paid',4100000)
  const sent=[]
  await createZoomEnrollmentWorker({store:s,send:async(user)=>{sent.push(user);return 'ok'}}).run()
  assert.equal(sent.length,0)
  const job=s.db.prepare('SELECT status,attempts FROM zoom_enrollment_emails').get()
  assert.equal(job.status,'pending');assert.equal(job.attempts,0)
 }finally{s.close()}
})
test('template shows free tuition explicitly and rejects missing or invalid paid amounts',()=>{
 const payload={email:'owner@example.test',courseTitle:'DA09',coursePath:'/courses'}
 for(const priceVnd of [undefined,null,0,-1,NaN,Infinity,1.5,'3500000'])assert.throws(()=>zoomEnrollmentMessage({...payload,pricing:'paid',priceVnd}),/ZOOM_TUITION_REQUIRED/)
 assert.ok(zoomEnrollmentMessage({...payload,pricing:'free'}).text.includes('Học phí lúc đăng ký: Miễn phí'))
})


test('price captured at registration survives the offer deadline and a later SMTP retry',async()=>{
 const s=createStore(':memory:')
 try{
  const person=login(s,'deadline-tuition');s.enroll(person.user.id,course)
  const queued=s.db.prepare('SELECT payload,enrolled_at FROM zoom_enrollment_emails').get()
  const snapshot=JSON.parse(queued.payload)
  assert.equal(snapshot.tuitionCapturedAt,queued.enrolled_at)
  const seen=[];let calls=0
  const afterDeadline=Date.parse('2027-01-01T00:00:00+07:00')
  let time=afterDeadline
  const worker=createZoomEnrollmentWorker({store:s,now:()=>time,log:{error(){}},send:async(payload)=>{seen.push(payload.priceVnd);if(++calls===1)throw Error('temporary SMTP failure');return 'ok'}})
  await worker.run();s.setCoursePricing(course,'paid',4900000);time+=60000;await worker.run()
  assert.deepEqual(seen,[snapshot.priceVnd,snapshot.priceVnd])
 }finally{s.close()}
})
test('missing, invalid or mismatched tuition snapshots do not send and do not block later valid jobs',async()=>{
 const s=createStore(':memory:')
 try{
  const bad=login(s,'bad-tuition'),good=login(s,'good-tuition')
  s.enroll(bad.user.id,course);s.enroll(good.user.id,course)
  s.db.prepare("UPDATE zoom_enrollment_emails SET payload=json_set(payload,'$.tuitionCapturedAt',0) WHERE user_id=?").run(bad.user.id)
  const sent=[]
  await createZoomEnrollmentWorker({store:s,send:async(payload)=>{sent.push(payload.email);return 'ok'}}).run()
  assert.deepEqual(sent,[good.user.email])
  assert.equal(s.db.prepare('SELECT attempts FROM zoom_enrollment_emails WHERE user_id=?').get(bad.user.id).attempts,0)
 }finally{s.close()}
})
