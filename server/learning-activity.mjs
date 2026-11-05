export function createLearningActivity(db,courseInfo,lessons){
 db.exec(`CREATE TABLE IF NOT EXISTS learning_activity(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,course TEXT NOT NULL,kind TEXT NOT NULL CHECK(kind IN ('enrolled','completed')),created_at INTEGER NOT NULL,UNIQUE(user_id,course,kind));CREATE INDEX IF NOT EXISTS learning_activity_recent ON learning_activity(created_at)`)
 function record(userId,course,kind,now=Date.now()){
  if(!courseInfo(course))return
  db.prepare('INSERT OR IGNORE INTO learning_activity(user_id,course,kind,created_at) VALUES(?,?,?,?)').run(userId,course,kind,now)
 }
 return {
  enrolled:(userId,course)=>record(userId,course,'enrolled'),
  completed(userId,course){
   const required=lessons[course]
   if(!required?.length)return
   const done=new Set(db.prepare('SELECT lesson FROM learning_progress WHERE user_id=? AND course=? AND completed=1').all(userId,course).map(r=>r.lesson))
   if(required.every(lesson=>done.has(lesson)))record(userId,course,'completed')
  },
  list(after=null,now=Date.now()){
   const cursor=db.prepare('SELECT COALESCE(MAX(id),0) AS id FROM learning_activity').get().id
   const rows=db.prepare(`SELECT a.id,a.user_id,a.course,a.kind,a.created_at,u.name,u.image FROM learning_activity a JOIN users u ON u.id=a.user_id WHERE a.id>? AND a.id<=? AND a.created_at>=? AND u.disabled=0 ORDER BY a.id DESC LIMIT 10`).all(after??0,cursor,now-10*60000).reverse()
   return {events:rows.flatMap(row=>{
    const info=courseInfo(row.course);if(!info)return []
    return [{id:row.id,kind:row.kind,name:row.name&&!row.name.includes('@')?row.name:'Một bạn học',image:row.image?.startsWith('https://')?row.image:null,courseTitle:info.title,href:info.path,createdAt:row.created_at}]
   }),cursor,serverTime:now}
  },
 }
}
