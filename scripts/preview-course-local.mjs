import {seedRegistrationPreview} from './seed-registration-preview.mjs'
import {seedFeedbackPreview} from './seed-feedback-preview.mjs'
// Isolated course preview: no Google credentials, production database or mail worker.
// Run with Node 24. This server must only bind to loopback.
import {createStore} from '../server/store.mjs'
import {createAuthServer} from '../server/auth.mjs'

const store=createStore(':memory:')
const {user,sessionToken}=store.signIn({sub:'local-course-preview',email:'preview@example.test',email_verified:true,name:process.env.LOCAL_PREVIEW_ADMIN==='1'?'Admin xem thử local':'Xem thử local'},24*60*60*1000)
store.db.prepare("UPDATE users SET role=? WHERE id=?").run(process.env.LOCAL_PREVIEW_ADMIN==='1'?'admin':'plus',user.id)
for(const course of ['theory/data-driven','theory/growth-analytics','practice/sql','practice/python'])store.enroll(user.id,course)
// Allow the disposable preview identity to read the Growth draft directly.
store.db.prepare("UPDATE course_enrollments SET status='approved' WHERE user_id=? AND course='theory/growth-analytics'").run(user.id)
const origin='http://localhost:4173'
const server=createAuthServer({origin,store,provider:{},configured:false,advancedRunner:null})
if(process.env.LOCAL_PREVIEW_FEEDBACK==='1')seedFeedbackPreview(store)
if(process.env.LOCAL_PREVIEW_REGISTRATIONS==='1')seedRegistrationPreview(store)
server.prependListener('request',request=>{
 // Use only the disposable preview identity, regardless of real browser cookies.
 request.headers.cookie=`datalab_session=${sessionToken}`
 if(request.headers.origin)request.headers.origin=origin
})
const port=Number(process.env.LOCAL_PREVIEW_PORT||3001)
server.listen(port,'127.0.0.1',()=>console.log(`Isolated local course preview API ready on 127.0.0.1:${port}`))
function stop(){server.close(()=>{store.close();process.exit(0)})}
process.on('SIGTERM',stop)
process.on('SIGINT',stop)
