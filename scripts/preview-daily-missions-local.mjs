// Isolated daily mission demo. Synthetic users and RAM only; never sends mail.
import {createServer} from 'node:http'
import {randomUUID} from 'node:crypto'
import {readFileSync,statSync,createReadStream} from 'node:fs'
import {resolve,extname} from 'node:path'
import {createStore} from '../server/store.mjs'
import {createAuthServer} from '../server/auth.mjs'
const port=Number(process.env.LOCAL_DAILY_PORT||4184),origin=`http://localhost:${port}`,store=createStore(':memory:'),identities=new Map()
const catalog=JSON.parse(readFileSync(new URL('../server/ranking-catalog.json',import.meta.url),'utf8'))
const lessonEntries=prefix=>Object.entries(catalog).filter(([course])=>course.startsWith(prefix)).flatMap(([course,ids])=>ids.map(id=>[course,id]))
const theory=lessonEntries('theory/'),practice=lessonEntries('practice/')
function create(mode){
 const id=randomUUID(),identity=store.signIn({sub:`daily-demo-${id}`,email:`${id}@example.test`,name:'Khách tiệm Dứa',email_verified:true},86400000)
 store.setRole(identity.user.email,'plus')
 if(mode==='ready')for(const [course,lesson] of [...theory.slice(0,3),...practice.slice(0,1)])store.db.prepare('INSERT INTO learning_progress(user_id,course,lesson,completed,completed_at,updated_at) VALUES(?,?,?,1,?,?)').run(identity.user.id,course,lesson,Date.now(),Date.now())
 identities.set(id,identity);return id
}
const api=createAuthServer({origin,store,provider:{},configured:false,advancedRunner:null}),root=resolve('dist')
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'}
const server=createServer((request,response)=>{
 const url=new URL(request.url,origin)
 if(url.pathname.startsWith('/__daily/')){const id=create(url.pathname.endsWith('/ready')?'ready':'new');response.writeHead(303,{'Set-Cookie':`daily_demo=${id}; Path=/; HttpOnly; SameSite=Lax`,Location:'/'});response.end();return}
 const id=(request.headers.cookie||'').match(/(?:^|;\s*)daily_demo=([a-f0-9-]+)/)?.[1],identity=identities.get(id)
 if(url.pathname.startsWith('/api/')){request.headers.cookie=identity?`datalab_session=${identity.sessionToken}`:'';if(request.headers.origin)request.headers.origin=origin;api.emit('request',request,response);return}
 let file
 try{file=resolve(root,'.'+decodeURIComponent(url.pathname));if(!file.startsWith(root+'/')||!statSync(file).isFile())throw Error('not file')}catch{file=resolve(root,'index.html')}
 response.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');response.setHeader('Cache-Control','no-store')
 if(extname(file)==='.html'){
  const today=new Date(Date.now()+7*3600000).toISOString().slice(0,10),quiet=identity?`<script>try{localStorage.setItem(${JSON.stringify(`dua-attendance:${identity.user.id}:${today}`)},'1')}catch{}</script>`:''
  response.end(readFileSync(file,'utf8').replace('</head>',quiet+'</head>'));return
 }
 createReadStream(file).pipe(response)
})
server.listen(port,'127.0.0.1',()=>console.log(`Daily missions demo: ${origin}/__daily/ready or /__daily/new (RAM only)`))
const stop=()=>{server.closeAllConnections();server.close(()=>{api.emit('close');store.close();process.exit(0)})}
process.on('SIGTERM',stop);process.on('SIGINT',stop)
