import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {test} from 'node:test'
import {DatabaseSync} from 'node:sqlite'
import {createStore} from './store.mjs'
import {missionNewRoundAt} from './community-missions.mjs'

test('legacy map events and admin edits survive the board migration and database reopen',()=>{
 const dir=mkdtempSync(join(tmpdir(),'dua-world-events-'))
 const path=join(dir,'events.sqlite')
 const db=new DatabaseSync(path)
 const now=Date.now()
 db.exec(`
  CREATE TABLE world_events(id TEXT PRIMARY KEY,title TEXT NOT NULL,description TEXT NOT NULL,href TEXT NOT NULL,starts_at INTEGER NOT NULL,ends_at INTEGER NOT NULL,theme TEXT NOT NULL,enabled INTEGER NOT NULL,updated_at INTEGER NOT NULL);
  CREATE TABLE world_event_releases(id TEXT PRIMARY KEY);
  INSERT INTO world_event_releases VALUES ('threads-100-20261116');
 `)
 const seed=db.prepare('INSERT INTO world_events VALUES(?,?,?,?,?,?,?,?,?)')
 seed.run('legacy-event','Quầy cũ','Sự kiện quản trị đã tạo','/arena',now-60000,0,'festival',1,now)
 seed.run('threads-sharing-2026','Threads đã chỉnh sửa','','/missions?tab=events&mission=threads',now-60000,0,'gift',1,now)
 seed.run('feedback-experience-2026','Góp ý cũ','','/community/feedback',missionNewRoundAt-60000,missionNewRoundAt,'gift',0,missionNewRoundAt)
 db.close()

 let store=createStore(path)
 try{
  const admin=store.signIn({sub:'event-admin',name:'Admin',email:'event-admin@example.test',email_verified:true},3600000)
  store.setRole(admin.user.email,'admin')
  const actor=admin.user.id
  const board=()=>store.worldEvents.list(false,now,true).events
  const map=()=>store.worldEvents.list(false,now).events
  assert.equal(map().find(event=>event.id==='legacy-event').template,'booth')
  assert.equal(board().find(event=>event.id==='threads-sharing-2026').title,'Threads đã chỉnh sửa')
  assert.equal(board().find(event=>event.id==='threads-sharing-2026').template,'threads')
  const feedback=map().find(event=>event.id==='feedback-experience-2026')
  assert.equal(feedback.title,'Góp ý trải nghiệm, nhận quà')
  assert.equal(feedback.endsAt,0)
  assert.equal(feedback.actionLabel,'Điền form')
  assert.equal(board().find(event=>event.id===feedback.id).href,'/community/feedback')

  const fields={title:'Ngày hội',description:'Chơi theo đội',href:'/arena',startsAt:now+60000,endsAt:now+120000,theme:'study',enabled:true}
  assert.throws(()=>store.worldEvents.save('unknown',null,fields),/ADMIN_REQUIRED/)
  assert.throws(()=>store.worldEvents.save(actor,null,{...fields,template:'invalid'}),/Mẫu thẻ/)
  const created=store.worldEvents.save(actor,null,{...fields,template:'booth',showOnMap:false,actionLabel:' Tham gia ngay '}).events.find(event=>event.title===fields.title)
  assert.ok(created)
  assert.equal(board().find(event=>event.id===created.id).actionLabel,'Tham gia ngay')
  assert.equal(map().some(event=>event.id===created.id),false)

  store.worldEvents.save(actor,created.id,{...fields,title:'Ngày hội mới',showOnMap:true})
  assert.equal(map().find(event=>event.id===created.id).actionLabel,'Tham gia ngay')
  assert.equal(store.worldEvents.list(false,fields.endsAt).events.some(event=>event.id===created.id),false)
  assert.equal(store.worldEvents.list(false,fields.endsAt,true).events.some(event=>event.id===created.id),true)
  const ranking=board().find(event=>event.template==='ranking')
  store.worldEvents.save(actor,ranking.id,{...ranking,title:'Đua hạng mới',enabled:false})

  store.worldEvents.save(actor,feedback.id,{...feedback,enabled:false})

  store.close()
  store=createStore(path)
  assert.equal(board().some(event=>event.id===feedback.id),false)
  assert.equal(board().find(event=>event.id===created.id).title,'Ngày hội mới')
  assert.equal(board().some(event=>event.id===ranking.id),false)
  assert.equal(store.worldEvents.list(true).events.find(event=>event.id===ranking.id).title,'Đua hạng mới')
 }finally{
  store.close()
  rmSync(dir,{recursive:true,force:true})
 }
})
