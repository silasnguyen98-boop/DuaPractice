const release='excel-basic-open-20261115'
export function applyExcelCourseOpening(db){
 db.exec('CREATE TABLE IF NOT EXISTS course_release_updates(id TEXT PRIMARY KEY,applied_at INTEGER NOT NULL)')
 if(db.prepare('SELECT 1 FROM course_release_updates WHERE id=?').get(release))return
 db.exec('BEGIN IMMEDIATE')
 try{
  db.prepare("UPDATE theory_courses SET title=?,tag=?,level='Cơ bản',visible=1 WHERE id='excel-functions'").run('Phân tích dữ liệu trong Excel (Cơ bản)','Excel · Cơ bản')
  db.prepare("UPDATE course_policies SET mode='open',pricing='free',price_vnd=NULL WHERE course='practice/excel-functions'").run()
  db.prepare("UPDATE course_enrollments SET status='approved',reviewed_at=?,reviewed_by=NULL WHERE course='practice/excel-functions' AND status IN ('pending','rejected')").run(Date.now())
  db.prepare('INSERT INTO course_release_updates(id,applied_at) VALUES(?,?)').run(release,Date.now())
  db.exec('COMMIT')
 }catch(error){db.exec('ROLLBACK');throw error}
}
