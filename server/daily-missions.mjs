import {readFileSync} from 'node:fs'
import {formatDua} from '../src/duaCurrency.mjs'
import {creditGardenCoins} from './garden.mjs'
import {dayAt} from './garden-progression.mjs'
import {lessonXP} from './experience.mjs'
const fail=(status,message)=>{throw Object.assign(new Error(message),{status})}
export const dailyMissionRewards=JSON.parse(readFileSync(new URL('../src/dailyMissionRewards.json',import.meta.url),'utf8'))
export function createDailyMissions(db,catalog){
 const valid=new Set(Object.entries(catalog).flatMap(([course,lessons])=>lessons.map(lesson=>`${course}:${lesson}`)))
 db.exec(`CREATE TABLE IF NOT EXISTS daily_mission_visits(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,day TEXT NOT NULL,visited_at INTEGER NOT NULL,PRIMARY KEY(user_id,day));
 CREATE TABLE IF NOT EXISTS daily_mission_claims(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,day TEXT NOT NULL,mission TEXT NOT NULL,amount INTEGER NOT NULL,claimed_at INTEGER NOT NULL,PRIMARY KEY(user_id,day,mission));`)
 const account=userId=>{const user=db.prepare('SELECT role,disabled FROM users WHERE id=?').get(userId);if(!user||user.disabled)fail(401,'Vui lòng đăng nhập để xem nhiệm vụ.');return user}
 const service={
  view(userId,now=Date.now()){
   const user=account(userId),day=dayAt(now),start=Date.parse(`${day}T00:00:00+07:00`),endsAt=start+86400000
   const lessons=db.prepare('SELECT course,lesson FROM learning_progress WHERE user_id=? AND completed=1 AND completed_at>=? AND completed_at<?').all(userId,start,endsAt).filter(p=>valid.has(`${p.course}:${p.lesson}`))
   const theory=lessons.filter(p=>p.course.startsWith('theory/')).length,practice=lessons.filter(p=>p.course.startsWith('practice/')).length,xp=lessons.reduce((sum,p)=>sum+lessonXP(p.course),0)
   const garden=Boolean(db.prepare('SELECT 1 FROM daily_mission_visits WHERE user_id=? AND day=?').get(userId,day)),claims=db.prepare('SELECT mission,amount FROM daily_mission_claims WHERE user_id=? AND day=?').all(userId,day)
   const claimed=id=>claims.some(c=>c.mission===id)
   const missions=[{id:'theory',title:'Học thêm một điều mới',description:'Hoàn thành 1 bài tự học mới.',progress:Math.min(theory,1),target:1,href:'/theory'},
    {id:'practice',title:'Ra sân luyện tay',description:'Vượt qua 1 bài thực hành mới.',progress:Math.min(practice,1),target:1,href:'/practice'},
    {id:'xp',title:'Nạp đầy năng lượng',description:'Kiếm tổng cộng 50 XP từ bài học mới.',progress:Math.min(xp,50),target:50,href:'/my-learning'},
    {id:'garden',title:'Ghé vườn chơi một chút',description:'Thăm khu vườn của bạn 1 lần.',progress:garden?1:0,target:1,href:'/garden'}].map(m=>({...m,reward:claims.find(c=>c.mission===m.id)?.amount??dailyMissionRewards[m.id],complete:m.progress>=m.target,claimed:claimed(m.id)}))
   const complete=missions.filter(m=>m.complete).length
   return {day,serverTime:now,endsAt,eligible:user.role!=='admin',missions,complete,total:4,bundle:{reward:claims.find(c=>c.mission==='bundle')?.amount??dailyMissionRewards.bundle,complete:complete===4,claimed:claimed('bundle')}}
  },
  visit(userId,now=Date.now()){
   const user=account(userId)
   if(user.role==='admin')return service.view(userId,now)
   db.prepare('INSERT OR IGNORE INTO daily_mission_visits(user_id,day,visited_at) VALUES(?,?,?)').run(userId,dayAt(now),now)
   return service.view(userId,now)
  },
  claim(userId,id,day,now=Date.now()){
   if(!Object.hasOwn(dailyMissionRewards,id))fail(400,'Phần thưởng không hợp lệ.')
   db.exec('BEGIN IMMEDIATE')
   try{
    const status=service.view(userId,now)
    if(!status.eligible)fail(403,'Admin chỉ xem nhiệm vụ, không nhận thưởng.')
    if(day!==status.day)fail(409,'Đã sang ngày mới. Hãy tải lại nhiệm vụ hôm nay.')
    const mission=id==='bundle'?status.bundle:status.missions.find(m=>m.id===id)
    if(!mission.complete)fail(409,'Hoàn thành nhiệm vụ trước khi nhận thưởng nhé!')
    const inserted=db.prepare('INSERT OR IGNORE INTO daily_mission_claims(user_id,day,mission,amount,claimed_at) VALUES(?,?,?,?,?)').run(userId,day,id,dailyMissionRewards[id],now).changes
    if(inserted)creditGardenCoins(db,userId,{event:`arena:daily-mission:${day}:${id}`,amount:dailyMissionRewards[id],label:id==='bundle'?`Gói hoàn thành nhiệm vụ · +${formatDua(dailyMissionRewards.bundle)} DUA`:`Nhiệm vụ hằng ngày · +${formatDua(dailyMissionRewards[id])} DUA`},now)
    const result={...service.view(userId,now),awarded:inserted?dailyMissionRewards[id]:0}
    db.exec('COMMIT');return result
   }catch(e){db.exec('ROLLBACK');throw e}
  },
 }
 return service
}
export async function handleDailyMissions({request,response,url,user,store,origin,json,readJson}){
 if(!user)return json(response,401,{error:'Vui lòng đăng nhập để xem nhiệm vụ.'})
 try{
  if(url.pathname==='/api/learning/daily-missions'&&request.method==='GET')return json(response,200,store.dailyMissions.view(user.id))
  if(request.method!=='POST'||!['/api/learning/daily-missions/claim','/api/learning/daily-missions/visit-garden'].includes(url.pathname))return json(response,405,{error:'Phương thức không hợp lệ.'})
  if(request.headers.origin!==origin||!['same-origin','none',undefined].includes(request.headers['sec-fetch-site']))return json(response,403,{error:'Yêu cầu không hợp lệ.'})
  let body;try{body=await readJson(request,1000)}catch{return json(response,400,{error:'Dữ liệu không hợp lệ.'})}
  return json(response,200,url.pathname.endsWith('/claim')?store.dailyMissions.claim(user.id,body?.mission,body?.day):store.dailyMissions.visit(user.id))
 }catch(e){if(e.status)return json(response,e.status,{error:e.message});throw e}
}
