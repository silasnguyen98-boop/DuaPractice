import {readFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
const courses=new Map(JSON.parse(readFileSync(new URL('./lesson-content-catalog.json',import.meta.url),'utf8')).filter(c=>c.id.startsWith('theory/')).map(c=>[c.id,{id:c.id,title:c.title,lessons:c.lessons.map(lesson=>({id:lesson.id,title:lesson.title}))}]))
const {reasons,steps}=JSON.parse(readFileSync(new URL('../src/lessonFeedbackChoices.json',import.meta.url),'utf8'))
export const feedbackTags=[...reasons,...steps]
export function createLessonFeedback(db){
 db.exec(`CREATE TABLE IF NOT EXISTS lesson_feedback(
 id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 course TEXT NOT NULL,lesson TEXT NOT NULL,stars INTEGER NOT NULL CHECK(stars BETWEEN 1 AND 5),
 comment TEXT NOT NULL DEFAULT '',tags TEXT NOT NULL DEFAULT '[]',status TEXT NOT NULL DEFAULT 'new',
 created_at INTEGER NOT NULL,updated_at INTEGER NOT NULL,reviewed_at INTEGER,reviewed_by TEXT REFERENCES users(id),notified_at INTEGER,
 UNIQUE(user_id,course,lesson));
 CREATE INDEX IF NOT EXISTS lesson_feedback_review ON lesson_feedback(status,updated_at DESC);`)
 const present=row=>row?{...row,tags:JSON.parse(row.tags),courseTitle:courses.get(row.course)?.title??row.course,lessonTitle:courses.get(row.course)?.lessons.find(l=>l.id===row.lesson)?.title??row.lesson}:null
 return {async handle({request,response,url,user,origin,json,readJson}){
  if(!user)return json(response,401,{error:'Hãy đăng nhập để gửi đánh giá.'})
  const admin=url.pathname.startsWith('/api/admin/')
  if(admin&&user.role!=='admin')return json(response,403,{error:'Chỉ admin được xem phản hồi bài học.'})
  if(!['GET','POST','PATCH'].includes(request.method))return json(response,405,{error:'Phương thức không được hỗ trợ.'})
  if(request.method!=='GET'&&request.headers.origin!==origin)return json(response,403,{error:'Yêu cầu không hợp lệ.'})
  if(admin){
   if(request.method==='GET'){
    const page=Math.max(1,Math.min(100000,Number(url.searchParams.get('page'))||1))
    if(!Number.isInteger(page))return json(response,400,{error:'Trang không hợp lệ.'})
    const status=url.searchParams.get('status')??'',course=url.searchParams.get('course')??'',low=url.searchParams.get('low')==='true',view=url.searchParams.get('view')??'feedback'
    if(!['','new','resolved'].includes(status)||!['feedback','summary','all'].includes(view))return json(response,400,{error:'Bộ lọc không hợp lệ.'})
    const from=url.searchParams.get('from')??''
    const parsedFrom=from?Date.parse(`${from}T00:00:00+07:00`):0
    if(from&&(!/^\d{4}-\d{2}-\d{2}$/.test(from)||!Number.isFinite(parsedFrom)||new Date(parsedFrom+7*3600000).toISOString().slice(0,10)!==from)){
     return json(response,400,{error:'Ngày bắt đầu không hợp lệ.'})
    }
    const actionable="(TRIM(f.comment)<>'' OR json_array_length(f.tags)>0 OR f.stars<=3)"
    const quiet="(TRIM(f.comment)='' AND json_array_length(f.tags)=0)"
    const scope="(?='' OR f.course=?) AND f.created_at>=?",scopeArgs=[course,course,parsedFrom]
    const summary=db.prepare(`SELECT COUNT(*) AS total,AVG(f.stars) AS average,
      COALESCE(SUM(CASE WHEN ${quiet} THEN 1 ELSE 0 END),0) AS ratingsOnly,
      AVG(CASE WHEN ${quiet} THEN f.stars END) AS ratingsOnlyAverage,
      COALESCE(SUM(CASE WHEN f.status='new' AND ${actionable} THEN 1 ELSE 0 END),0) AS pending,
      COALESCE(SUM(CASE WHEN f.stars<=3 THEN 1 ELSE 0 END),0) AS lowCount
      FROM lesson_feedback f WHERE ${scope}`).get(...scopeArgs)
    const distribution=db.prepare(`SELECT f.stars,COUNT(*) AS count FROM lesson_feedback f WHERE ${scope} GROUP BY f.stars ORDER BY f.stars DESC`).all(...scopeArgs)
    const where=`WHERE ${scope} AND (?='' OR f.status=?) AND (?=0 OR f.stars<=3) ${view==='all'?'':`AND ${actionable}`}`,args=[...scopeArgs,status,status,low?1:0]
    const {total,average}=db.prepare(`SELECT COUNT(*) AS total,AVG(f.stars) AS average FROM lesson_feedback f ${where}`).get(...args)
    const items=view==='summary'?[]:db.prepare(`SELECT f.id,f.course,f.lesson,f.stars,f.comment,f.tags,f.status,f.created_at AS createdAt,f.updated_at AS updatedAt,f.reviewed_at AS reviewedAt,u.name AS userName FROM lesson_feedback f JOIN users u ON u.id=f.user_id ${where} ORDER BY CASE WHEN EXISTS(SELECT 1 FROM json_each(f.tags) WHERE value='Lỗi kỹ thuật') THEN 0 ELSE 1 END,f.updated_at DESC,f.id LIMIT 20 OFFSET ?`).all(...args,(page-1)*20).map(present)
    let lessonSummaries=[],lessonTotal=0
    if(view==='summary'){
     lessonTotal=db.prepare(`SELECT COUNT(*) AS total FROM (SELECT f.course,f.lesson FROM lesson_feedback f WHERE ${scope} GROUP BY f.course,f.lesson)`).get(...scopeArgs).total
     lessonSummaries=db.prepare(`SELECT f.course,f.lesson,COUNT(*) AS count,AVG(f.stars) AS average,
       SUM(CASE WHEN f.stars<=3 THEN 1 ELSE 0 END) AS lowCount,
       SUM(CASE WHEN EXISTS (SELECT 1 FROM json_each(f.tags) WHERE value='Diễn đạt khó hiểu') THEN 1 ELSE 0 END) AS confusingCount,
       SUM(CASE WHEN ${quiet} THEN 1 ELSE 0 END) AS ratingsOnly,
       AVG(CASE WHEN ${quiet} THEN f.stars END) AS ratingsOnlyAverage
       FROM lesson_feedback f WHERE ${scope} GROUP BY f.course,f.lesson ORDER BY average ASC,count DESC,f.course,f.lesson LIMIT 20 OFFSET ?`).all(...scopeArgs,(page-1)*20).map(row=>({...row,courseTitle:courses.get(row.course)?.title??row.course,lessonTitle:courses.get(row.course)?.lessons.find(l=>l.id===row.lesson)?.title??row.lesson}))
    }
    return json(response,200,{items,total,average,summary:{...summary,distribution},lessonSummaries,lessonTotal,page,pageSize:20,courses:[...courses.values()].map(c=>({id:c.id,title:c.title}))})
   }
   if(request.method!=='PATCH')return json(response,405,{error:'Phương thức không được hỗ trợ.'})
   const body=await readJson(request,4096)
   if(!body||typeof body!=='object'||Array.isArray(body))return json(response,400,{error:'Dữ liệu không hợp lệ.'})
   if(typeof body.id!=='string'||!['new','resolved'].includes(body.status))return json(response,400,{error:'Trạng thái không hợp lệ.'})
   const result=db.prepare('UPDATE lesson_feedback SET status=?,reviewed_at=?,reviewed_by=? WHERE id=?').run(body.status,body.status==='resolved'?Date.now():null,body.status==='resolved'?user.id:null,body.id)
   return result.changes?json(response,200,{ok:true}):json(response,404,{error:'Không tìm thấy phản hồi.'})
  }
  const body=request.method==='GET'?Object.fromEntries(url.searchParams):await readJson(request,16384)
  if(!body||typeof body!=='object'||Array.isArray(body))return json(response,400,{error:'Dữ liệu không hợp lệ.'})
  const lesson=courses.get(body.course)?.lessons.find(l=>l.id===body.lesson)
  if(!lesson)return json(response,404,{error:'Không tìm thấy bài tự học.'})
  const old=db.prepare('SELECT * FROM lesson_feedback WHERE user_id=? AND course=? AND lesson=?').get(user.id,body.course,body.lesson)
  if(request.method==='GET')return json(response,200,{feedback:old?{stars:old.stars,comment:old.comment,tags:JSON.parse(old.tags)}:null})
  if(request.method!=='POST')return json(response,405,{error:'Phương thức không được hỗ trợ.'})
  if(!Number.isInteger(body.stars)||body.stars<1||body.stars>5||typeof body.comment!=='string'||body.comment.length>2000||!Array.isArray(body.tags)||body.tags.some(tag=>!feedbackTags.includes(tag))||new Set(body.tags.filter(tag=>steps.includes(tag))).size>1)return json(response,400,{error:'Chọn từ 1 đến 5 sao; góp ý tối đa 2.000 ký tự.'})
  if(!db.prepare('SELECT 1 FROM learning_progress WHERE user_id=? AND course=? AND lesson=? AND completed=1').get(user.id,body.course,body.lesson))return json(response,409,{error:'Tiến độ hoàn thành chưa đồng bộ. Bạn chờ một chút rồi gửi lại nhé.'})
  const comment=body.comment.trim(),tags=body.stars<=3?[...new Set(body.tags)]:[],time=Date.now(),id=old?.id??randomUUID()
  if(old&&old.stars===body.stars&&old.comment===comment&&old.tags===JSON.stringify(tags))return json(response,200,{ok:true})
  db.exec('BEGIN IMMEDIATE')
  try{
   db.prepare(`INSERT INTO lesson_feedback(id,user_id,course,lesson,stars,comment,tags,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(user_id,course,lesson) DO UPDATE SET stars=excluded.stars,comment=excluded.comment,tags=excluded.tags,status='new',updated_at=excluded.updated_at,reviewed_at=NULL,reviewed_by=NULL`).run(id,user.id,body.course,body.lesson,body.stars,comment,JSON.stringify(tags),time,time)
   if(!old?.notified_at&&(comment||tags.includes('Lỗi kỹ thuật'))){
    const published=db.prepare("UPDATE app_clocks SET value=MAX(value+1,?) WHERE name='notification' RETURNING value").get(time).value
    db.prepare(`INSERT INTO notifications(id,title,body,link,cta_label,audience,published_at,created_at,updated_at) VALUES(?,?,?,?,?,'admin',?,?,?)`).run(randomUUID(),'Phản hồi bài học cần xem',`Bài “${lesson.title}” có góp ý mới (${body.stars}/5 sao).`,'/admin?tab=lesson-feedback','Xem phản hồi',published,time,time)
    db.prepare('UPDATE lesson_feedback SET notified_at=? WHERE id=?').run(time,id)
   }
   db.exec('COMMIT');return json(response,200,{ok:true})
  }catch(error){db.exec('ROLLBACK');throw error}
 }}
}
