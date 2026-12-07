import {randomInt,randomUUID} from 'node:crypto'
import {pickBlindBox} from './blind-box.mjs'
import {creditGardenCoins} from './garden.mjs'
import {duaMinor,duaScale,formatDua} from '../src/duaCurrency.mjs'

const dayFormatter=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'})
const dayAt=now=>dayFormatter.format(now)
const dayNumber=day=>Date.parse(`${day}T00:00:00Z`)/86400000
export function createStreakGoals(db,memberId,resolveFrame){
 db.exec(`CREATE TABLE IF NOT EXISTS streak_goals(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,id TEXT NOT NULL,target INTEGER NOT NULL CHECK(target IN (7,14,30)),start_day TEXT NOT NULL,started_at INTEGER NOT NULL,completed_day TEXT)`)
 db.exec(`CREATE TABLE IF NOT EXISTS streak_chests(
  id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  start_day TEXT NOT NULL,milestone INTEGER NOT NULL,coins INTEGER NOT NULL,
  created_at INTEGER NOT NULL,species TEXT,opened_at INTEGER,UNIQUE(user_id,start_day,milestone))`)
 db.exec('CREATE INDEX IF NOT EXISTS daily_attendance_day_user ON daily_attendance(day,user_id)')
 const fail=(status,message)=>{throw Object.assign(new Error(message),{status})}
 function goal(userId,now=Date.now()){
  const row=db.prepare('SELECT id,target,start_day AS startDay,started_at AS startedAt,completed_day AS completedDay FROM streak_goals WHERE user_id=?').get(userId)
  if(!row)return null
  if(row.completedDay)return {...row,progress:row.target,completed:true}
  const today=dayAt(now),days=db.prepare('SELECT day FROM daily_attendance WHERE user_id=? AND day>? AND day<=? ORDER BY day').all(userId,row.startDay,today)
  let progress=0,previous=null
  for(const {day} of days){
   progress=previous&&dayNumber(day)-dayNumber(previous)===1?progress+1:1;previous=day
   if(progress>=row.target){db.prepare('UPDATE streak_goals SET completed_day=? WHERE user_id=? AND id=?').run(day,userId,row.id);return {...row,completedDay:day,progress:row.target,completed:true}}
  }
  if(!previous||dayNumber(today)-dayNumber(previous)>1)progress=0
  return {...row,progress,completed:false}
 }
 function start(userId,body,now=Date.now()){
  if(!body||![7,14,30].includes(body.target))fail(400,'Chọn mục tiêu 7, 14 hoặc 30 ngày.')
  db.exec('BEGIN IMMEDIATE')
  try{
   const previous=goal(userId,now)
   if((body.previousId??null)!==(previous?.id??null))fail(409,'Mục tiêu đã thay đổi. Tải lại trước khi chọn.')
   if(previous&&!previous.completed)fail(409,'Hoàn thành mục tiêu hiện tại trước khi chọn lượt mới.')
   db.prepare('INSERT INTO streak_goals(user_id,id,target,start_day,started_at) VALUES(?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET id=excluded.id,target=excluded.target,start_day=excluded.start_day,started_at=excluded.started_at,completed_day=NULL').run(userId,randomUUID(),body.target,dayAt(now),now)
   const result=goal(userId,now);db.exec('COMMIT');return result
  }catch(error){db.exec('ROLLBACK');throw error}
 }
 function streakRun(userId,now){
  const days=db.prepare('SELECT day FROM daily_attendance WHERE user_id=? AND day<=? ORDER BY day DESC').all(userId,dayAt(now))
  if(!days.length||dayNumber(dayAt(now))-dayNumber(days[0].day)>1)return {streak:0,startDay:null}
  let streak=1
  for(let i=1;i<days.length;i++){if(dayNumber(days[i-1].day)-dayNumber(days[i].day)!==1)break;streak++}
  return {streak,startDay:days[streak-1].day}
 }
 const currentStreak=(userId,now=Date.now())=>streakRun(userId,now).streak
 function overview(userId,now=Date.now()){
  const today=dayAt(now)
  const attendance=db.prepare('SELECT day FROM daily_attendance WHERE user_id=? AND day<=? ORDER BY day').all(userId,today)
  const attended=new Set(attendance.map(({day})=>day))
  let best=0,run=0,previous=null
  for(const {day} of attendance){
   run=previous&&dayNumber(day)-dayNumber(previous)===1?run+1:1
   best=Math.max(best,run)
   previous=day
  }
  return {streak:previous&&dayNumber(today)-dayNumber(previous)<=1?run:0,best,today,days:Array.from({length:14},(_,index)=>{
   const date=dayAt(now-(13-index)*86400000)
   return {date,completed:attended.has(date)}
  })}
 }
 const claimedChest=db.prepare('SELECT id,coins FROM streak_chests WHERE user_id=? AND start_day=? AND milestone=?')
 const chestById=db.prepare('SELECT id,species,opened_at FROM streak_chests WHERE id=? AND user_id=?')
 const rewardRange=milestone=>({min:duaMinor(100000+(milestone/7-1)*500000),max:duaMinor(milestone/7*500000)})
 function chestStatus(userId,now){
  const {streak,startDay}=streakRun(userId,now)
  const claimed=db.prepare('SELECT COUNT(*) AS count FROM streak_chests WHERE user_id=? AND start_day=?').get(userId,startDay).count
  const milestone=(claimed+1)*7
  const boxes=db.prepare('SELECT id,milestone FROM streak_chests WHERE user_id=? AND opened_at IS NULL ORDER BY created_at,rowid').all(userId)
  return {streak,startDay,milestone,ready:streak>=milestone,...rewardRange(milestone),boxes}
 }
 function openBox(userId,box,now){
  const species=box.species??pickBlindBox(undefined,'zodiac')
  if(box.opened_at==null){
   db.prepare('INSERT INTO blind_box_pulls(id,user_id,request_id,species,price,created_at,product_id,after_bank_merge) VALUES(?,?,?,?,0,?,?,1)')
    .run(box.id,userId,`streak-zodiac-${box.id}`,species,now,'zodiac-reward')
   db.prepare('UPDATE streak_chests SET species=?,opened_at=? WHERE id=?').run(species,now,box.id)
  }
  return species
 }
 function chestAction(user,body,now=Date.now()){
  db.exec('BEGIN IMMEDIATE')
  try {
   const account=db.prepare('SELECT disabled,role FROM users WHERE id=?').get(user.id)
   if(!account||account.disabled||account.role==='admin')fail(403,'Tài khoản không thể nhận rương.')
   let reward
   if(body?.action==='claim'){
    const {startDay,milestone}=body
    if(typeof startDay!=='string'||!Number.isSafeInteger(milestone)||milestone<7||milestone%7)fail(400,'Mốc rương không hợp lệ.')
    const prior=claimedChest.get(user.id,startDay,milestone)
    if(prior)reward={id:prior.id,coins:prior.coins,species:openBox(user.id,chestById.get(prior.id,user.id),now)}
    else{
     const status=chestStatus(user.id,now)
     if(!status.ready||status.startDay!==startDay||status.milestone!==milestone)fail(409,'Rương chưa sẵn sàng. Vui lòng tải lại.')
     const id=randomUUID(),coins=duaMinor(randomInt(status.min/duaScale,status.max/duaScale+1))
     db.prepare('INSERT INTO streak_chests(id,user_id,start_day,milestone,coins,created_at) VALUES(?,?,?,?,?,?)').run(id,user.id,startDay,milestone,coins,now)
     creditGardenCoins(db,user.id,{event:`arena:streak-chest:${id}`,amount:coins,label:`Rương chuyên cần · +${formatDua(coins)} DUA`},now)
     reward={id,coins,species:openBox(user.id,{id},now)}
    }
   }else if(body?.action==='open'&&typeof body.id==='string'){
    const box=chestById.get(body.id,user.id)
    if(!box)fail(404,'Không tìm thấy túi mù.')
    const species=openBox(user.id,box,now)
    reward={id:box.id,species}
   }else fail(400,'Thao tác rương không hợp lệ.')
   const status=chestStatus(user.id,now)
   db.exec('COMMIT')
   return {...status,reward}
  }catch(error){db.exec('ROLLBACK');throw error}
 }
 function leaderboard(userId,now=Date.now(),allRows=false){
  const today=dayAt(now),yesterday=new Date(Date.parse(`${today}T00:00:00Z`)-86400000).toISOString().slice(0,10)
  const rows=db.prepare(`WITH active AS (
    SELECT DISTINCT user_id FROM daily_attendance WHERE day>=? AND day<=?
  ), numbered AS (
    SELECT d.user_id,d.day,ROW_NUMBER() OVER(PARTITION BY d.user_id ORDER BY d.day DESC) AS n,
      MAX(d.day) OVER(PARTITION BY d.user_id) AS latest
    FROM daily_attendance d JOIN active a ON a.user_id=d.user_id WHERE d.day<=?
  ), scores AS (
    SELECT user_id,SUM(CASE WHEN julianday(latest)-julianday(day)=n-1 THEN 1 ELSE 0 END) AS streak
    FROM numbered GROUP BY user_id
  ), ranked AS (
    SELECT u.id,u.name,u.image,(SELECT frame FROM shop_appearance WHERE user_id=u.id) AS avatarFrame,s.streak,
      RANK() OVER(ORDER BY s.streak DESC) AS rank,
      ROW_NUMBER() OVER(ORDER BY s.streak DESC,u.name,u.id) AS position,COUNT(*) OVER() AS total
    FROM scores s JOIN users u ON u.id=s.user_id WHERE u.disabled=0 AND u.role<>'admin'
  ) SELECT * FROM ranked WHERE (? OR position<=10 OR id=?) ORDER BY position`).all(yesterday,today,today,Number(allRows),userId)
  const present=u=>({memberId:memberId(u.id),name:u.name,image:u.image?.startsWith('https://')?u.image:null,avatarFrame:resolveFrame?resolveFrame(u.id,now):u.avatarFrame,isCurrentUser:u.id===userId,streak:u.streak,rank:u.rank})
  return {entries:rows.filter(r=>allRows||r.position<=10).map(present),currentUser:rows.some(r=>r.id===userId)?present(rows.find(r=>r.id===userId)):null,total:rows[0]?.total??0,metric:'current-streak'}
 }
 return {goal,start,leaderboard,currentStreak,overview,chestStatus,chestAction}
}
export async function handleStreakGoals({request,response,url,user,store,origin,json,readJson}){
 if(!['/api/learning/streak-goal','/api/learning/streak-leaderboard','/api/learning/streak-chest'].includes(url.pathname))return false
 try{
  if(!user){json(response,401,{error:'Đăng nhập để đặt mục tiêu và xem xếp hạng.'});return true}
  const chest=url.pathname.endsWith('streak-chest')
  if(request.method==='GET'&&chest){json(response,200,store.streakGoals.chestStatus(user.id,Date.now()));return true}
  if(request.method==='GET'){json(response,200,url.pathname.endsWith('streak-leaderboard')?store.dailyRankings.board('streak',user.id):{goal:store.streakGoals.goal(user.id),streak:store.streakGoals.currentStreak(user.id)});return true}
  if(request.method!=='POST'||url.pathname.endsWith('streak-leaderboard')){json(response,405,{error:'Phương thức không hợp lệ.'});return true}
  if(request.headers.origin!==origin||(request.headers['sec-fetch-site']&&!['same-origin','none'].includes(request.headers['sec-fetch-site']))){json(response,403,{error:'Yêu cầu không hợp lệ.'});return true}
  if(chest){json(response,200,store.streakGoals.chestAction(user,await readJson(request,4096)));return true}
  json(response,200,{goal:store.streakGoals.start(user.id,await readJson(request,4096)),streak:store.streakGoals.currentStreak(user.id)});return true
 }catch(error){if(!error.status)throw error;json(response,error.status,{error:error.message});return true}
}
