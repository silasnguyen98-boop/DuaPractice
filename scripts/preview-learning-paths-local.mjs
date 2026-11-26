// Disposable local preview: Node 24+, built dist, SQLite in RAM, synthetic learner.
// Run: node scripts/preview-learning-paths-local.mjs
import {createServer} from 'node:http'
import {createReadStream,readFileSync,statSync} from 'node:fs'
import {resolve,extname} from 'node:path'
import {createStore} from '../server/store.mjs'
import {createAuthServer} from '../server/auth.mjs'
const port=Number(process.env.LEARNING_PATH_PREVIEW_PORT||4186),origin=`http://localhost:${port}`,root=resolve('dist')
const store=createStore(':memory:')
const identity=store.signIn({sub:'learning-path-local',email:'learning-path@example.test',name:'Bạn xem thử local',email_verified:true},7*86400000)
store.setRole(identity.user.email,'student')
const freeIdentity=store.signIn({sub:'learning-path-local-free',email:'learning-free@example.test',name:'Bạn mới xem thử',email_verified:true},7*86400000)
const adminIdentity=store.signIn({sub:'learning-path-local-admin',email:'learning-admin@example.test',name:'Admin xem thử local',email_verified:true},7*86400000)
store.setRole(adminIdentity.user.email,'admin')
const courses=['theory/sql','theory/sql-advanced','theory/python','theory/python-intermediate','theory/python-data-analyst','theory/python-data-analyst-intermediate','theory/python-data-analyst-advanced']
for(const course of courses){store.enroll(identity.user.id,course);store.db.prepare("UPDATE course_enrollments SET status='approved' WHERE user_id=? AND course=?").run(identity.user.id,course)}
const lessons=JSON.parse(readFileSync(new URL('../server/ranking-catalog.json',import.meta.url),'utf8'))
for(const [course,count] of [['theory/sql',3],['theory/python',2]])for(const lesson of lessons[course].slice(0,count))store.db.prepare('INSERT INTO learning_progress(user_id,course,lesson,completed,updated_at,completed_at) VALUES(?,?,?,1,?,?)').run(identity.user.id,course,lesson,Date.now(),Date.now())
const api=createAuthServer({origin,store,provider:{},configured:false,advancedRunner:null})
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.ico':'image/x-icon'}
const server=createServer((request,response)=>{
 const url=new URL(request.url,origin)
 if(url.pathname.startsWith('/api/')){
  let previewRole=(request.headers.cookie||'').match(/(?:^|;\s*)learning_preview_role=(free|admin|student)(?:;|$)/)?.[1]||'student'
  try{const selected=new URL(request.headers.referer||origin).searchParams.get('preview');if(['free','admin','student'].includes(selected))previewRole=selected}catch{/* Optional preview selector. */}
  const activeIdentity=previewRole==='admin'?adminIdentity:previewRole==='free'?freeIdentity:identity
  if(url.pathname==='/api/community-missions'&&request.method==='GET'){
   const value=store.communityMissions.view(activeIdentity.user.id)
   // Optional snapshot of public recipients; never forward personal claims or rewards.
   try{
    const proof=JSON.parse(readFileSync(process.env.PREVIEW_RECIPIENTS_FILE||'','utf8'))
    if(Number.isSafeInteger(proof.previousRecipientCount)&&Array.isArray(proof.previousRecipients)){
     value.previousRecipientCount=proof.previousRecipientCount
     value.previousRecipients=proof.previousRecipients.map(({name,image,receivedAt})=>({name,image,receivedAt}))
    }
   }catch{/* An offline preview can still show its synthetic account data. */}
   response.setHeader('Content-Type','application/json');response.setHeader('Cache-Control','no-store');response.end(JSON.stringify(value));return
  }
  request.headers.cookie=`datalab_session=${activeIdentity.sessionToken}`
  if(request.headers.origin)request.headers.origin=origin
  api.emit('request',request,response);return
 }
 let file
 try{file=resolve(root,'.'+decodeURIComponent(url.pathname));if(!file.startsWith(root+'/')||!statSync(file).isFile())throw Error('SPA')}
 catch{file=resolve(root,'index.html')}
 response.setHeader('Cache-Control','no-store');response.setHeader('Content-Type',types[extname(file)]||'application/octet-stream')
 if(extname(file)==='.html'){
  const role=url.searchParams.get('preview');if(['free','admin','student'].includes(role))response.setHeader('Set-Cookie',`learning_preview_role=${role}; Path=/; HttpOnly; SameSite=Lax`)
  const today=new Date(Date.now()+7*3600000).toISOString().slice(0,10),key=`dua-attendance:${url.searchParams.get('preview')==='admin'?adminIdentity.user.id:url.searchParams.get('preview')==='free'?freeIdentity.user.id:identity.user.id}:${today}`
  response.end(readFileSync(file,'utf8').replace('</head>',`<script>try{localStorage.setItem(${JSON.stringify(key)},'1')}catch{}</script></head>`));return
 }
 createReadStream(file).on('error',()=>{if(!response.headersSent)response.statusCode=404;response.end()}).pipe(response)
})
server.listen(port,'127.0.0.1',()=>console.log(`Local built preview: ${origin}/roadmap\nSQL: ${origin}/roadmap?track=sql\nPython: ${origin}/roadmap?track=python\nSynthetic account and RAM data only. SQL execution sandbox is unavailable in this preview.`))
function stop(){server.close(()=>{store.close();process.exit(0)})}
process.on('SIGINT',stop);process.on('SIGTERM',stop)
