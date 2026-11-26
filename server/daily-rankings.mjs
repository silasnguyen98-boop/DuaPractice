import {readFileSync} from 'node:fs'
import {createCafeCompanions} from './cafe-companions.mjs'
import {rankingPeriod} from './ranking-period.mjs'
import {experienceRules,levelFromXP} from './experience.mjs'
import {rankingSlot,RANKING_INTERVAL_MS} from '../shared/ranking-schedule.mjs'
const lessonCourses=new Map(JSON.parse(readFileSync(new URL('../src/courseSummaries.json',import.meta.url),'utf8'))
 .map(course=>[course.id,{title:course.title,lessons:new Map(course.lessons.map(lesson=>[lesson.id,lesson.title]))}]))
const snapshotCaches=new WeakMap(),audienceCaches=new WeakMap()
export {rankingSlot as rankingDay}
// Immutable shared snapshots: one DB load per board/slot, then RAM reads.
export function createDailySnapshots(db){
 if(!snapshotCaches.has(db)){
  db.exec(`CREATE TABLE IF NOT EXISTS ranking_snapshots(board TEXT NOT NULL,slot INTEGER NOT NULL,captured_at INTEGER NOT NULL,payload TEXT NOT NULL,PRIMARY KEY(board,slot))`)
  snapshotCaches.set(db,new Map())
 }
 const cache=snapshotCaches.get(db)
 const read=db.prepare('SELECT captured_at,payload FROM ranking_snapshots WHERE board=? AND slot=?')
 return {
  capture(key,build,now=Date.now()){
   const slot=rankingSlot(now),cached=cache.get(key)
   if(cached?.slot===slot)return cached.snapshot
   let row=read.get(key,slot),value
   if(!row){value=build(now);db.prepare('INSERT OR IGNORE INTO ranking_snapshots VALUES(?,?,?,?)').run(key,slot,now,JSON.stringify(value));row=read.get(key,slot)}
   const previous=read.get(key,slot-RANKING_INTERVAL_MS)
   const snapshot={value:JSON.parse(row.payload),previous:previous?JSON.parse(previous.payload):null,snapshotAt:row.captured_at,nextUpdateAt:slot+RANKING_INTERVAL_MS,comparisonAt:previous?.captured_at??null}
   cache.set(key,{slot,snapshot})
   return snapshot
  },
 }
}
// One tiny indexed revision read keeps admin/disabled/deleted accounts hidden
// immediately. Full audience scans only run when membership/eligibility changes.
export function createRankingAudience(db,identity=id=>id){
 if(!audienceCaches.has(db)){
  db.exec(`CREATE TABLE IF NOT EXISTS ranking_audience_revision(id INTEGER PRIMARY KEY CHECK(id=1),version INTEGER NOT NULL);
   INSERT OR IGNORE INTO ranking_audience_revision VALUES(1,0);
   CREATE TRIGGER IF NOT EXISTS ranking_audience_insert AFTER INSERT ON users BEGIN UPDATE ranking_audience_revision SET version=version+1 WHERE id=1;END;
   CREATE TRIGGER IF NOT EXISTS ranking_audience_delete AFTER DELETE ON users BEGIN UPDATE ranking_audience_revision SET version=version+1 WHERE id=1;END;
   CREATE TRIGGER IF NOT EXISTS ranking_audience_update AFTER UPDATE OF role,disabled ON users WHEN OLD.role<>NEW.role OR OLD.disabled<>NEW.disabled BEGIN UPDATE ranking_audience_revision SET version=version+1 WHERE id=1;END;`)
  audienceCaches.set(db,{revision:-1,users:[],identities:new Map()})
 }
 const cache=audienceCaches.get(db),revision=db.prepare('SELECT version FROM ranking_audience_revision WHERE id=1')
 return ()=>{
  const version=revision.get().version
  if(cache.revision!==version){cache.users=db.prepare("SELECT id FROM users WHERE disabled=0 AND role<>'admin'").all().map(r=>r.id);cache.identities.clear();cache.revision=version}
  if(!cache.identities.has(identity))cache.identities.set(identity,new Map(cache.users.map(id=>[identity(id),id])))
  return cache.identities.get(identity)
 }
}
export function dailyMovement(entries,previous,id=e=>e.memberId){
 const ranks=new Map((previous??[]).slice(0,10).map(e=>[id(e),e.rank]))
 return entries.map((e,index)=>{
  const previousRank=ranks.get(id(e)),comparable=previous&&index<10&&Number.isFinite(previousRank)&&Number.isFinite(e.rank)
  return {...e,rankChange:comparable?previousRank-e.rank:null,isNew:!!previous&&index<10&&!ranks.has(id(e))}
 })
}
export function createDailyRankings(db,store,memberId,catalog){
 const snapshots=createDailySnapshots(db),audience=createRankingAudience(db,memberId),views=new WeakMap()
 const validLessons=new Set(Object.entries(catalog).flatMap(([course,lessons])=>lessons.map(lesson=>`${course}:${lesson}`)))
 const cafeCompanions=createCafeCompanions(db)
 const studyRound=db.prepare(`SELECT id,CASE team_a WHEN 'Dưa' THEN 'Dưa thiên thần' ELSE team_a END AS a,CASE team_b WHEN 'Dừa' THEN 'Dừa ác quỷ' ELSE team_b END AS b FROM team_battles WHERE starts_at<=? AND ends_at>? ORDER BY starts_at DESC,id LIMIT 1`)
 const studyTeam=db.prepare('SELECT team FROM team_battle_members WHERE battle_id=? AND user_id=?')
 const studyDay=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'})
 const personalLessons=db.prepare('SELECT course,lesson,completed_at FROM learning_progress WHERE user_id=? AND completed=1')
 const activeAdmin=db.prepare("SELECT 1 FROM users WHERE id=? AND disabled=0 AND role='admin'")
 function personalProgress(key,userId,now,snapshotPoints){
  const [,subject,period]=key.split(':'),{start,end}=rankingPeriod(period,now)
  let xp=0,periodXP=0
  for(const row of personalLessons.all(userId)){
   if(!validLessons.has(`${row.course}:${row.lesson}`))continue
   const amount=row.course.startsWith('practice/')?experienceRules.practice:experienceRules.knowledge;xp+=amount
   const matches=subject==='all'||subject==='sql'&&['practice/sql','practice/sql-advanced'].includes(row.course)||subject==='python'&&['practice/python','practice/python-data-analyst','practice/python-thinking','practice/python-visualization'].includes(row.course)
   if(matches&&row.completed_at!=null&&row.completed_at>=start&&row.completed_at<end)periodXP+=amount
  }
  return {xp,level:levelFromXP(xp),periodXP,pendingXP:Math.max(0,periodXP-snapshotPoints)}
 }
 let studySource=null
 function study(subject,period,now){
  if(!studySource){
   const lessons=Object.entries(catalog).flatMap(([course,ls])=>ls.map(l=>`${course}:${l}`))
   const users=db.prepare("SELECT id,name,image FROM users WHERE disabled=0 AND role<>'admin'").all().map(u=>({...u,memberId:memberId(u.id),avatarFrame:store.shop.frame(u.id)}))
   const progress=db.prepare(`SELECT user_id,course,completed_at FROM learning_progress WHERE completed=1 AND course||':'||lesson IN (SELECT value FROM json_each(?))`).all(JSON.stringify(lessons))
   studySource={users,progress}
  }
  const {start,end}=rankingPeriod(period,now),scores=new Map(studySource.users.map(u=>[u.id,{...u,points:0,completed:0,sqlCompleted:0,pythonCompleted:0}]))
  const sql=['practice/sql','practice/sql-advanced'],python=['practice/python','practice/python-data-analyst','practice/python-thinking','practice/python-visualization']
  for(const p of studySource.progress){
   if(p.completed_at==null||p.completed_at<start||p.completed_at>=end||subject!=='all'&&!(subject==='sql'?sql:python).includes(p.course))continue
   const row=scores.get(p.user_id);if(!row)continue
   row.points+=p.course.startsWith('practice/')?experienceRules.practice:experienceRules.knowledge;row.completed++
   if(sql.includes(p.course))row.sqlCompleted++;if(python.includes(p.course))row.pythonCompleted++
  }
  const sorted=[...scores.values()].filter(r=>!period.startsWith('previous-')||r.completed>0)
  // SQLite's binary name/id tie ordering is also used for weekly reward winners.
  sorted.sort((a,b)=>b.points-a.points||(Buffer.compare(Buffer.from(a.name),Buffer.from(b.name))||(a.id<b.id?-1:a.id>b.id?1:0)))
  let rank=0,points=null
  const entries=sorted.map((r,index)=>{if(r.points!==points){rank=index+1;points=r.points}return {memberId:r.memberId,avatarFrame:r.avatarFrame,rank,name:r.name,image:r.image?.startsWith('https://')?r.image:null,points:r.points,xp:r.points,level:levelFromXP(r.points),completed:r.completed,sqlCompleted:r.sqlCompleted,pythonCompleted:r.pythonCompleted}})
  return {entries,total:entries.length,subject,period,periodStart:start,periodEnd:end,metric:'level-xp',unit:'XP',experienceRules}
 }
 const specs=[...['all','sql','python'].flatMap(subject=>['all','week','previous-week','month','previous-month','year'].map(period=>({key:`study:${subject}:${period}`,build:now=>study(subject,period,now)}))),
  {key:'wealth:assets',build:()=>assets()},
  {key:'pets:collection',build:()=>store.petLeaderboard(null,false,true)},
  {key:'pets:investment',build:()=>store.petLeaderboard(null,true,true)},
  {key:'streak',build:now=>store.streakGoals.leaderboard(null,now,true)},
  ...Object.keys(catalog).filter(c=>c.startsWith('practice/')).map(course=>({key:`practice:${course}`,build:()=>store.practiceLeaderboard(null,course,true)}))]
 function assets(){
  const rows=db.prepare(`WITH assets AS (SELECT u.id,u.name,u.image,
   COALESCE(json_extract(g.state,'$.coins'),0)+COALESCE((SELECT SUM(principal) FROM pet_bank_lots WHERE user_id=u.id),0) AS points
   FROM users u LEFT JOIN gardens g ON g.user_id=u.id WHERE u.disabled=0 AND u.role<>'admin')
   SELECT *,RANK() OVER(ORDER BY points DESC) AS rank FROM assets ORDER BY points DESC,name,id`).all()
  return {entries:rows.map(r=>({memberId:memberId(r.id),rank:r.rank,name:r.name,image:r.image?.startsWith('https://')?r.image:null,avatarFrame:store.shop.frame(r.id),points:r.points})),total:rows.length,metric:'dua-assets',period:'all'}
 }
 function board(key,userId,now=Date.now()){
  const spec=specs.find(s=>s.key===key);if(!spec)throw Error('INVALID_DAILY_BOARD')
  let snapshot
  try{snapshot=snapshots.capture(key,spec.build,now)}finally{studySource=null}
  const {value,previous,...timing}=snapshot
  const active=audience()
  let view=views.get(snapshot)
  if(!view||view.active!==active){
   const entries=dailyMovement(value.entries,previous?.entries).filter(e=>active.has(e.memberId))
   view={active,entries,byMember:new Map(entries.map(e=>[e.memberId,e]))};views.set(snapshot,view)
  }
  const viewer=memberId(userId),wealth=key==='wealth:assets',isStudy=key.startsWith('study:')
  const showDua=wealth||isStudy||key==='streak'||key==='pets:collection'
  const round=isStudy?studyRound.get(now,now):null
  const present=(entry,showDua=false)=>{
   const ownerId=showDua&&active.get(entry.memberId)
   const dua=ownerId?cafeCompanions({id:ownerId},{requireActive:false,showDefault:false}).character:undefined
   const team=round?studyTeam.get(round.id,active.get(entry.memberId))?.team:undefined
   return {...entry,isCurrentUser:entry.memberId===viewer,...(dua?{dua:{species:dua.species,outfit:dua.outfit}}:{}),...(team?{team:{key:team,name:round[team]}}:{})}
  }
  const limit=key.startsWith('study:')&&!key.includes('previous-')?100:10
  const current=view.byMember.get(viewer)
  const personal=isStudy&&active.has(viewer)?personalProgress(key,userId,now,current?.points??0):undefined
  let studyOverview
  if(key.startsWith('study:all:')&&(personal||(userId&&activeAdmin.get(userId)))){
   const weekStart=rankingPeriod('week',now).start
   const studyLeader=snapshots.capture('study:all:previous-week',at=>study('all','previous-week',at),now).value.entries.find(entry=>active.has(entry.memberId))
   const streakLeader=snapshots.capture('honors:previous-streak',()=>store.streakGoals.leaderboard(null,weekStart-1,true),now).value.entries.find(entry=>active.has(entry.memberId))
   const days=Array.from({length:14},(_,index)=>({
    date:studyDay.format(now-(13-index)*86400000),completed:false,lessons:[]
   }))
   const byDate=new Map(days.map(day=>[day.date,day]))
   for(const row of personalLessons.all(userId)){
    if(row.completed_at==null||row.completed_at<now-14*86400000||row.completed_at>now||!validLessons.has(`${row.course}:${row.lesson}`))continue
    const day=byDate.get(studyDay.format(row.completed_at))
    if(!day)continue
    const course=lessonCourses.get(row.course)
    day.lessons.push({course:row.course,lesson:row.lesson,courseTitle:course?.title??row.course,title:course?.lessons.get(row.lesson)??row.lesson})
    day.completed=true
   }
   studyOverview={xp:(personal??personalProgress(key,userId,now,0)).xp,streak:store.streakGoals.currentStreak(userId,now),days,honors:[studyLeader&&{...present(studyLeader,true),label:'Học bá'},streakLeader&&{...present(streakLeader,true),label:'Chuyên cần'}].filter(Boolean)}
  }
  const streakOverview=key==='streak'?store.streakGoals.overview(userId,now):undefined
  return {...value,...timing,streakOverview,entries:view.entries.slice(0,limit).map((entry,index)=>present(entry,showDua&&index<3)),currentUser:current?present(current,showDua):null,total:view.entries.length,...(personal?{personalProgress:personal}:{}),...(studyOverview?{studyOverview}:{}),updateFrequency:key.startsWith('pets:')?'6-hours':'30-minutes',timeZone:'Asia/Ho_Chi_Minh'}
 }
 return {board,refresh(now=Date.now()){try{for(const spec of specs)snapshots.capture(spec.key,spec.build,now)}finally{studySource=null};db.prepare('DELETE FROM ranking_snapshots WHERE slot<?').run(rankingSlot(now)-2*RANKING_INTERVAL_MS)}}
}
