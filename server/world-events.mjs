import {randomUUID} from 'node:crypto'
import {missionStartsAt,missionEndsAt,missionNewRoundAt} from './community-missions.mjs'
import survey from './feedback-survey.json' with {type:'json'}
const templates=['booth','threads','battle','ranking']
export function eventInput(body,existing){
 const template=body.template===undefined?existing?.template??'booth':body.template
 const actionLabel=body.actionLabel===undefined?existing?.action_label??'':body.actionLabel
 const showOnMap=body.showOnMap===undefined?(existing?Boolean(existing.show_on_map):true):body.showOnMap
 if(!templates.includes(template)||typeof showOnMap!=='boolean'||typeof actionLabel!=='string'||actionLabel.trim().length>35)throw Error('Mẫu thẻ, hiển thị bản đồ hoặc tên nút không hợp lệ.')
 const title=typeof body.title==='string'?body.title.trim():'',description=typeof body.description==='string'?body.description.trim():''
 if(!title||title.length>70||description.length>180)throw Error('Tên tối đa 70 ký tự, mô tả tối đa 180 ký tự.')
 const href=typeof body.href==='string'?body.href.trim():''
 if(!href||href.length>1000||/[\\\s\u0000-\u001f]/.test(href))throw Error('Đường dẫn không hợp lệ.')
 const url=new URL(href,'https://duaedu.net')
 if((!href.startsWith('/')&&!href.startsWith('https://'))||href.startsWith('//')||url.protocol!=='https:'||url.username||url.password)throw Error('Dùng đường dẫn /trang hoặc link https:// hợp lệ.')
 const startsAt=body.startsAt,endsAt=body.endsAt
 if(!Number.isSafeInteger(startsAt)||!Number.isSafeInteger(endsAt)||startsAt<0||startsAt>8640000000000000||(endsAt!==0&&(endsAt<=startsAt||endsAt>8640000000000000)))throw Error('Ngày kết thúc phải sau ngày bắt đầu.')
 if(!['gift','festival','study'].includes(body.theme)||typeof body.enabled!=='boolean')throw Error('Trang trí hoặc trạng thái không hợp lệ.')
 return {title,description,href,startsAt,endsAt,theme:body.theme,enabled:body.enabled,template,showOnMap,actionLabel:actionLabel.trim()}
}
export function createWorldEvents(db){
 db.exec(`CREATE TABLE IF NOT EXISTS world_events(id TEXT PRIMARY KEY,title TEXT NOT NULL,description TEXT NOT NULL,href TEXT NOT NULL,starts_at INTEGER NOT NULL,ends_at INTEGER NOT NULL,theme TEXT NOT NULL,enabled INTEGER NOT NULL,updated_at INTEGER NOT NULL)`)
 db.exec('BEGIN IMMEDIATE')
 try{
  const columns=new Set(db.prepare('PRAGMA table_info(world_events)').all().map(column=>column.name))
  if(!columns.has('template')){
   db.exec("ALTER TABLE world_events ADD COLUMN template TEXT NOT NULL DEFAULT 'booth' CHECK(template IN ('booth','threads','battle','ranking'))")
   db.prepare("UPDATE world_events SET template='threads' WHERE id='threads-sharing-2026'").run()
  }
  if(!columns.has('action_label'))db.exec("ALTER TABLE world_events ADD COLUMN action_label TEXT NOT NULL DEFAULT ''")
  if(!columns.has('show_on_map'))db.exec('ALTER TABLE world_events ADD COLUMN show_on_map INTEGER NOT NULL DEFAULT 1 CHECK(show_on_map IN (0,1))')
  db.exec('COMMIT')
 }catch(error){db.exec('ROLLBACK');throw error}
 const write=db.prepare('INSERT INTO world_events(id,title,description,href,starts_at,ends_at,theme,enabled,updated_at,template,action_label,show_on_map) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)')
 const seed=db.prepare('INSERT OR IGNORE INTO world_events(id,title,description,href,starts_at,ends_at,theme,enabled,updated_at,template,show_on_map) VALUES(?,?,?,?,?,?,?,?,?,?,?)')
 const now=Date.now()
 seed.run('team-battle-board','Đấu đội Dưa & Dừa','Chọn đội, tích XP qua bài học và cùng đồng đội tranh phần thưởng.','/team-battle',missionStartsAt,0,'festival',1,now,'battle',0)
 seed.run('ranking-weekly-board','Đường đua hằng tuần','Dẫn đầu Top chăm học hoặc Top Tài Phiệt để nhận khung vinh danh trong 30 ngày.','/leaderboard',missionStartsAt,0,'study',1,now,'ranking',0)
 seed.run('threads-sharing-2026','Chia sẻ · Nhận Plus','Chia sẻ trải nghiệm DUA Edu trên Threads · Bài được duyệt nhận Plus 30 ngày.','/community/missions',missionStartsAt,missionEndsAt,'gift',1,now,'threads',1)
 seed.run('feedback-experience-2026','Feedback · Nhận Plus','Điền form nhận Plus 14 ngày. Góp ý chi tiết, hữu ích được tặng thêm 16 ngày.','/community/feedback',missionEndsAt,now>=missionNewRoundAt?missionNewRoundAt:0,'gift',1,now,'booth',Number(now<missionNewRoundAt))
 db.exec('CREATE TABLE IF NOT EXISTS world_event_releases(id TEXT PRIMARY KEY)')
 if(now>=missionNewRoundAt){
  db.exec('BEGIN IMMEDIATE')
  try{
   const markRelease=db.prepare('INSERT OR IGNORE INTO world_event_releases VALUES(?)')
   if(markRelease.run('threads-100-20261116').changes){
    db.prepare('UPDATE world_events SET ends_at=?,show_on_map=0,updated_at=? WHERE id=?').run(missionNewRoundAt,now,'feedback-experience-2026')
    db.prepare('UPDATE world_events SET title=?,description=?,href=?,starts_at=?,ends_at=0,enabled=1,updated_at=? WHERE id=?').run('Threads · 100 suất Plus','Chia sẻ trải nghiệm trên Threads · 100 suất mới, mỗi bạn nhận 30 ngày Plus sau duyệt.','/missions?tab=events&mission=threads',missionNewRoundAt,now,'threads-sharing-2026')
   }
   if(markRelease.run('feedback-event-archive').changes){
    // A previous release hid this booth automatically. Preserve later admin edits.
    db.prepare(`UPDATE world_events SET enabled=1,show_on_map=0
      WHERE id='feedback-experience-2026' AND ends_at=? AND enabled=0
      AND NOT EXISTS (
       SELECT 1 FROM admin_events WHERE action='world-event.update'
       AND target=world_events.id AND created_at>=world_events.updated_at
      )`).run(missionNewRoundAt)
   }
   if(markRelease.run('feedback-survey-gift-reopening-20261201').changes){
    db.prepare(`UPDATE world_events SET title=?,description=?,href=?,starts_at=?,ends_at=0,enabled=1,
      show_on_map=1,action_label='Điền form',updated_at=? WHERE id=?`).run(survey.title,survey.description,survey.path,now,now,survey.id)
   }
   db.exec('COMMIT')
  }catch(error){db.exec('ROLLBACK');throw error}
 }
 const present=r=>({id:r.id,title:r.title,description:r.description,href:r.href,startsAt:r.starts_at,endsAt:r.ends_at,theme:r.theme,enabled:Boolean(r.enabled),template:r.template,actionLabel:r.action_label,showOnMap:Boolean(r.show_on_map),updatedAt:r.updated_at})
 return {
 list(admin=false,now=Date.now(),board=false){
  const events=admin||board
   ? db.prepare(`SELECT * FROM world_events ${admin?'':'WHERE enabled=1'} ORDER BY starts_at,id`).all()
   : db.prepare('SELECT * FROM world_events WHERE enabled=1 AND show_on_map=1 AND (ends_at=0 OR ends_at>?) ORDER BY starts_at,id').all(now)
  return {events:events.map(present),serverTime:now}
 },
 save(actorId,id,body){
  db.exec('BEGIN IMMEDIATE')
  try{
   const actor=db.prepare('SELECT role,disabled FROM users WHERE id=?').get(actorId)
   if(!actor||actor.role!=='admin'||actor.disabled)throw Error('ADMIN_REQUIRED')
   const existing=id?db.prepare('SELECT * FROM world_events WHERE id=?').get(id):undefined
   if(id&&!existing)throw Error('NOT_FOUND')
   const v=eventInput(body,existing),now=Date.now(),eventId=id||randomUUID()
   if(id)db.prepare('UPDATE world_events SET title=?,description=?,href=?,starts_at=?,ends_at=?,theme=?,enabled=?,updated_at=?,template=?,action_label=?,show_on_map=? WHERE id=?').run(v.title,v.description,v.href,v.startsAt,v.endsAt,v.theme,Number(v.enabled),now,v.template,v.actionLabel,Number(v.showOnMap),id)
   else write.run(eventId,v.title,v.description,v.href,v.startsAt,v.endsAt,v.theme,Number(v.enabled),now,v.template,v.actionLabel,Number(v.showOnMap))
   db.prepare('INSERT INTO admin_events(actor_id,action,target,detail,created_at) VALUES(?,?,?,?,?)').run(actorId,id?'world-event.update':'world-event.create',eventId,JSON.stringify({title:v.title,visible:v.enabled}),now)
   db.exec('COMMIT')
  }catch(error){db.exec('ROLLBACK');throw error}
  return this.list(true)
 }
 }
}
export async function handleWorldEvents({request,response,url,user,store,origin,json,readJson}){
 const publicPath=url.pathname==='/api/world/events',adminPath=url.pathname==='/api/admin/world-events',match=url.pathname.match(/^\/api\/admin\/world-events\/([a-zA-Z0-9-]+)$/)
 if(!publicPath&&!adminPath&&!match)return false
 const reply=(code,data)=>{json(response,code,data);return true}
 if(publicPath)return request.method==='GET'?reply(200,store.worldEvents.list(false,Date.now(),url.searchParams.get('surface')==='board')):reply(405,{error:'Phương thức không hợp lệ.'})
 if(!user)return reply(401,{error:'Vui lòng đăng nhập.'})
 if(user.role!=='admin')return reply(403,{error:'Chỉ quản trị viên được quản lý sự kiện.'})
 if(adminPath&&request.method==='GET')return reply(200,store.worldEvents.list(true))
 if(!(adminPath&&request.method==='POST')&&!(match&&request.method==='PATCH'))return reply(405,{error:'Phương thức không hợp lệ.'})
 if(request.headers.origin!==origin||!['same-origin','none',undefined].includes(request.headers['sec-fetch-site']))return reply(403,{error:'Yêu cầu không hợp lệ.'})
 let body;try{body=await readJson(request,4000)}catch{return reply(400,{error:'Dữ liệu không hợp lệ.'})}
 try{return reply(200,store.worldEvents.save(user.id,match?.[1],body))}catch(e){if(e.message==='ADMIN_REQUIRED')return reply(403,{error:'Quyền quản trị đã thay đổi.'});if(e.message==='NOT_FOUND')return reply(404,{error:'Không tìm thấy sự kiện.'});if(e instanceof TypeError)return reply(400,{error:'Dữ liệu không hợp lệ.'});if(/^(Tên|Đường|Dùng|Ngày|Trang|Mẫu)/.test(e.message))return reply(400,{error:e.message});throw e}
}
