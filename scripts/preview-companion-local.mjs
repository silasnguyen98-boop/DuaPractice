import {CAFE_TABLES,CAFE_SEATS} from '../shared/pet-cafe.mjs'
// Local preview with synthetic data; no production database or email workers.
import {randomUUID,randomInt} from 'node:crypto'
import {createServer} from 'node:http'
import {readFileSync,statSync,createReadStream} from 'node:fs'
import {resolve,extname} from 'node:path'
import {createStore} from '../server/store.mjs'
import {createAuthServer} from '../server/auth.mjs'
import {creditGardenCoins} from '../server/garden.mjs'
import {rankingPeriod} from '../server/ranking-period.mjs'
import {RANKING_INTERVAL_MS} from '../shared/ranking-schedule.mjs'
const port=Number(process.env.COMPANION_PREVIEW_PORT||4190),origin=`http://localhost:${port}`
const store=createStore(':memory:')
const identity=store.signIn({sub:'companion-local',email:'companion@example.test',name:'Bạn Dứa',email_verified:true},7*86400000)
store.setRole(identity.user.email,'student')
for(const course of JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8'))){store.enroll(identity.user.id,course.id);store.db.prepare("UPDATE course_enrollments SET status='approved' WHERE user_id=? AND course=?").run(identity.user.id,course.id)}
creditGardenCoins(store.db,identity.user.id,{event:'arena:companion-preview',amount:12000000,label:'Ví xem thử thú đồng hành'})
// Browser profiles are synthetic and only appear online while that browser is connected.
const demoIdentities=new Map([['dua',identity]])
for(const [id,name] of [['may','Mây Nhỏ'],['nang','Nắng Vàng'],['no-pet','Bạn Chưa Có Pet']]){
 const profile=store.signIn({sub:`pet-room-preview-${id}`,email:`${id}@example.test`,name,email_verified:true},7*86400000)
 store.setRole(profile.user.email,'student')
 creditGardenCoins(store.db,profile.user.id,{event:'arena:pet-room-preview',amount:12000000,label:'Ví thử khu nuôi thú'})
 demoIdentities.set(id,profile)
}
for(const [id,profile] of demoIdentities)if(id!=='no-pet'&&!store.shop.snapshot(profile.user).companion)store.shop.buy(profile.user,{productId:'mystery-egg',expectedPrice:store.shop.snapshot(profile.user).products.find(p=>p.id==='mystery-egg').price,requestId:`pet-room-preview-${id}-first-box`})
if(process.env.COMPANION_CAFE_LINEUP_DEMO==='1'){
 const starter=store.shop.claimStarter(identity.user).collection.find(card=>card.species==='sprout')
 store.shop.careCompanion(identity.user,{action:'select',cardId:starter.id})
 const guest=demoIdentities.get('nang').user
 const product=store.shop.snapshot(guest).products.find(item=>item.id==='data-squad-box')
 const {pull}=store.shop.buy(guest,{productId:product.id,expectedPrice:product.price,requestId:'cafe-lineup-data-demo'})
 store.shop.careCompanion(guest,{action:'select',cardId:pull.id})
}
// Per-account fake bank time lets QA exercise hourly interest without changing host time.
const bankClockOffsets=new Map(),bankSnapshot=store.shop.petBankSnapshot,bankAct=store.shop.petBankAct
store.shop.petBankSnapshot=(user,now=Date.now())=>bankSnapshot(user,now+(bankClockOffsets.get(user.id)||0))
store.shop.petBankAct=(user,body,now=Date.now())=>bankAct(user,body,now+(bankClockOffsets.get(user.id)||0))
// Preview-only fixtures: visible movement badges without waiting six real hours.
const featureDemo=process.env.COMPANION_FEATURE_DEMO==='1'
if(featureDemo){
const demoNow=Date.now(),rankingCatalog=JSON.parse(readFileSync(new URL('../server/ranking-catalog.json',import.meta.url),'utf8'))
const demoLessons=rankingCatalog['practice/sql'].slice(0,4)
for(const [key,balance,count] of [['dua',7000000,1],['may',9000000,3],['nang',8000000,2],['no-pet',0,0]]){
 const profile=demoIdentities.get(key),garden=store.garden(profile.user.id)
 garden.coins=balance;garden.seeds.daisy=32;garden.water=20;garden.fertilizer=10
 store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(garden),profile.user.id)
 for(const lesson of demoLessons.slice(0,count))store.db.prepare('INSERT OR IGNORE INTO learning_progress(user_id,course,lesson,completed,updated_at,completed_at) VALUES(?,?,?,1,?,?)').run(profile.user.id,'practice/sql',lesson,demoNow-8*3600000,demoNow-8*3600000)
}
store.dailyRankings.refresh(demoNow-RANKING_INTERVAL_MS)
creditGardenCoins(store.db,identity.user.id,{event:'arena:new-demo-assets',amount:3000000,label:'DUA thử để xem biến động hạng'},demoNow)
for(const lesson of demoLessons.slice(1))store.db.prepare('INSERT OR IGNORE INTO learning_progress(user_id,course,lesson,completed,updated_at,completed_at) VALUES(?,?,?,1,?,?)').run(identity.user.id,'practice/sql',lesson,demoNow-1000,demoNow-1000)
store.dailyRankings.refresh(demoNow)
}
// Synthetic owners and two comparison slots for the wealth showcase.
const wealthNow=Date.now(),previousWealth=wealthNow-RANKING_INTERVAL_MS
const wealthGains=[],studyProfiles=[]
for(const [index,name] of ['An','Bình','Chi','Dũng','Hà','Linh','Minh','Nam','Phương','Vy'].entries()){
 const id=`wealth-preview-${index}`
 const profile=store.signIn({sub:id,email:`${id}@example.test`,name:`${name} · Demo`,email_verified:true},7*86400000)
 studyProfiles.push(profile.user)
 const gain=index===0?12000000:index===3?8000000:index===9?9500000:0
 creditGardenCoins(store.db,profile.user.id,{event:'arena:wealth-preview',amount:90000000-index*6500000-gain,label:'Tài sản demo'},previousWealth)
 if(gain)wealthGains.push({userId:profile.user.id,gain})
 const species=['data-excel','dream-moon','dream-memory'][index]
 if(species){
  const cardId=randomUUID()
  store.db.prepare('INSERT INTO blind_box_pulls(id,user_id,request_id,species,price,created_at,product_id) VALUES(?,?,?,?,?,?,?)')
   .run(cardId,profile.user.id,id,species,5000000,Date.now(),species.startsWith('dream-')?'dreamers-box':'data-squad-box')
  if(species.startsWith('dream-'))store.shop.careCompanion(profile.user,{action:'select',cardId})
 }
}
const wealthViewer=store.signIn({sub:'wealth-viewer',email:'wealth-viewer@example.test',name:'Bạn',email_verified:true},7*86400000)
creditGardenCoins(store.db,wealthViewer.user.id,{event:'arena:wealth-viewer',amount:26000000,label:'Tài sản demo'})
store.shop.claimStarter(wealthViewer.user,{feature:'outfit'})
demoIdentities.set('wealth',wealthViewer)
store.dailyRankings.board('wealth:assets',wealthViewer.user.id,previousWealth)
for(const {userId,gain} of wealthGains){
 creditGardenCoins(store.db,userId,{event:'arena:wealth-preview-movement',amount:gain,label:'Biến động tài sản demo'},wealthNow)
}
store.dailyRankings.board('wealth:assets',wealthViewer.user.id,wealthNow)
const studyNow=Date.now(),studyWeek=rankingPeriod('week',studyNow).start
const studyCatalog=JSON.parse(readFileSync(new URL('../server/ranking-catalog.json',import.meta.url),'utf8'))
const practiceRows=Object.entries(studyCatalog).filter(([course])=>course.startsWith('practice/')).flatMap(([course,lessons])=>lessons.map(lesson=>[course,lesson]))
const insertStudy=store.db.prepare('INSERT OR IGNORE INTO learning_progress(user_id,course,lesson,completed,completed_at,updated_at) VALUES(?,?,?,1,?,?)')
const studyAdmin=store.signIn({sub:'study-preview-admin',email:'study-preview-admin@example.test',name:'Admin demo',email_verified:true},7*86400000).user
store.setRole(studyAdmin.email,'admin')
const demoTeam=store.db.prepare('INSERT INTO team_battle_members(battle_id,user_id,team,joined_at) VALUES(?,?,?,?)')
for(const weeksAgo of [2,1]){
 const startsAt=studyWeek-weeksAgo*7*86400000
 const past=store.teamBattles.create(studyAdmin.id,{title:`Cuộc đua XP · Trận ${3-weeksAgo}`,teamA:'Dưa',teamB:'Dừa',startsAt,endsAt:startsAt+6*86400000,capacity:100,minXp:10},startsAt-86400000)
 const participants=[wealthViewer.user,...studyProfiles.slice(0,3)]
 for(const [index,member] of participants.entries()){
  demoTeam.run(past.id,member.id,index<3?'a':'b',startsAt-1800000)
  for(const [course,lesson] of practiceRows.slice(50+weeksAgo*5,51+weeksAgo*5+(index<3?index+1:0))){
   insertStudy.run(member.id,course,lesson,startsAt+3600000,startsAt+3600000)
  }
 }
}
store.teamBattles.settle(studyNow)
const studyRace=store.teamBattles.create(studyAdmin.id,{title:'Cuộc đua XP · Demo',teamA:'Dưa',teamB:'Dừa',startsAt:studyWeek,endsAt:studyWeek+7*86400000,capacity:100,minXp:10},studyWeek-86400000)
for(const [index,member] of [...studyProfiles,wealthViewer.user].entries()){
 demoTeam.run(studyRace.id,member.id,index%2?'b':'a',studyWeek-1800000)
 for(const [offset,[course,lesson]] of practiceRows.slice(0,16-index).entries()){
  const at=Math.max(studyWeek,studyNow-offset*7200000)-1000
  insertStudy.run(member.id,course,lesson,Math.max(studyWeek,at),Math.max(studyWeek,at))
 }
}
for(const [index,[course,lesson]] of practiceRows.slice(25,32).entries()){
 const at=studyWeek-(index+1)*86400000+3600000
 insertStudy.run(studyProfiles[2].id,course,lesson,at,at)
 insertStudy.run(wealthViewer.user.id,course,lesson,at,at)
 store.db.prepare('INSERT OR IGNORE INTO daily_attendance(user_id,day) VALUES(?,?)').run(studyProfiles[1].id,new Date(at+7*3600000).toISOString().slice(0,10))
}
const insertAttendance=store.db.prepare('INSERT OR IGNORE INTO daily_attendance(user_id,day) VALUES(?,?)')
for(const [index,member] of [...studyProfiles.slice(0,5),wealthViewer.user].entries()){
 for(let offset=0;offset<8-index;offset++){
  const date=new Date(studyNow+7*3600000-offset*86400000).toISOString().slice(0,10)
  insertAttendance.run(member.id,date)
 }
}
const api=createAuthServer({origin,store,provider:{},configured:false,advancedRunner:null}),root=resolve(process.env.COMPANION_PREVIEW_DIST||'dist')
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.ico':'image/x-icon'}
const server=createServer((request,response)=>{
 const url=new URL(request.url,origin)
 let profileKey=(request.headers.cookie||'').match(/(?:^|;\s*)pet_room_preview=([a-z0-9-]{1,80})(?:;|$)/)?.[1]
 const starterPreview=['/__preview/starter','/__preview/starter-shop'].includes(url.pathname)
 const chestPreview=url.pathname==='/__preview/streak-chest'
 if(starterPreview||chestPreview)profileKey=null
 if(url.pathname==='/__preview/new')profileKey='dua'
 if(['/__preview/wealth','/__preview/study'].includes(url.pathname))profileKey='wealth'
 if(['/__preview/pet-room','/__preview/shop'].includes(url.pathname)&&demoIdentities.has(url.searchParams.get('as')))profileKey=url.searchParams.get('as')
 if(!profileKey||!demoIdentities.has(profileKey)){
  if(demoIdentities.size>=200){response.writeHead(503);response.end('Preview đầy, hãy khởi động lại server thử.');return}
  profileKey=randomUUID()
  const profile=store.signIn({sub:`pet-preview-${profileKey}`,email:`${profileKey}@example.test`,name:`Bạn Dứa ${String(demoIdentities.size+1).padStart(2,'0')}`,email_verified:true},7*86400000)
  store.setRole(profile.user.email,'student')
  for(const course of JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8'))){store.enroll(profile.user.id,course.id);store.db.prepare("UPDATE course_enrollments SET status='approved' WHERE user_id=? AND course=?").run(profile.user.id,course.id)}
  creditGardenCoins(store.db,profile.user.id,{event:'arena:pet-visitor-preview',amount:12000000,label:'Ví thử riêng của bạn'})
  if(!starterPreview)store.shop.buy(profile.user,{productId:'mystery-egg',expectedPrice:store.shop.snapshot(profile.user).products.find(p=>p.id==='mystery-egg').price,requestId:`visitor-${profileKey}`})
  demoIdentities.set(profileKey,profile)
  response.setHeader('Set-Cookie',`pet_room_preview=${profileKey}; Path=/; HttpOnly; SameSite=Lax`)
 }
 const identity=demoIdentities.get(profileKey)
 if(['/__preview/wealth','/__preview/study'].includes(url.pathname)){
  response.writeHead(303,{'Set-Cookie':'pet_room_preview=wealth; Path=/; HttpOnly; SameSite=Lax',Location:url.pathname.endsWith('wealth')?'/leaderboard#wealth':'/leaderboard'});response.end();return
 }
 if(chestPreview){
  store.db.prepare("INSERT INTO team_battle_notices(battle_id,user_id,kind,seen_at) VALUES(?,?,'selection',?)").run(studyRace.id,identity.user.id,Date.now())
  for(let offset=0;offset<14;offset++){
   const date=new Date(Date.now()+7*3600000-offset*86400000).toISOString().slice(0,10)
   insertAttendance.run(identity.user.id,date)
  }
  response.writeHead(303,{Location:'/leaderboard#goals'});response.end();return
 }
 if(starterPreview){response.writeHead(302,{Location:url.pathname.endsWith('-shop')?'/shop':'/pet-room'});response.end();return}
 if(url.pathname==='/__preview/new'){
  response.setHeader('Set-Cookie','pet_room_preview=dua; Path=/; HttpOnly; SameSite=Lax')
  response.setHeader('Content-Type','text/html; charset=utf-8')
  response.end(`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dứa · Thử tính năng mới</title><style>*{box-sizing:border-box}body{margin:0;background:#f7f8ef;color:#355641;font:16px system-ui,sans-serif}main{max-width:820px;margin:auto;padding:60px 24px}small{color:#829474;letter-spacing:2px}h1{font-size:clamp(30px,6vw,46px);letter-spacing:-1px;margin:12px 0}p{line-height:1.8;color:#7b8971}section{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:30px 0}a{display:block;text-decoration:none;color:inherit;background:#fffdf5;border:1px solid #dfe6d3;border-radius:22px;padding:26px;transition:transform .15s}a:hover{transform:translateY(-3px)}a:first-child{background:#e9f1dc}b{font-size:20px}a span{display:block;margin:14px 0;color:#5b7e50;font-size:26px}a p{font-size:14px;margin-bottom:0}aside{padding:18px 22px;border-radius:16px;background:#eff2e6;font-size:14px;line-height:1.9;color:#74866a}@media(max-width:540px){main{padding-top:34px}section{grid-template-columns:1fr}}</style><main><small>DỨA · BẢN DEMO RIÊNG</small><h1>Ghé chơi những điều mới 🌱</h1><p>Dùng tài khoản và DUA thử có sẵn. Bạn không cần đăng nhập Google.</p><section><a href="/__preview/pet-room?as=dua"><span>☕</span><b>Kết bạn & nhắn tin</b><p>Chạm vào Mây Nhỏ → Kết bạn hoặc Nhắn tin. Mây tự kết bạn, trả lời inbox và nhận thách đấu quiz / oẳn tù tì để bạn thử ngay.</p></a><a href="/leaderboard"><span>↗</span><b>BXH cập nhật mỗi 6 giờ</b><p>Xem tổng tài sản DUA, mức tăng/giảm hạng và thời điểm chốt. Đã tạo sẵn dữ liệu hai lần chốt để xem.</p></a><a href="/garden"><span>🌿</span><b>Thanh dụng cụ mới</b><p>Nền kem, màu pastel nhẹ và các công cụ làm vườn gọn hơn.</p></a><a href="/shop"><span>✦</span><b>Tiệm Dứa</b><p>Xem câu giới thiệu Thông điệp vũ trụ mới, thử xé túi mù hoặc mua sắm bằng DUA thử.</p></a></section><aside>Mây Nhỏ và Nắng Vàng là nhân vật thử tự động. Muốn tự kiểm tra hai chiều, mở <a style="display:inline;padding:0;border:0;background:none;text-decoration:underline" href="/__preview/pet-room?as=nang" target="_blank" rel="noopener">tài khoản Nắng Vàng</a> trong cửa sổ ẩn danh.<br>Đây là dữ liệu giả, có thể mất khi khởi động lại demo; đừng nhập thông tin riêng tư.</aside></main></html>`)
  return
 }
 if(['/__preview/pet-room','/__preview/shop'].includes(url.pathname)){
  const key=demoIdentities.has(url.searchParams.get('as'))?url.searchParams.get('as'):'dua'
  response.setHeader('Set-Cookie',`pet_room_preview=${key}; Path=/; HttpOnly; SameSite=Lax`)
  response.writeHead(303,{Location:url.pathname==='/__preview/shop'?'/shop':'/pet-room'});response.end();return
 }

 if(url.pathname==='/__preview/hatch'){
  if(!store.shop.snapshot(identity.user).companion)store.shop.buy(identity.user,{productId:'mystery-egg',expectedPrice:store.shop.snapshot(identity.user).products.find(p=>p.id==='mystery-egg').price,requestId:'local-preview-first-box'})
  store.shop.careCompanion(identity.user,{action:'visibility',hidden:false})
  store.shop.careCompanion(identity.user,{action:'rest',resting:false})
  response.writeHead(303,{Location:'/practice/sql'});response.end();return
 }
 if(url.pathname==='/__preview/pet-bank/advance'){
  const hours=Number(url.searchParams.get('hours'))
  if(request.method!=='POST'||!Number.isInteger(hours)||hours<1||hours>168){response.writeHead(400);response.end('Preview hours must be an integer from 1 to 168.');return}
  bankClockOffsets.set(identity.user.id,(bankClockOffsets.get(identity.user.id)||0)+hours*3600000)
  response.setHeader('Content-Type','application/json');response.end(JSON.stringify({preview:true,hoursAdvanced:hours}));return
 }
 if(url.pathname.startsWith('/api/')){request.headers.cookie=`datalab_session=${identity.sessionToken}`;if(request.headers.origin)request.headers.origin=origin;api.emit('request',request,response);return}
 let file
 try{file=resolve(root,'.'+decodeURIComponent(url.pathname));if(!file.startsWith(root+'/')||!statSync(file).isFile())throw Error()}catch{file=resolve(root,'index.html')}
 response.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');response.setHeader('Cache-Control','no-store')
 if(extname(file)==='.html'){
  const day=new Date(Date.now()+7*3600000).toISOString().slice(0,10)
  response.end(readFileSync(file,'utf8').replace('</head>',`<script>localStorage.setItem(${JSON.stringify(`dua-attendance:${identity.user.id}:${day}`)},'1')</script></head>`));return
 }
 createReadStream(file).pipe(response)
})
let botTimer,botBusy=false
const botIds=new Map(),replied=new Map()
async function botApi(key,path,body){
 const response=await fetch(`http://127.0.0.1:${port}${path}`,{method:body===undefined?'GET':'POST',headers:{Cookie:`pet_room_preview=${key}`,Origin:origin,...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(5000)})
 if(!response.ok)return null
 return response.json()
}
async function tickBots(){
 if(!featureDemo||botBusy)return;botBusy=true
 try{
  for(const [key,offset] of [['may',4],['nang',-5]]){
   const snapshot=await botApi(key,'/api/pet-room/join',{visitId:`new-feature-demo-${key}-visit`});if(!snapshot)continue
   botIds.set(key,snapshot.selfId)
   const person=snapshot.players.find(p=>p.name==='Bạn Dứa')??snapshot.players.find(p=>![...botIds.values()].includes(p.id))
   if(person&&!snapshot.players.find(p=>p.id===snapshot.selfId)?.tableId){const self=snapshot.players.find(p=>p.id===snapshot.selfId),x=Math.max(10,Math.min(90,person.x+offset)),y=Math.max(32,Math.min(84,person.y+(key==='may'?-1:1))),distance=Math.hypot(x-self.x,y-self.y),step=Math.min(1,20/Math.max(1,distance));await botApi(key,'/api/pet-room/move',{x:self.x+(x-self.x)*step,y:self.y+(y-self.y)*step})}
   if(key!=='may')continue
   const list=await botApi(key,'/api/pet-social');if(!list)continue
   const games=await botApi(key,'/api/pet-social/challenges')
   for(const game of games?.matches??[]){
    if(game.status==='pending'&&!game.isInviter)await botApi(key,`/api/pet-social/challenges/${game.id}/accept`,{})
    else if(game.status==='active'){
     const current=await botApi(key,`/api/pet-social/challenges/${game.id}`)
     if(current?.phase==='question'&&current.myChoice===null)await botApi(key,`/api/pet-social/challenges/${game.id}/answer`,{round:current.round,choice:randomInt(current.question.options.length)})
    }
   }
   const tray=await botApi(key,'/api/pet-room/treats')
   const offered=tray?.treats.find(t=>t.incoming&&t.status==='pending')
   if(offered){
    const current=await botApi(key,'/api/pet-room'),giver=current?.players.find(p=>p.name===offered.peerName),self=current?.players.find(p=>p.id===current.selfId)
    const tables=[...CAFE_TABLES].sort((a,b)=>Number(b.id===giver?.tableId)-Number(a.id===giver?.tableId))
    let chosen=null
    for(const table of tables){const seat=CAFE_SEATS.findIndex((_,i)=>!current?.players.some(p=>p.tableId===table.id&&p.seat===i&&p.id!==self?.id));if(seat>=0){chosen={tableId:table.id,seat};break}}
    if(chosen)await botApi(key,'/api/pet-room/seat',{...chosen,treatId:offered.id,drinkId:offered.drinkId,expectedPrice:offered.price})
   }
   for(const contact of list.contacts){
    if(contact.friendStatus==='incoming')await botApi(key,`/api/pet-social/${contact.id}/friend`,{action:'accept'})
    if(!contact.unread||!contact.canMessage)continue
    const thread=await botApi(key,`/api/pet-social/${contact.id}/messages`);if(!thread)continue
    const incoming=thread.messages.filter(m=>!m.mine).at(-1)
    if(!incoming||incoming.id<=(replied.get(contact.id)??0))continue
    const result=await botApi(key,`/api/pet-social/${contact.id}/messages`,{requestId:`demo-reply-${incoming.id}-${contact.id}`,text:'Mây nhận được lời nhắn rồi nè 🌿 Đây là tin nhắn riêng của hai mình. Bạn thử đóng hộp thư rồi mở lại để xem lịch sử nhé!'})
    if(result){replied.set(contact.id,incoming.id);await botApi(key,`/api/pet-social/${contact.id}/read`,{lastId:incoming.id})}
   }
  }
 }catch(error){console.warn('Demo bot reconnecting:',error.message)}finally{botBusy=false}
}
server.listen(port,process.env.COMPANION_PREVIEW_HOST||'0.0.0.0',()=>{console.log(`Companion preview: ${origin}/__preview/new`);void tickBots();botTimer=setInterval(()=>void tickBots(),4000);botTimer.unref()})
function stop(){clearInterval(botTimer);server.closeAllConnections();server.close(()=>{api.emit('close');store.close();process.exit(0)})}
process.on('SIGTERM',stop);process.on('SIGINT',stop)
