// Isolated preview of paid answer access. No real accounts, production data or mail workers.
import {createServer} from 'node:http'
import {readFileSync,statSync,createReadStream} from 'node:fs'
import {resolve,extname} from 'node:path'
import {createStore} from '../server/store.mjs'
import {createAuthServer} from '../server/auth.mjs'
import {initialGardenState,gardenCatalog} from '../server/garden.mjs'
const port=Number(process.env.LOCAL_ANSWERS_PORT||4177),origin=`http://localhost:${port}`,store=createStore(':memory:')
const identities={}
for(const mode of ['free','plus','pro','broke']){
 const identity=store.signIn({sub:`answer-demo-${mode}`,email:`${mode}@example.test`,name:mode==='free'?'Tài khoản Free xem thử':mode==='plus'?'Tài khoản Plus xem thử':mode==='pro'?'Tài khoản Pro xem thử':'Free chưa đủ DUA',email_verified:true},86400000)
 identities[mode]=identity
 if(mode==='plus')store.setRole(identity.user.email,'plus')
 if(mode==='pro')store.setRole(identity.user.email,'student')
 const demoGarden={...initialGardenState(),coins:mode==='broke'?0:100000}
 if(process.env.LOCAL_PREVIEW_GARDEN==='1'){
  const now=Date.now(),species=['chicken','pig','goldfish'].map(id=>gardenCatalog.animals.find(a=>a.id===id))
  demoGarden.welcomeGift='cow'
  demoGarden.pets=species.map((animal,i)=>({id:`demo-pet-${i}`,species:animal.id,bornAt:now-animal.durationSeconds*1000-10000}))
  demoGarden.animals=Object.fromEntries(species.map(animal=>[animal.id,1]))
 }
 store.db.prepare('INSERT INTO gardens(user_id,state) VALUES(?,?)').run(identity.user.id,JSON.stringify(demoGarden))
 for(const course of ['practice/sql','practice/python','theory/excel','theory/google-sheets','theory/statistics','theory/da101','theory/applied-math','theory/machine-learning','theory/cv-portfolio-da','theory/da-interview-intern']){
  store.enroll(identity.user.id,course)
  store.db.prepare("UPDATE course_enrollments SET status='approved' WHERE user_id=? AND course=?").run(identity.user.id,course)
 }
}
const api=createAuthServer({origin,store,provider:{},configured:false,advancedRunner:null}),root=resolve('dist')
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.wasm':'application/wasm','.ico':'image/x-icon'}
const server=createServer((request,response)=>{
 const url=new URL(request.url,origin),mode=(request.headers.cookie||'').match(/(?:^|;\s*)answer_preview=(free|plus|pro|broke)(?:;|$)/)?.[1]||'free',identity=identities[mode]
 if(url.pathname.startsWith('/__answers/')){
  const nextMode=url.pathname.split('/').at(-1)
  if(identities[nextMode])response.setHeader('Set-Cookie',`answer_preview=${nextMode}; Path=/; HttpOnly; SameSite=Lax`)
  const next=url.searchParams.get('next'),location=next?.startsWith('/')&&!next.startsWith('//')?next:'/practice/sql'
  response.writeHead(303,{Location:location});response.end();return
 }
 if(url.pathname.startsWith('/api/')){
  // Keep this demo account below the price even after automatic study rewards.
  if(mode==='broke')store.db.prepare("UPDATE gardens SET state=json_set(state,'$.coins',0) WHERE user_id=?").run(identity.user.id)
  request.headers.cookie=`datalab_session=${identity.sessionToken}`
  if(request.headers.origin)request.headers.origin=origin
  api.emit('request',request,response);return
 }
 let file
 try{file=resolve(root,'.'+decodeURIComponent(url.pathname));if(!file.startsWith(root+'/')||!statSync(file).isFile())throw Error('PATH')}
 catch{file=resolve(root,'index.html')}
 response.setHeader('Cache-Control','no-store');response.setHeader('Content-Type',types[extname(file)]||'application/octet-stream')
 if(extname(file)==='.html'){
  const today=new Date(Date.now()+7*3600000).toISOString().slice(0,10),key=`dua-attendance:${identity.user.id}:${today}`
  const quiet=`<script>try{localStorage.setItem(${JSON.stringify(key)},'1')}catch{}</script>`
  const bar=`<nav aria-label="Chuyển tài khoản xem thử" style="position:fixed;bottom:8px;left:50%;transform:translateX(-50%);z-index:99999;background:#253c30ed;color:#d4dba9;padding:10px 16px;border-radius:18px;display:flex;justify-content:center;flex-wrap:wrap;gap:9px;max-width:95vw;width:max-content;font:11px Arial;box-shadow:0 3px 16px #0002"><span>LOCAL DEMO</span>${['free','plus','pro','broke'].map(m=>`<a style="color:#fff" href="/__answers/${m}?next=${encodeURIComponent(url.pathname+url.search)}">${m==='broke'?'Hết DUA':m.toUpperCase()}</a>`).join('')}<a style="color:#fff" href="/garden">Vườn</a><a style="color:#fff" href="/practice/sql">SQL</a><a style="color:#fff" href="/theory/excel">Excel</a><a style="color:#fff" href="/theory/statistics">Thống kê</a></nav>`
  response.end(readFileSync(file,'utf8').replace('</head>',quiet+'</head>').replace('</body>',bar+'</body>'));return
 }
 createReadStream(file).pipe(response)
})
server.listen(port,'127.0.0.1',()=>console.log(`Answer access preview: ${origin}/practice/sql\nSwitch Free / Plus / Pro / insufficient DUA using LOCAL DEMO. Synthetic data only.`))
function stop(){server.closeAllConnections();server.close(()=>{api.emit('close');store.close();process.exit(0)})}
process.on('SIGTERM',stop);process.on('SIGINT',stop)
