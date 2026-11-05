import {readFileSync} from 'node:fs'
const catalog=JSON.parse(readFileSync(new URL('./ranking-catalog.json',import.meta.url),'utf8'))
const supported=course=>typeof course==='string'&&/^(theory|practice|certification)\//.test(course)&&Array.isArray(catalog[course])
const present=row=>row?{bookmarked:Boolean(row.bookmarked),note:row.note,revision:row.revision}:{bookmarked:false,note:'',revision:0}
export function createLessonStudy(db){
 db.exec(`CREATE TABLE IF NOT EXISTS lesson_study(
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,course TEXT NOT NULL,lesson TEXT NOT NULL,
 bookmarked INTEGER NOT NULL DEFAULT 0,note TEXT NOT NULL DEFAULT '',revision INTEGER NOT NULL DEFAULT 1,updated_at INTEGER NOT NULL,
 PRIMARY KEY(user_id,course,lesson));CREATE INDEX IF NOT EXISTS lesson_study_saved ON lesson_study(user_id,course,updated_at DESC);`)
 return {async handle({request,response,url,user,origin,json,readJson,hasAccess}){
  if(!user)return json(response,401,{error:'Hãy đăng nhập để lưu bài và ghi chú.'})
  if(!['GET','PUT'].includes(request.method))return json(response,405,{error:'Phương thức không hỗ trợ.'})
  if(request.method==='PUT'&&(request.headers.origin!==origin||(request.headers['sec-fetch-site']&&!['same-origin','none'].includes(request.headers['sec-fetch-site']))))return json(response,403,{error:'Yêu cầu không hợp lệ.'})
  let body
  try{body=request.method==='GET'?Object.fromEntries(url.searchParams):await readJson(request,65536)}catch{return json(response,400,{error:'Dữ liệu không hợp lệ.'})}
  if(!body||typeof body!=='object'||!supported(body.course))return json(response,404,{error:'Không tìm thấy lớp học.'})
  if(request.method==='GET'&&body.list==='1'){
   const page=Number(body.page??1)
   if(!Number.isSafeInteger(page)||page<1||page>100000)return json(response,400,{error:'Trang không hợp lệ.'})
   const {total}=db.prepare("SELECT COUNT(*) AS total FROM lesson_study WHERE user_id=? AND course=? AND (bookmarked=1 OR note<>'')").get(user.id,body.course)
   const items=db.prepare("SELECT course,lesson,bookmarked,note<>'' AS hasNote,updated_at AS updatedAt FROM lesson_study WHERE user_id=? AND course=? AND (bookmarked=1 OR note<>'') ORDER BY updated_at DESC,lesson LIMIT 20 OFFSET ?").all(user.id,body.course,(page-1)*20).map(row=>({...row,bookmarked:Boolean(row.bookmarked),hasNote:Boolean(row.hasNote)}))
   return json(response,200,{items,total,page,pageSize:20})
  }
  if(!catalog[body.course].includes(body.lesson))return json(response,404,{error:'Không tìm thấy bài học.'})
  const args=[user.id,body.course,body.lesson]
  if(request.method==='GET')return json(response,200,{study:present(db.prepare('SELECT * FROM lesson_study WHERE user_id=? AND course=? AND lesson=?').get(...args))})
  if(!hasAccess(body.course))return json(response,403,{error:'Bạn chưa có quyền học lớp này.'})
  if(!Number.isSafeInteger(body.revision)||body.revision<0||(body.bookmarked!==undefined&&typeof body.bookmarked!=='boolean')||(body.note!==undefined&&(typeof body.note!=='string'||body.note.length>10000))||(body.bookmarked===undefined&&body.note===undefined))return json(response,400,{error:'Ghi chú tối đa 10.000 ký tự. Hãy kiểm tra nội dung và thử lại.'})
  db.exec('BEGIN IMMEDIATE')
  try{
   const old=db.prepare('SELECT * FROM lesson_study WHERE user_id=? AND course=? AND lesson=?').get(...args)
   if((old?.revision??0)!==body.revision){db.exec('ROLLBACK');return json(response,409,{error:'Ghi chú đã thay đổi ở nơi khác. Bản nháp vẫn được giữ; tải lại bản đã lưu trước khi cập nhật.'})}
   db.prepare(`INSERT INTO lesson_study(user_id,course,lesson,bookmarked,note,revision,updated_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(user_id,course,lesson) DO UPDATE SET bookmarked=excluded.bookmarked,note=excluded.note,revision=excluded.revision,updated_at=excluded.updated_at`).run(...args,body.bookmarked===undefined?(old?.bookmarked??0):(body.bookmarked?1:0),body.note??old?.note??'',body.revision+1,Date.now())
   const study=present(db.prepare('SELECT * FROM lesson_study WHERE user_id=? AND course=? AND lesson=?').get(...args))
   db.exec('COMMIT');return json(response,200,{study})
  }catch(error){db.exec('ROLLBACK');throw error}
 }}
}
