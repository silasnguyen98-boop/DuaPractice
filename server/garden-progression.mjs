import {formatDua} from '../src/duaCurrency.mjs'
import {lessonXP,levelFromXP} from './experience.mjs'
const dayFormatter=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'})
const dayAt=now=>dayFormatter.format(now)
export {dayAt}
export function weekAt(now){const day=dayAt(now),date=new Date(`${day}T00:00:00Z`);date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+6)%7);return date.toISOString().slice(0,10)}
export function applyGardenProgression(db,userId,state,entries,now,reward,longest){
 const today=dayAt(now),week=weekAt(now)
 const completed=new Set(entries.map(entry=>`${entry.course}:${entry.lesson}`))
 const lessons=db.prepare('SELECT course,lesson,completed_at FROM learning_progress WHERE user_id=? AND completed=1 AND completed_at IS NOT NULL').all(userId).filter(p=>completed.has(`${p.course}:${p.lesson}`))
 for(const [days,label,apply] of [
  [3,'Chuỗi 3 ngày · +2 nước',()=>state.water+=2],
  [14,'Chuỗi 14 ngày · +2 hạt hồng',()=>state.seeds.rose+=2],
  [30,'Chuỗi 30 ngày · đèn sao kỷ niệm',()=>{if(!state.decorations.includes('starlight'))state.decorations.push('starlight')}],
 ])if(longest>=days)reward(`streak:${days}`,label,apply)
 const studyRows=db.prepare('SELECT day,seconds FROM garden_study_days WHERE user_id=? AND day>=?').all(userId,week)
 const seconds=studyRows.find(row=>row.day===today)?.seconds??0
 for(const [minutes,label,apply] of [
  [5,'Học 5 phút · +2 nước',()=>state.water+=2],
  [10,`Học 10 phút · +${formatDua(5)} DUA Coins`,()=>state.coins+=5],
  [20,'Học 20 phút · +1 phân bón',()=>state.fertilizer++],
  [30,'Học 30 phút · +1 hạt hướng dương',()=>state.seeds.sunflower++],
  [60,'Học 60 phút · rương vườn: +2 nước, +1 phân, +1 hạt hồng',()=>{state.water+=2;state.fertilizer++;state.seeds.rose++}],
 ])if(seconds>=minutes*60)reward(`study:${today}:${minutes}`,label,apply)
 const dated=lessons.map(lesson=>({...lesson,day:dayAt(lesson.completed_at)}))
 const daily=dated.filter(p=>p.day===today),weekly=dated.filter(p=>p.day>=week)
 const theoryCount=daily.filter(p=>!p.course.startsWith('practice/')).length,practiceCount=daily.filter(p=>p.course.startsWith('practice/')).length
 const dailySteps=Number(theoryCount>=1)+Number(practiceCount>=2)+Number(seconds>=1800)
 const missions=[
  {id:`daily:${today}:theory`,name:'Khởi động với một bài học',value:theoryCount,goal:1,unit:'bài',coins:50000,prize:'+5.000 DUA · 2 nước',period:'daily',href:'/theory',apply:()=>state.water+=2},
  {id:`daily:${today}:practice`,name:'Luyện tay với hai bài thực hành',value:practiceCount,goal:2,unit:'bài',coins:100000,prize:'+10.000 DUA · 1 hạt hồng',period:'daily',href:'/practice',apply:()=>state.seeds.rose++},
  {id:`daily:${today}:study`,name:'Dành 30 phút học thật tập trung',value:Math.floor(seconds/60),goal:30,unit:'phút',coins:100000,prize:'+10.000 DUA',period:'daily',href:'/my-learning',legacyCoins:10,apply:()=>state.coins+=10},
  {id:`daily:${today}:bundle`,name:'Hoàn thành cả ba mốc hôm nay',value:dailySteps,goal:3,unit:'mốc',coins:150000,prize:'+15.000 DUA thưởng thêm',period:'daily',href:'/my-learning',apply:()=>{}},
  {id:`weekly:${week}:practice`,name:'Chinh phục năm bài thực hành',value:weekly.filter(p=>p.course.startsWith('practice/')).length,goal:5,unit:'bài',coins:250000,prize:'+25.000 DUA · 2 phân bón',period:'weekly',href:'/practice',apply:()=>state.fertilizer+=2},
  {id:`weekly:${week}:study`,name:'Tích lũy ba giờ học trong tuần',value:Math.floor(studyRows.reduce((sum,row)=>sum+row.seconds,0)/60),goal:180,unit:'phút',coins:300000,prize:'+30.000 DUA · 2 hạt hồng',period:'weekly',href:'/my-learning',apply:()=>state.seeds.rose+=2},
 ]
 for(const mission of missions)if(mission.value>=mission.goal){
  // Keep legacy material grants idempotent; top up the current period exactly once.
  reward(`mission:${mission.id}`,`${mission.name} · Quà nông trại`,mission.apply)
  const bonus=mission.coins-(mission.legacyCoins??0)
  reward(`mission:${mission.id}:dua-v2`,`${mission.name} · +${formatDua(bonus)} DUA`,()=>state.coins+=bonus)
 }
 state.missions=missions.map(({apply:_apply,legacyCoins:_legacy,...mission})=>({...mission,value:Math.min(mission.value,mission.goal),done:mission.value>=mission.goal}))
 state.study={day:today,seconds,nextMinutes:[5,10,20,30,60].find(minutes=>seconds<minutes*60)??null}
 // Experience comes only from valid completed lessons; game currency is separate.
 state.xp=entries.reduce((sum,entry)=>sum+lessonXP(entry.course),0)
}
export function gardenLevel(state){state.level=levelFromXP(state.xp)}
