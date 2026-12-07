import {migrationHistory} from './database-consolidation.mjs'
const release='excel-basic-open-20261115'
export function applyExcelCourseOpening(db){
 const history=migrationHistory(db,'course-release')
 db.exec('BEGIN IMMEDIATE')
 try{
  const now=Date.now()
  if(!history.record(release,now)){db.exec('COMMIT');return}
  db.prepare("UPDATE theory_courses SET title=?,tag=?,level='Cơ bản',visible=1 WHERE id='excel-functions'").run('Phân tích dữ liệu trong Excel (Cơ bản)','Excel · Cơ bản')
  db.prepare("UPDATE course_policies SET mode='open',pricing='free',price_vnd=NULL WHERE course='practice/excel-functions'").run()
  db.prepare("UPDATE course_enrollments SET status='approved',reviewed_at=?,reviewed_by=NULL WHERE course='practice/excel-functions' AND status IN ('pending','rejected')").run(now)
  db.exec('COMMIT')
 }catch(error){db.exec('ROLLBACK');throw error}
}
