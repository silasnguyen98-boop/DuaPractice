const dayAt=now=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(now)
export {dayAt}
export function weekAt(now){const day=dayAt(now),date=new Date(`${day}T00:00:00Z`);date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+6)%7);return date.toISOString().slice(0,10)}
export function applyGardenProgression(db,userId,state,entries,now,reward,longest){
 const today=dayAt(now),week=weekAt(now)
 const lessons=db.prepare('SELECT course,lesson,completed_at FROM learning_progress WHERE user_id=? AND completed=1 AND completed_at IS NOT NULL').all(userId).filter(p=>entries.some(e=>e.course===p.course&&e.lesson===p.lesson))
 for(const [days,label,apply] of [
  [3,'Chuỗi 3 ngày · +2 nước',()=>state.water+=2],
  [14,'Chuỗi 14 ngày · +2 hạt hồng',()=>state.seeds.rose+=2],
  [30,'Chuỗi 30 ngày · đèn sao kỷ niệm',()=>{if(!state.decorations.includes('starlight'))state.decorations.push('starlight')}],
 ])if(longest>=days)reward(`streak:${days}`,label,apply)
 const studyRows=db.prepare('SELECT day,seconds FROM garden_study_days WHERE user_id=? AND day>=?').all(userId,week)
 const seconds=studyRows.find(row=>row.day===today)?.seconds??0
 for(const [minutes,label,apply] of [
  [5,'Học 5 phút · +2 nước',()=>state.water+=2],
  [10,'Học 10 phút · +5 DUA Coins',()=>state.coins+=5],
  [20,'Học 20 phút · +1 phân bón',()=>state.fertilizer++],
  [30,'Học 30 phút · +1 hạt hướng dương',()=>state.seeds.sunflower++],
  [60,'Học 60 phút · rương vườn: +2 nước, +1 phân, +1 hạt hồng',()=>{state.water+=2;state.fertilizer++;state.seeds.rose++}],
 ])if(seconds>=minutes*60)reward(`study:${today}:${minutes}`,label,apply)
 const daily=lessons.filter(p=>dayAt(p.completed_at)===today),weekly=lessons.filter(p=>dayAt(p.completed_at)>=week)
 const missions=[
  {id:`daily:${today}:theory`,name:'Một bài lý thuyết hôm nay',value:daily.filter(p=>!p.course.startsWith('practice/')).length,goal:1,prize:'+2 nước',period:'daily',apply:()=>state.water+=2},
  {id:`daily:${today}:practice`,name:'Hai bài thực hành hôm nay',value:daily.filter(p=>p.course.startsWith('practice/')).length,goal:2,prize:'+1 hạt hồng',period:'daily',apply:()=>state.seeds.rose++},
  {id:`daily:${today}:study`,name:'30 phút học có tương tác',value:Math.floor(seconds/60),goal:30,prize:'+10 DUA Coins',period:'daily',apply:()=>state.coins+=10},
  {id:`weekly:${week}:practice`,name:'Năm bài thực hành tuần này',value:weekly.filter(p=>p.course.startsWith('practice/')).length,goal:5,prize:'+2 phân bón',period:'weekly',apply:()=>state.fertilizer+=2},
  {id:`weekly:${week}:study`,name:'Ba giờ học trong tuần',value:Math.floor(studyRows.reduce((sum,row)=>sum+row.seconds,0)/60),goal:180,prize:'+2 hạt hồng',period:'weekly',apply:()=>state.seeds.rose+=2},
 ]
 for(const mission of missions)if(mission.value>=mission.goal)reward(`mission:${mission.id}`,`${mission.name} · ${mission.prize}`,mission.apply)
 state.missions=missions.map(({apply:_apply,...mission})=>({...mission,value:Math.min(mission.value,mission.goal),done:mission.value>=mission.goal}))
 state.study={day:today,seconds,nextMinutes:[5,10,20,30,60].find(minutes=>seconds<minutes*60)??null}
 // XP recognizes old progress without issuing old learning rewards again.
 const days=db.prepare("SELECT COUNT(*) AS count FROM garden_rewards WHERE user_id=? AND event LIKE 'login:%'").get(userId).count
 const courses=db.prepare("SELECT COUNT(*) AS count FROM garden_rewards WHERE user_id=? AND event LIKE 'course:%'").get(userId).count
 state.xp=entries.length*10+entries.filter(p=>p.course.startsWith('practice/')).length*10+courses*50+state.harvested*15+days*5
}
export function gardenLevel(state){state.level=1+Math.floor((state.xp??0)/100)}
