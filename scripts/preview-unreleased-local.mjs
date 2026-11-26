// Disposable local demo only: in-memory database, synthetic identities, no mail workers.
// Node 24+: node scripts/preview-team-battle-local.mjs
import {creditGardenCoins} from '../server/garden.mjs'
import {createServer} from 'node:http'
import {randomUUID} from 'node:crypto'
import {readFileSync,statSync,createReadStream} from 'node:fs'
import {resolve,extname} from 'node:path'
import {createStore} from '../server/store.mjs'
import {createAuthServer} from '../server/auth.mjs'
const port=Number(process.env.LOCAL_UNRELEASED_PORT||4185),origin=`http://localhost:${port}`,day=86400000,now=Date.now()
const store=createStore(':memory:'),identities=new Map()
const login=(id,name)=>store.signIn({sub:`battle-preview-${id}`,email:`${id}@example.test`,name,email_verified:true},7*day)
const admin=login('admin','Admin xem thử'),player=login('player','Bạn xem thử')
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
// Synthetic earlier Threads claims demonstrate that expanding the quota preserves history.
for(let i=0;i<10;i++){
 const u=login(`threads-history-${i}`,`Người học mẫu ${i+1}`),at=Date.parse('2026-10-25T10:00:00+07:00')+i*60000
 const claim=store.communityMissions.submit(u.user.id,`https://www.threads.com/@demo/post/history_${i}`,at)
 if(i<8)store.communityMissions.review(admin.user.id,u.user.id,'approved',claim.requestedAt,'',at+30000)
}
function scenario(action){
 const identity=action==='results'?login('member-0','Minh Anh'):login(randomUUID(),'Khách xem thử Tiệm Dứa')
 store.setRole(identity.user.email,action==='admin'?'admin':['events','shop','answers'].includes(action)?'guest':'student')
 if(!['events','shop'].includes(action))for(const course of JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8')).filter(c=>action!=='answers'||c.id==='practice/sql')){store.enroll(identity.user.id,course.id);store.db.prepare("UPDATE course_enrollments SET status='approved' WHERE user_id=? AND course=?").run(identity.user.id,course.id)}
 if(action!=='welcome'&&action!=='admin')store.teamBattles.acknowledge(identity.user.id,signup.id,'selection')
 if(['missions','bundle','leaderboard','profile','garden','shop','answers','library'].includes(action)){
  for(const [course,lesson] of [...theory.slice(0,3),...practice.slice(0,1)])store.db.prepare('INSERT INTO learning_progress(user_id,course,lesson,completed,completed_at,updated_at) VALUES(?,?,?,1,?,?)').run(identity.user.id,course,lesson,Date.now(),Date.now())
  if(action==='bundle')store.dailyMissions.visit(identity.user.id)
 }
 if(['garden','shop','answers'].includes(action))creditGardenCoins(store.db,identity.user.id,{event:'arena:demo-wallet',amount:2000000,label:'Ví thử giá vườn · dữ liệu giả'})
 if(action==='live'){
  // Preview members are attached without modifying the real signup lock rule.
  store.db.prepare('INSERT INTO team_battle_members(battle_id,user_id,team,joined_at) VALUES(?,?,?,?)').run(live.id,identity.user.id,'a',live.startsAt-1000)
  for(const [course,lesson] of practice.slice(0,9))store.db.prepare('INSERT INTO learning_progress(user_id,course,lesson,completed,completed_at,updated_at) VALUES(?,?,?,1,?,?)').run(identity.user.id,course,lesson,now-day,now-day)
 }
 if(action==='results')store.db.prepare("DELETE FROM team_battle_notices WHERE user_id=? AND battle_id=? AND kind='result'").run(identity.user.id,finished.id)

 const id=randomUUID();identities.set(id,identity);return id
}
const api=createAuthServer({origin,store,provider:{},configured:false,advancedRunner:null})
const root=resolve('dist'),types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.ico':'image/x-icon'}
const publicServer=createServer((request,response)=>{
 const url=new URL(request.url,origin)
 const cookie=(request.headers.cookie||'').match(/(?:^|;\s*)unreleased_preview=([a-f0-9-]+)/)?.[1]
 const identity=identities.get(cookie)??player
 if(url.pathname.startsWith('/__preview/')){
  const action=url.pathname.split('/').at(-1)
  if(!['missions','bundle','welcome','live','results','admin','attendance','events','leaderboard','profile','garden','shop','answers','library'].includes(action)){response.writeHead(404);response.end();return}
  const id=scenario(action)
  response.setHeader('Set-Cookie',`unreleased_preview=${id}; Path=/; HttpOnly; SameSite=Lax`)
  const location=action==='library'?'/theory':action==='shop'?'/shop':action==='answers'?'/practice/sql?lesson='+encodeURIComponent(catalog['practice/sql'][0]):action==='garden'?'/garden':action==='profile'?'/profile#courses':action==='admin'?'/admin?tab=team-battles':action==='events'?'/missions?tab=events':action==='leaderboard'?'/leaderboard':action==='live'?'/leaderboard?board=teams':action==='welcome'||action==='results'||action==='attendance'?'/?demo='+action:'/missions'
  response.writeHead(303,{Location:location});response.end();return
 }
 if(url.pathname.startsWith('/api/')){
  request.headers.cookie=`datalab_session=${identity.sessionToken}`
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
  const attendanceKey=`dua-attendance:${identity.user.id}:${today}`
  const quietPreview=url.searchParams.get('demo')==='attendance'?'':`<script>try{localStorage.setItem(${JSON.stringify(attendanceKey)},'1')}catch{}</script>`
  response.end(readFileSync(file,'utf8').replace('</head>',quietPreview+'</head>'));return
 }
 createReadStream(file).pipe(response)
})
publicServer.listen(port,'127.0.0.1',()=>console.log(`Unreleased features local preview: ${origin}/team-battle\nAdmin: ${origin}/__preview/admin\nSynthetic data only; no production writes or emails.`))
function stop(){publicServer.closeAllConnections();publicServer.close(()=>{api.emit('close');store.close();process.exit(0)})}
process.on('SIGTERM',stop);process.on('SIGINT',stop)
