// Isolated course preview: no Google credentials, production database or mail worker.
// Run with Node 24. This server must only bind to loopback.
import {createStore} from '../server/store.mjs'
import {createAuthServer} from '../server/auth.mjs'

const store=createStore(':memory:')
const {user,sessionToken}=store.signIn({sub:'local-course-preview',email:'preview@example.test',email_verified:true,name:'Xem thử local'},24*60*60*1000)
store.db.prepare("UPDATE users SET role='plus' WHERE id=?").run(user.id)
for(const course of ['theory/data-driven','practice/sql','practice/python'])store.enroll(user.id,course)
const origin='http://localhost:4173'
const server=createAuthServer({origin,store,provider:{},configured:false,advancedRunner:null})
server.prependListener('request',request=>{
 // Use only the disposable preview identity, regardless of real browser cookies.
 request.headers.cookie=`datalab_session=${sessionToken}`
 if(request.headers.origin)request.headers.origin=origin
})
server.listen(3001,'127.0.0.1',()=>console.log('Isolated local course preview API ready on 127.0.0.1:3001'))
function stop(){server.close(()=>{store.close();process.exit(0)})}
process.on('SIGTERM',stop)
process.on('SIGINT',stop)
