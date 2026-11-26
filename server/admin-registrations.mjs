export const registrationStatuses=['new','responded','contacted','paid','gifted','onboarded','cancelled']
export function createAdminRegistrations(store){
 const db=store.db
 db.exec(`CREATE TABLE IF NOT EXISTS enrollment_followups(
 user_id TEXT NOT NULL,course TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'new',
 note TEXT NOT NULL DEFAULT '',paid_vnd INTEGER,version INTEGER NOT NULL DEFAULT 0,
 updated_at INTEGER,updated_by TEXT REFERENCES users(id),PRIMARY KEY(user_id,course),
 FOREIGN KEY(user_id,course) REFERENCES course_enrollments(user_id,course) ON DELETE CASCADE);
 CREATE INDEX IF NOT EXISTS enrollment_followups_status ON enrollment_followups(status);`)
 return {async handle({request,response,url,user,sessionUser,origin,json,readJson}){
  if(!user)return json(response,401,{error:'Vui lòng đăng nhập.'})
  if(user.role!=='admin')return json(response,403,{error:'Chỉ quản trị viên mới được truy cập.'})
  if(request.method==='PATCH'){
   if(request.headers.origin!==origin||(request.headers['sec-fetch-site']&&!['same-origin','none'].includes(request.headers['sec-fetch-site'])))return json(response,403,{error:'Yêu cầu không hợp lệ.'})
   let body;try{body=await readJson(request,16000)}catch{return json(response,400,{error:'Dữ liệu không hợp lệ.'})}
   const current=sessionUser();if(!current)return json(response,401,{error:'Vui lòng đăng nhập.'});if(current.role!=='admin')return json(response,403,{error:'Quyền quản trị đã thay đổi.'})
   if(!body||typeof body.userId!=='string'||typeof body.course!=='string'||!registrationStatuses.includes(body.status)||typeof body.note!=='string'||body.note.length>4000||!(body.paidVnd===null||(Number.isSafeInteger(body.paidVnd)&&body.paidVnd>=0&&body.paidVnd<=1000000000))||!Number.isSafeInteger(body.version)||body.version<0)return json(response,400,{error:'Thông tin xử lý không hợp lệ.'})
   if(!db.prepare('SELECT 1 FROM course_enrollments WHERE user_id=? AND course=?').get(body.userId,body.course))return json(response,404,{error:'Không tìm thấy đăng ký.'})
   const previous=db.prepare('SELECT version FROM enrollment_followups WHERE user_id=? AND course=?').get(body.userId,body.course)
   if((previous?.version??0)!==body.version)return json(response,409,{error:'Đăng ký vừa được người khác cập nhật. Hãy tải lại trước khi lưu.'})
   db.prepare(`INSERT INTO enrollment_followups(user_id,course,status,note,paid_vnd,version,updated_at,updated_by) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(user_id,course) DO UPDATE SET status=excluded.status,note=excluded.note,paid_vnd=excluded.paid_vnd,version=excluded.version,updated_at=excluded.updated_at,updated_by=excluded.updated_by`).run(body.userId,body.course,body.status,body.note.trim(),body.paidVnd,body.version+1,Date.now(),current.id)
   store.recordAdminEvent(current.id,'registration.updated',body.course,{userId:body.userId,status:body.status,paidVnd:body.paidVnd})
   return json(response,200,{ok:true,version:body.version+1})
  }
  if(request.method!=='GET')return json(response,405,{error:'Phương thức không được hỗ trợ.'})
  const policies=store.coursePolicies(),catalog=new Map(policies.map(c=>[c.id,c]))
  const page=Number(url.searchParams.get('page')||1),course=url.searchParams.get('course')||'',status=url.searchParams.get('status')||'',access=url.searchParams.get('access')||'',category=url.searchParams.get('category')||'all'
  if(!Number.isSafeInteger(page)||page<1||page>1000000||(course&&!catalog.has(course))||(status&&!registrationStatuses.includes(status))||!['','pending','approved','rejected'].includes(access)||!['all','online'].includes(category))return json(response,400,{error:'Bộ lọc không hợp lệ.'})
  const dates=['from','to'].map(key=>url.searchParams.get(key)||'')
  if(dates.some(d=>d&&(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(Date.parse(d))||new Date(d).toISOString().slice(0,10)!==d))||(dates[0]&&dates[1]&&dates[0]>dates[1]))return json(response,400,{error:'Khoảng ngày không hợp lệ.'})
  const from=dates[0]?Date.parse(dates[0]+'T00:00:00+07:00'):0,to=dates[1]?Date.parse(dates[1]+'T00:00:00+07:00')+86400000:8640000000000000
  const term=(url.searchParams.get('search')||'').trim().slice(0,200),search='%'+term.replace(/[\\%_]/g,v=>'\\'+v)+'%'
  const online=policies.filter(c=>c.id.startsWith('classes/')&&c.pricing==='paid').map(c=>c.id)
  const scope=`FROM course_enrollments e JOIN users u ON u.id=e.user_id LEFT JOIN enrollment_followups f ON f.user_id=e.user_id AND f.course=e.course LEFT JOIN course_referrals r ON r.user_id=e.user_id AND r.course=e.course WHERE (?='' OR e.course=?) AND (?='' OR COALESCE(f.status,'new')=?) AND (?='' OR e.status=?) AND e.enrolled_at>=? AND e.enrolled_at<? AND (u.name LIKE ? ESCAPE '\\' OR u.email LIKE ? ESCAPE '\\' OR e.zalo_phone LIKE ? ESCAPE '\\')`
  const args=[course,course,status,status,access,access,from,to,search,search,search]
  const summary=db.prepare(`SELECT COUNT(*) AS total,COALESCE(SUM(CASE WHEN e.course IN (SELECT value FROM json_each(?)) THEN 1 ELSE 0 END),0) AS online ${scope}`).get(JSON.stringify(online),...args)
  const categoryClause=category==='online'?' AND e.course IN (SELECT value FROM json_each(?))':''
  const filteredArgs=category==='online'?[...args,JSON.stringify(online)]:args
  const total=category==='online'?summary.online:summary.total
  const items=db.prepare(`SELECT e.user_id AS userId,e.course,u.name,u.email,e.zalo_phone AS phone,e.availability,e.enrolled_at AS enrolledAt,e.status AS accessStatus,r.code AS referral,COALESCE(f.status,'new') AS status,COALESCE(f.note,'') AS note,f.paid_vnd AS paidVnd,COALESCE(f.version,0) AS version ${scope}${categoryClause} ORDER BY e.enrolled_at DESC,e.user_id,e.course LIMIT 25 OFFSET ?`).all(...filteredArgs,(page-1)*25).map(row=>({...row,courseTitle:catalog.get(row.course)?.title??row.course,kind:catalog.get(row.course)?.kind??'',pricing:catalog.get(row.course)?.pricing??null}))
  return json(response,200,{items,total,summary,page,pageSize:25,courses:policies.map(({id,title})=>({id,title}))})
 }}
}
