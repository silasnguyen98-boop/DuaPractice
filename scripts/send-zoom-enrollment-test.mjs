// Manual single-recipient preview. Does not enroll users or run the outbox worker.
import {readFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import {zoomEnrollmentMessage} from '../server/zoom-enrollment-mail.mjs'
import {createSmtpTransport} from '../server/welcome-mail.mjs'
let transport
try {
 const [recipient,courseId]=process.argv.slice(2)
 if(!recipient||!courseId)throw new Error('RECIPIENT_AND_COURSE_REQUIRED')
 const catalogCourse=JSON.parse(readFileSync(new URL('../server/class-catalog.json',import.meta.url),'utf8')).find(item=>item.id===courseId)
 if(!catalogCourse)throw new Error('CLASS_NOT_FOUND')
 const response=await fetch(new URL('/api/learning/courses',process.env.APP_ORIGIN||'https://duaedu.net'),{signal:AbortSignal.timeout(15000),headers:{'Cache-Control':'no-cache'}})
 if(!response.ok)throw new Error('CLASS_PRICE_UNAVAILABLE')
 const course=(await response.json()).courses?.find(item=>item.id===courseId)
 if(!course)throw new Error('CLASS_PRICE_UNAVAILABLE')
 const message=zoomEnrollmentMessage({email:recipient,name:'bạn',courseTitle:course.title,coursePath:course.path,pricing:course.pricing,priceVnd:course.priceVnd},process.env.APP_ORIGIN,`test-${randomUUID()}`)
 message.subject=`[TEST] ${message.subject}`
 message.headers={'X-DUA-Test':'zoom-registration-preview'}
 transport=createSmtpTransport()
 if(!transport)throw new Error('SMTP_NOT_CONFIGURED')
 const result=await transport.sendMail(message)
 if(result.accepted?.length!==1||result.rejected?.length)throw new Error('TEST_RECIPIENT_NOT_ACCEPTED')
 console.log(JSON.stringify({smtpAccepted:true,acceptedRecipients:result.accepted.length,tuitionVnd:course.priceVnd,messageId:result.messageId}))
} catch(error) {
 const known=['RECIPIENT_AND_COURSE_REQUIRED','CLASS_NOT_FOUND','SMTP_NOT_CONFIGURED','INVALID_ZOOM_RECIPIENT','ZOOM_TUITION_REQUIRED','CLASS_PRICE_UNAVAILABLE','TEST_RECIPIENT_NOT_ACCEPTED']
 console.error(known.includes(error.message)?error.message:JSON.stringify({error:'SMTP_TEST_FAILED',code:['EAUTH','ECONNECTION','ETIMEDOUT','ESOCKET','EENVELOPE'].includes(error.code)?error.code:'OTHER',responseCode:Number.isInteger(error.responseCode)?error.responseCode:undefined,command:['MAIL FROM','RCPT TO','DATA','AUTH PLAIN','AUTH LOGIN'].includes(error.command)?error.command:undefined,detail:typeof error.response==='string'?error.response.replace(/[^\s<>@]+@[^\s<>]+/g,'[email]').slice(0,500):undefined}))
 process.exitCode=1
} finally {transport?.close()}
