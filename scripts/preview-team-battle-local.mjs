// Disposable local demo only: in-memory database, synthetic identities, no mail workers.
// Node 24+: node scripts/preview-team-battle-local.mjs
import {createServer} from 'node:http'
import {readFileSync,statSync,createReadStream} from 'node:fs'
import {resolve,extname} from 'node:path'
import {createStore} from '../server/store.mjs'
import {createAuthServer} from '../server/auth.mjs'
const port=Number(process.env.LOCAL_BATTLE_PORT||4175),origin=`http://localhost:${port}`,day=86400000,now=Date.now()
const store=createStore(':memory:')
const login=(id,name)=>store.signIn({sub:`battle-preview-${id}`,email:`${id}@example.test`,name,email_verified:true},7*day)
const admin=login('admin','Admin xem thử'),player=login('player','Bạn xem thử'),latePlayer=login('late','Bạn vào đội khi đang đấu')
store.setRole(admin.user.email,'admin')
const create=(title,start,end)=>store.teamBattles.create(admin.user.id,{title,teamA:'Dưa',teamB:'Dừa',startsAt:start,endsAt:end,capacity:100,minXp:100},start-day)
const finished=create('Dưa & Dừa · Trận đã kết thúc',now-15*day,now-8*day)
const live=create('Dưa & Dừa · Đường đua tuần này',now-2*day,now+5*day)
const signup=create('Dưa & Dừa · Chọn đội cho tuần mới',now+6*day,now+13*day)
const catalog=JSON.parse(readFileSync(new URL('../server/ranking-catalog.json',import.meta.url),'utf8'))
const theory=Object.entries(catalog).filter(([c])=>c.startsWith('theory/')).flatMap(([c,ls])=>ls.map(l=>[c,l]))
const practice=Object.entries(catalog).filter(([c])=>c.startsWith('practice/')).flatMap(([c,ls])=>ls.map(l=>[c,l]))
const names=['Minh Anh','Hoàng Nam','Thảo Nguyên','Quang Huy','Hà Linh','Đức Phúc','Ngọc Mai','Anh Khoa','Bảo Trân','Gia Hân','Tuấn Kiệt','Khánh Vy']
for(const [i,name] of names.entries()){
 const u=login(`member-${i}`,name),team=i%2?'b':'a'
 for(const r of [finished,live,signup])store.teamBattles.join(u.user.id,r.id,team,r.startsAt-3600000+i)
 for(const r of [finished,live]){
  const batch=r===finished?theory:practice,count=(i%5+1)*7+(i%2?0:3)
  for(const [course,lesson] of batch.slice(i*45,i*45+count))store.db.prepare('INSERT OR IGNORE INTO learning_progress(user_id,course,lesson,completed,updated_at,completed_at) VALUES(?,?,?,1,?,?)').run(u.user.id,course,lesson,r.startsAt+3600000,r.startsAt+3600000)
 }
}
store.teamBattles.join(player.user.id,live.id,'a',live.startsAt-1000)
for(const [course,lesson] of practice.slice(0,9))store.db.prepare('INSERT INTO learning_progress(user_id,course,lesson,completed,updated_at,completed_at) VALUES(?,?,?,1,?,?)').run(player.user.id,course,lesson,now-day,now-day)
store.teamBattles.settle(now)
const api=createAuthServer({origin,store,provider:{},configured:false,advancedRunner:null})
const root=resolve('dist'),types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.ico':'image/x-icon'}
const publicServer=createServer((request,response)=>{
 const url=new URL(request.url,origin),isAdmin=/battle_preview=admin(?:;|$)/.test(request.headers.cookie||''),isLate=/battle_preview=late(?:;|$)/.test(request.headers.cookie||'')
 if(url.pathname.startsWith('/__preview/')){
  const action=url.pathname.split('/').at(-1)
  if(['admin','player','late'].includes(action))response.setHeader('Set-Cookie',`battle_preview=${action}; Path=/; HttpOnly; SameSite=Lax`)
  const location=action==='admin'?'/admin?tab=team-battles':`/team-battle?round=${['live','late'].includes(action)?live.id:action==='results'?finished.id:signup.id}`
  response.writeHead(303,{Location:location});response.end();return
 }
 if(url.pathname.startsWith('/api/')){
  request.headers.cookie=`datalab_session=${isAdmin?admin.sessionToken:isLate?latePlayer.sessionToken:player.sessionToken}`
  if(request.headers.origin)request.headers.origin=origin
  api.emit('request',request,response);return
 }
 if(url.pathname==='/team-battle'&&!url.search){response.writeHead(303,{Location:`/team-battle?round=${signup.id}`});response.end();return}
 let file
 try{file=resolve(root,'.'+decodeURIComponent(url.pathname));if(!file.startsWith(root+'/'))throw Error('PATH');if(!statSync(file).isFile())throw Error('FILE')}
 catch{file=resolve(root,'index.html')}
 response.setHeader('Cache-Control','no-store');response.setHeader('Content-Type',types[extname(file)]||'application/octet-stream')
 if(extname(file)==='.html'){
  const today=new Date(Date.now()+7*3600000).toISOString().slice(0,10)
  const attendanceKey=`dua-attendance:${isAdmin?admin.user.id:isLate?latePlayer.user.id:player.user.id}:${today}`
  const quietPreview=`<script>try{localStorage.setItem(${JSON.stringify(attendanceKey)},'1')}catch{}</script>`
  const bar=`<nav aria-label="Điều khiển bản xem thử" style="position:fixed;bottom:10px;left:50%;transform:translateX(-50%);z-index:99999;background:#253c30f0;color:#fff;padding:9px 14px;border-radius:30px;display:flex;gap:12px;font:11px Arial;white-space:nowrap;box-shadow:0 3px 16px #0002"><span style="color:#d4dba9">LOCAL DEMO</span><a style="color:white" href="/__preview/player">Chọn đội</a><a style="color:white" href="/__preview/live">Đang đấu</a><a style="color:white" href="/__preview/results">Kết quả</a><a style="color:white" href="/__preview/admin">Admin</a></nav>`
  response.end(readFileSync(file,'utf8').replace('</head>',quietPreview+'</head>').replace('</body>',bar+'</body>'));return
 }
 createReadStream(file).pipe(response)
})
publicServer.listen(port,'127.0.0.1',()=>console.log(`Team battle local preview: ${origin}/team-battle\nAdmin: ${origin}/__preview/admin\nSynthetic data only; no production writes or emails.`))
function stop(){publicServer.closeAllConnections();publicServer.close(()=>{api.emit('close');store.close();process.exit(0)})}
process.on('SIGTERM',stop);process.on('SIGINT',stop)
