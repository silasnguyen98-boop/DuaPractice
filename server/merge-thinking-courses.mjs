import {readFileSync} from 'node:fs'
export const thinkingMerge=JSON.parse(readFileSync(new URL('./thinking-course-merge.json',import.meta.url),'utf8'))
export function mergeThinkingCourses(db,now=Date.now()){
 const {id,source,target,mapping,title}=thinkingMerge
 db.exec('CREATE TABLE IF NOT EXISTS course_merge_migrations(id TEXT PRIMARY KEY,applied_at INTEGER NOT NULL,summary TEXT NOT NULL);CREATE TABLE IF NOT EXISTS course_merge_archive(migration TEXT NOT NULL,table_name TEXT NOT NULL,row_number INTEGER NOT NULL,payload TEXT NOT NULL,PRIMARY KEY(migration,table_name,row_number))')
 const exists=table=>Boolean(db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(table))
 db.exec('BEGIN IMMEDIATE')
 try{
  if(db.prepare('SELECT 1 FROM course_merge_migrations WHERE id=?').get(id)){db.exec('COMMIT');return {alreadyApplied:true}}
  const tables=['learning_progress','course_enrollments','course_policies','learning_activity','lesson_content_edits','promo_course_grants','promo_codes','course_referrals','course_referral_links','garden_rewards','garden_study_presence','theory_courses']
  const save=db.prepare('INSERT INTO course_merge_archive VALUES(?,?,?,?)')
  for(const table of tables){
   if(!exists(table))continue
   const where=table==='theory_courses'?"id IN ('mindset','data-driven')":table==='garden_rewards'?"event LIKE '%theory/data-mindset%' OR event LIKE '%theory/data-driven:%' OR event='course:theory/data-driven'":table==='promo_codes'?"course_id IN (?,?)":"course IN (?,?)"
   const rows=table==='theory_courses'||table==='garden_rewards'?db.prepare(`SELECT * FROM ${table} WHERE ${where}`).all():db.prepare(`SELECT * FROM ${table} WHERE ${where}`).all(source,target)
   rows.forEach((row,i)=>save.run(id,table,i,JSON.stringify(row)))
  }
  const rows=db.prepare('SELECT * FROM learning_progress WHERE course IN (?,?)').all(source,target),merged=new Map()
  for(const row of rows){
   const lesson=mapping[row.course]?.[row.lesson]
   if(!lesson)continue
   const key=JSON.stringify([row.user_id,lesson]),old=merged.get(key)
   if(!old)merged.set(key,{...row,course:target,lesson,codeUpdatedAt:row.code!==null?row.updated_at:-1})
   else{
    if(row.code!==null&&row.updated_at>old.codeUpdatedAt){old.code=row.code;old.codeUpdatedAt=row.updated_at}
    old.updated_at=Math.max(old.updated_at,row.updated_at);old.completed=Math.max(old.completed,row.completed)
    const times=[old.completed_at,row.completed_at].filter(t=>t!==null&&t!==undefined)
    old.completed_at=times.length?Math.min(...times):null
   }
  }
  for(const row of rows)if(mapping[row.course]?.[row.lesson])db.prepare('DELETE FROM learning_progress WHERE user_id=? AND course=? AND lesson=?').run(row.user_id,row.course,row.lesson)
  const insertProgress=db.prepare('INSERT INTO learning_progress(user_id,course,lesson,code,completed,updated_at,completed_at) VALUES(?,?,?,?,?,?,?)')
  for(const row of merged.values())insertProgress.run(row.user_id,target,row.lesson,row.code,row.completed,row.updated_at,row.completed_at??(row.completed?row.updated_at:null))
  const enrollments=db.prepare('SELECT * FROM course_enrollments WHERE course IN (?,?)').all(source,target),byUser=new Map(),rank={rejected:0,pending:1,approved:2}
  for(const row of enrollments){
   const old=byUser.get(row.user_id)
   if(!old)byUser.set(row.user_id,{...row})
   else{
    old.enrolled_at=Math.min(old.enrolled_at,row.enrolled_at)
    if(rank[row.status]>rank[old.status]){old.status=row.status;old.reviewed_at=row.reviewed_at;old.reviewed_by=row.reviewed_by}
    old.zalo_phone=old.zalo_phone||row.zalo_phone;old.availability=old.availability||row.availability
   }
  }
  for(const row of merged.values())if(!byUser.has(row.user_id))byUser.set(row.user_id,{user_id:row.user_id,enrolled_at:row.updated_at,status:'approved'})
  db.prepare('DELETE FROM course_enrollments WHERE course IN (?,?)').run(source,target)
  const enroll=db.prepare('INSERT INTO course_enrollments(user_id,course,enrolled_at,status,reviewed_at,reviewed_by,zalo_phone,availability) VALUES(?,?,?,?,?,?,?,?)')
  for(const row of byUser.values())enroll.run(row.user_id,target,row.enrolled_at,row.status,row.reviewed_at??null,row.reviewed_by??null,row.zalo_phone??null,row.availability??null)
  // Existing free access wins over the former approval-only course.
  db.prepare("UPDATE course_policies SET mode='open',pricing='free',price_vnd=NULL WHERE course=?").run(target)
  db.prepare('DELETE FROM course_policies WHERE course=?').run(source)
  db.prepare("UPDATE theory_courses SET visible=0 WHERE id='mindset'").run()
  db.prepare("UPDATE theory_courses SET title=?,description=?,tag=? WHERE id='data-driven'").run(title,'Tư duy dữ liệu từ đặt câu hỏi, đọc chỉ số đến kiểm tra nguyên nhân và ra quyết định có căn cứ.','Tư duy dữ liệu')
  if(exists('promo_course_grants')){
   for(const row of db.prepare('SELECT * FROM promo_course_grants WHERE course=?').all(source))db.prepare('INSERT INTO promo_course_grants(user_id,course,expires_at,granted_at) VALUES(?,?,?,?) ON CONFLICT(user_id,course) DO UPDATE SET expires_at=MAX(expires_at,excluded.expires_at),granted_at=MIN(granted_at,excluded.granted_at)').run(row.user_id,target,row.expires_at,row.granted_at)
   db.prepare('DELETE FROM promo_course_grants WHERE course=?').run(source)
  }
  if(exists('promo_codes'))db.prepare('UPDATE promo_codes SET course_id=? WHERE course_id=?').run(target,source)
  if(exists('course_referrals')){
   for(const row of db.prepare('SELECT * FROM course_referrals WHERE course=? ORDER BY created_at').all(source))db.prepare('INSERT INTO course_referrals(user_id,course,code,created_at) VALUES(?,?,?,?) ON CONFLICT(user_id,course) DO UPDATE SET code=CASE WHEN excluded.created_at<created_at THEN excluded.code ELSE code END,created_at=MIN(created_at,excluded.created_at)').run(row.user_id,target,row.code,row.created_at)
   db.prepare('DELETE FROM course_referrals WHERE course=?').run(source)
  }
  // Retain legacy referral links so their codes still resolve after URL redirects.
  if(exists('lesson_content_edits'))for(const row of db.prepare('SELECT * FROM lesson_content_edits WHERE course=?').all(source)){
   if(mapping[source][row.lesson]===row.lesson)db.prepare('INSERT OR IGNORE INTO lesson_content_edits(course,lesson,changes,revision,updated_at,updated_by) VALUES(?,?,?,?,?,?)').run(target,row.lesson,row.changes,row.revision,row.updated_at,row.updated_by)
  }
  if(exists('garden_rewards')){
   for(const [course,lessons] of Object.entries(mapping))for(const [lesson,to] of Object.entries(lessons))db.prepare('INSERT OR IGNORE INTO garden_rewards(user_id,event,created_at) SELECT user_id,?,created_at FROM garden_rewards WHERE event=?').run(`lesson:${target}:${to}`,`lesson:${course}:${lesson}`)
   db.prepare('INSERT OR IGNORE INTO garden_rewards(user_id,event,created_at) SELECT user_id,?,created_at FROM garden_rewards WHERE event=?').run(`course:${target}`,`course:${source}`)
  }
  if(exists('garden_study_presence'))db.prepare('UPDATE garden_study_presence SET course=? WHERE course=?').run(target,source)
  if(exists('learning_activity')){
   for(const row of db.prepare('SELECT * FROM learning_activity WHERE course=?').all(source)){
    if(row.kind==='completed')continue
    db.prepare('INSERT INTO learning_activity(user_id,course,kind,created_at) VALUES(?,?,?,?) ON CONFLICT(user_id,course,kind) DO UPDATE SET created_at=MIN(created_at,excluded.created_at)').run(row.user_id,target,row.kind,row.created_at)
   }
   db.prepare('DELETE FROM learning_activity WHERE course=?').run(source)
   const total=new Set(Object.values(mapping).flatMap(m=>Object.values(m))).size
   db.prepare("DELETE FROM learning_activity WHERE course=? AND kind='completed' AND (SELECT COUNT(*) FROM learning_progress p WHERE p.user_id=learning_activity.user_id AND p.course=? AND p.completed=1)<?").run(target,target,total)
  }
  const summary={enrollments:enrollments.length,learners:byUser.size,progressBefore:rows.filter(r=>mapping[r.course]?.[r.lesson]).length,progressAfter:merged.size}
  db.prepare('INSERT INTO course_merge_migrations VALUES(?,?,?)').run(id,now,JSON.stringify(summary))
  db.exec('COMMIT');return summary
 }catch(error){db.exec('ROLLBACK');throw error}
}
