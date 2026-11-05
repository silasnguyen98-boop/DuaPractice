import {randomUUID} from 'node:crypto'
const dayFormatter=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'})
const dayAt=now=>dayFormatter.format(now)
const dayNumber=day=>Date.parse(`${day}T00:00:00Z`)/86400000
export function createStreakGoals(db,memberId,resolveFrame){
 db.exec(`CREATE TABLE IF NOT EXISTS streak_goals(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,id TEXT NOT NULL,target INTEGER NOT NULL CHECK(target IN (7,14,30)),start_day TEXT NOT NULL,started_at INTEGER NOT NULL,completed_day TEXT)`)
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
 function currentStreak(userId,now=Date.now()){
  const days=db.prepare('SELECT day FROM daily_attendance WHERE user_id=? AND day<=? ORDER BY day DESC').all(userId,dayAt(now))
  if(!days.length||dayNumber(dayAt(now))-dayNumber(days[0].day)>1)return 0
  let streak=1
  for(let i=1;i<days.length;i++){if(dayNumber(days[i-1].day)-dayNumber(days[i].day)!==1)break;streak++}
  return streak
 }
 function leaderboard(userId,now=Date.now()){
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
    SELECT u.id,u.name,u.image,(SELECT frame FROM shop_equipped WHERE user_id=u.id) AS avatarFrame,s.streak,
      RANK() OVER(ORDER BY s.streak DESC) AS rank,
      ROW_NUMBER() OVER(ORDER BY s.streak DESC,u.name,u.id) AS position,COUNT(*) OVER() AS total
    FROM scores s JOIN users u ON u.id=s.user_id WHERE u.disabled=0 AND u.role<>'admin'
  ) SELECT * FROM ranked WHERE position<=10 OR id=? ORDER BY position`).all(yesterday,today,today,userId)
  const present=u=>({memberId:memberId(u.id),name:u.name,image:u.image?.startsWith('https://')?u.image:null,avatarFrame:resolveFrame?resolveFrame(u.id,now):u.avatarFrame,isCurrentUser:u.id===userId,streak:u.streak,rank:u.rank})
  return {entries:rows.filter(r=>r.position<=10).map(present),currentUser:rows.some(r=>r.id===userId)?present(rows.find(r=>r.id===userId)):null,total:rows[0]?.total??0,metric:'current-streak'}
 }
 return {goal,start,leaderboard,currentStreak}
}
export async function handleStreakGoals({request,response,url,user,store,origin,json,readJson}){
 if(!['/api/learning/streak-goal','/api/learning/streak-leaderboard'].includes(url.pathname))return false
 try{
  if(!user){json(response,401,{error:'Đăng nhập để đặt mục tiêu và xem xếp hạng.'});return true}
  if(request.method==='GET'){json(response,200,url.pathname.endsWith('streak-leaderboard')?store.streakGoals.leaderboard(user.id):{goal:store.streakGoals.goal(user.id),streak:store.streakGoals.currentStreak(user.id)});return true}
  if(request.method!=='POST'||url.pathname.endsWith('streak-leaderboard')){json(response,405,{error:'Phương thức không hợp lệ.'});return true}
  if(request.headers.origin!==origin||(request.headers['sec-fetch-site']&&!['same-origin','none'].includes(request.headers['sec-fetch-site']))){json(response,403,{error:'Yêu cầu không hợp lệ.'});return true}
  json(response,200,{goal:store.streakGoals.start(user.id,await readJson(request,4096)),streak:store.streakGoals.currentStreak(user.id)});return true
 }catch(error){if(!error.status)throw error;json(response,error.status,{error:error.message});return true}
}
