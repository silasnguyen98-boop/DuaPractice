import {readFileSync} from 'node:fs'
import {isAdminOnlyCourse,isUpcomingDomainCourse} from './admin-only-courses.mjs'
const defaults=JSON.parse(readFileSync(new URL('./learning-path-defaults.json',import.meta.url),'utf8'))
const slug=/^[a-z0-9][a-z0-9-]{0,63}$/
const family={study:'theory/',practice:'practice/',certificate:'certification/'}
function fail(status,message){throw Object.assign(Error(message),{status})}
function text(value,max,required=true){if(typeof value!=='string'||value.length>max||required&&!value.trim())fail(400,'Tên và mô tả chưa hợp lệ.');return value.trim()}
export function createLearningPaths(store){
 const db=store.db
 db.exec(`CREATE TABLE IF NOT EXISTS learning_paths(id TEXT PRIMARY KEY,definition TEXT NOT NULL,revision INTEGER NOT NULL,updated_at INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS learning_path_migrations(id TEXT PRIMARY KEY);`)
 if(!db.prepare('SELECT 1 FROM learning_path_migrations WHERE id=?').get('initial-v1')){
  db.exec('BEGIN IMMEDIATE')
  try{for(const path of defaults)db.prepare('INSERT OR IGNORE INTO learning_paths VALUES(?,?,1,?)').run(path.id,JSON.stringify(path),Date.now());db.prepare('INSERT INTO learning_path_migrations VALUES(?)').run('initial-v1');db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}
 }
 const role=user=>user?db.prepare('SELECT role,disabled FROM users WHERE id=?').get(user.id):null
 const requireAdmin=user=>{const actor=role(user);if(actor?.role!=='admin'||actor.disabled)fail(403,'Chỉ quản trị viên được sửa lộ trình.')}
 const read=row=>({...JSON.parse(row.definition),revision:row.revision,updatedAt:row.updated_at})
 const all=()=>db.prepare('SELECT * FROM learning_paths').all().map(read).sort((a,b)=>a.sortOrder-b.sortOrder||a.id.localeCompare(b.id))
 const resources=()=>{
  const cards=[...store.theoryCourses(),...store.practiceCourses()].filter(c=>!['cases','practice'].includes(c.group??''))
  return store.coursePolicies().flatMap(c=>{const kind=Object.keys(family).find(k=>c.id.startsWith(family[k]));if(!kind)return [];const matches=cards.filter(card=>card.course===c.id);return [{id:c.id,title:c.title,kind,path:c.path,visible:!matches.length||matches.some(card=>card.visible)}]})
 }
 function validate(body){
  if(!body||typeof body!=='object'||!slug.test(body.id??''))fail(400,'Mã lộ trình chỉ gồm chữ thường, số và dấu gạch ngang (tối đa 64 ký tự).')
  if(typeof body.enabled!=='boolean'||!Number.isSafeInteger(body.sortOrder)||body.sortOrder<0||body.sortOrder>10000||!Array.isArray(body.levels)||body.levels.length<1||body.levels.length>20)fail(400,'Lộ trình cần từ 1 đến 20 level và thứ tự hợp lệ.')
  const known=new Map(resources().map(r=>[r.id,r])),ids=new Set(),usedCourses=new Set();let count=0
  const unique=id=>{if(typeof id!=='string'||!slug.test(id)||ids.has(id))fail(400,'Mã level và ô học cần hợp lệ và không trùng.');ids.add(id);return id}
  const levels=body.levels.map(level=>{
   if(!level||!Array.isArray(level.nodes)||level.nodes.length<1||level.nodes.length>12)fail(400,'Mỗi level cần từ 1 đến 12 ô học.')
   const id=unique(level.id)
   const nodes=level.nodes.map(node=>{
    if(!node||!known.has(node.course)||known.get(node.course).kind!==node.kind)fail(400,'Chọn lớp có sẵn đúng loại Tự học, Thực hành hoặc Chứng chỉ.')
    if(usedCourses.has(node.course))fail(400,'Một lớp chỉ được xuất hiện một lần trong cùng lộ trình.')
    usedCourses.add(node.course);if(++count>80)fail(400,'Mỗi lộ trình tối đa 80 ô học.')
    return {id:unique(node.id),kind:node.kind,course:node.course}
   })
   return {id,title:text(level.title,100),description:text(level.description??'',500,false),nodes}
  })
  return {id:body.id,name:text(body.name,50),title:text(body.title,140),description:text(body.description??'',1000,false),enabled:body.enabled,sortOrder:body.sortOrder,levels}
 }
 const service={
  list(user){
   const viewer=role(user),admin=viewer?.role==='admin'&&!viewer.disabled
   const allowed=new Set(resources().filter(r=>r.visible&&(admin||!isAdminOnlyCourse(r.id)&&!isUpcomingDomainCourse(r.id))).map(r=>r.id))
   return {paths:all().filter(p=>p.enabled).flatMap(p=>{const levels=p.levels.flatMap(l=>{const nodes=l.nodes.filter(n=>allowed.has(n.course));return nodes.length?[{...l,nodes}]:[]});if(!levels.length)return [];const courses=[...new Set(levels.flatMap(l=>l.nodes.map(n=>n.course)))];const participantCount=db.prepare(`SELECT COUNT(DISTINCT e.user_id) AS n FROM course_enrollments e JOIN users u ON u.id=e.user_id WHERE e.status='approved' AND u.disabled=0 AND u.role!='admin' AND e.course IN (${courses.map(()=>'?').join(',')})`).get(...courses).n;const participantAvatars=db.prepare(`SELECT u.image,MAX(e.enrolled_at) AS latest FROM course_enrollments e JOIN users u ON u.id=e.user_id WHERE e.status='approved' AND u.disabled=0 AND u.role!='admin' AND u.image LIKE 'https://%' AND e.course IN (${courses.map(()=>'?').join(',')}) GROUP BY u.id ORDER BY latest DESC,u.id`).all(...courses).flatMap(row=>{try{const url=new URL(row.image);return url.protocol==='https:'&&!url.username&&!url.password?[url.href]:[]}catch{return []}}).slice(0,3);return [{...p,levels,participantCount,participantAvatars}]})}
  },
  admin(user){requireAdmin(user);return {paths:all(),resources:resources()}},
  save(user,id,body,create=false){
   requireAdmin(user)
   const definition=validate({...body,id});if(!Number.isSafeInteger(body.expectedRevision)||body.expectedRevision<0)fail(400,'Thiếu phiên bản lộ trình. Vui lòng tải lại.')
   db.exec('BEGIN IMMEDIATE')
   try{
    requireAdmin(user)
    const old=db.prepare('SELECT * FROM learning_paths WHERE id=?').get(id)
    if(create&&old)fail(409,'Mã lộ trình đã tồn tại.');if(!create&&!old)fail(404,'Không tìm thấy lộ trình.')
    if((old?.revision??0)!==body.expectedRevision)fail(409,'Lộ trình đã được sửa ở nơi khác. Tải lại trước khi lưu để tránh ghi đè.')
    if(create&&db.prepare('SELECT COUNT(*) n FROM learning_paths').get().n>=100)fail(400,'Tối đa 100 lộ trình.')
    const now=Date.now(),revision=(old?.revision??0)+1
    db.prepare('INSERT INTO learning_paths VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET definition=excluded.definition,revision=excluded.revision,updated_at=excluded.updated_at').run(id,JSON.stringify(definition),revision,now)
    db.prepare('INSERT INTO admin_events(actor_id,action,target,detail,created_at) VALUES(?,?,?,?,?)').run(user.id,create?'learning-path.create':'learning-path.update',id,JSON.stringify({before:old?read(old):null,after:definition,revision}),now)
    db.exec('COMMIT');return {...definition,revision,updatedAt:now}
   }catch(e){db.exec('ROLLBACK');throw e}
  },
  remove(user,id,revision){
   requireAdmin(user);db.exec('BEGIN IMMEDIATE')
   try{requireAdmin(user);const old=db.prepare('SELECT * FROM learning_paths WHERE id=?').get(id);if(!old)fail(404,'Không tìm thấy lộ trình.');if(!Number.isSafeInteger(revision)||old.revision!==revision)fail(409,'Lộ trình đã thay đổi. Tải lại trước khi xóa.');db.prepare('DELETE FROM learning_paths WHERE id=?').run(id);db.prepare('INSERT INTO admin_events(actor_id,action,target,detail,created_at) VALUES(?,?,?,?,?)').run(user.id,'learning-path.delete',id,JSON.stringify({before:read(old)}),Date.now());db.exec('COMMIT');return {ok:true}}catch(e){db.exec('ROLLBACK');throw e}
  },
  async handle({request,response,url,user,origin,json,readJson}){
   const publicPath=url.pathname==='/api/learning/paths',adminPath=url.pathname==='/api/admin/learning-paths',match=/^\/api\/admin\/learning-paths\/([a-z0-9-]{1,64})$/.exec(url.pathname)
   if(publicPath)return json(response,request.method==='GET'?200:405,request.method==='GET'?service.list(user):{error:'Phương thức không hợp lệ.'})
   if(!adminPath&&!match)return json(response,404,{error:'Không tìm thấy lộ trình.'})
   if(!user)return json(response,401,{error:'Vui lòng đăng nhập.'})
   try{
    requireAdmin(user)
    if(adminPath&&request.method==='GET')return json(response,200,service.admin(user))
    if(!(adminPath&&request.method==='POST')&&!(match&&['PUT','DELETE'].includes(request.method)))return json(response,405,{error:'Phương thức không hợp lệ.'})
    if(request.headers.origin!==origin||!['same-origin','none',undefined].includes(request.headers['sec-fetch-site']))return json(response,403,{error:'Yêu cầu không hợp lệ.'})
    let body;try{body=await readJson(request,100000)}catch{return json(response,400,{error:'Dữ liệu không hợp lệ hoặc quá lớn.'})}
    if(request.method==='DELETE')return json(response,200,service.remove(user,match[1],body?.expectedRevision))
    return json(response,200,{path:service.save(user,match?.[1]??body?.id,body,request.method==='POST')})
   }catch(e){if(e.status)return json(response,e.status,{error:e.message});throw e}
  }
 }
 return service
}
