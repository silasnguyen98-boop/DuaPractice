import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
import {createLearningPaths} from './learning-paths.mjs'
const sign=(s,id)=>s.signIn({sub:id,email:`${id}@paths.test`,name:id,email_verified:true},86400000)
function setup(file=':memory:'){const s=createStore(file),a=sign(s,'admin'),u=sign(s,'learner');s.setRole(a.user.email,'admin');return {s,a,u,paths:createLearningPaths(s)}}
test('defaults join existing study, practice and certificate classes without changing learning progress',()=>{
 const {s,paths}=setup();try{
  const before=s.db.prepare('SELECT COUNT(*) n FROM learning_progress').get().n
  const sql=paths.list().paths.find(p=>p.id==='sql');assert.equal(sql.levels.length,3);assert.deepEqual(sql.levels[0].nodes.map(n=>n.kind),['study','practice','certificate'])
  const known=new Set(s.coursePolicies().map(c=>c.id));for(const p of paths.list().paths)for(const l of p.levels)for(const n of l.nodes)assert.ok(known.has(n.course))
  assert.equal(s.db.prepare('SELECT COUNT(*) n FROM learning_progress').get().n,before)
 }finally{s.close()}
})
test('admin can reorder and publish with version checks; stale edits cannot overwrite or append audit entries',()=>{
 const {s,a,u,paths}=setup();try{
  const original=paths.admin(a.user).paths.find(p=>p.id==='sql'),body=structuredClone(original)
  body.levels[0].title='Nền tảng đã sửa';body.levels[0].nodes.reverse()
  const saved=paths.save(a.user,'sql',{...body,expectedRevision:original.revision});assert.equal(saved.revision,2);assert.equal(paths.list().paths[0].levels[0].title,body.levels[0].title)
  assert.equal(paths.list().paths[0].levels[0].nodes[0].kind,'certificate')
  assert.throws(()=>paths.save(a.user,'sql',{...original,expectedRevision:1}),e=>e.status===409)
  assert.equal(s.db.prepare("SELECT COUNT(*) n FROM admin_events WHERE action='learning-path.update'").get().n,1)
  assert.throws(()=>paths.admin({...u.user,role:'admin'}),e=>e.status===403)
  assert.throws(()=>paths.save(u.user,'sql',{...body,expectedRevision:2}),e=>e.status===403)
  paths.save(a.user,'sql',{...saved,enabled:false,expectedRevision:2});assert.ok(!paths.list().paths.some(p=>p.id==='sql'))
 }finally{s.close()}
})
test('input validation rejects fake classes, wrong kinds, empty levels and repeated classes atomically',()=>{
 const {s,a,paths}=setup();try{
  const original=paths.admin(a.user).paths[0]
  for(const change of [p=>p.levels[0].nodes[0].course='https://evil.test',p=>p.levels[0].nodes[0].kind='certificate',p=>p.levels[0].nodes.push({...p.levels[0].nodes[0],id:'duplicate'}),p=>p.levels[0].nodes=[],p=>p.levels=[],p=>p.levels[1].id=p.levels[0].id,p=>p.title='x'.repeat(141)]){
   const body=structuredClone(original);change(body);assert.throws(()=>paths.save(a.user,body.id,{...body,expectedRevision:body.revision}),e=>e.status===400)
   assert.deepEqual(paths.admin(a.user).paths.find(p=>p.id===original.id),original)
  }
 }finally{s.close()}
})
test('public paths filter hidden/admin-only classes while editor retains configured steps',()=>{
 const {s,a,u,paths}=setup();try{
  const original=paths.admin(a.user).paths.find(p=>p.id==='sql'),body=structuredClone(original)
  body.levels[0].nodes[0].course='theory/data-driven-marketing';paths.save(a.user,'sql',{...body,expectedRevision:body.revision})
  assert.ok(!paths.list(u.user).paths.flatMap(p=>p.levels.flatMap(l=>l.nodes)).some(n=>n.course==='theory/data-driven-marketing'))
  assert.ok(paths.admin(a.user).paths.flatMap(p=>p.levels.flatMap(l=>l.nodes)).some(n=>n.course==='theory/data-driven-marketing'))
  const previous=s.practiceCourses.bind(s);s.practiceCourses=()=>previous().map(c=>c.course==='practice/sql'?{...c,visible:false}:c)
  assert.ok(!paths.list().paths.flatMap(p=>p.levels.flatMap(l=>l.nodes)).some(n=>n.course==='practice/sql'))
 }finally{s.close()}
})
test('edits and deleted defaults survive restart; creating a path does not grant classes or rewards',()=>{
 const dir=mkdtempSync(join(tmpdir(),'dua-paths-')),file=join(dir,'auth.sqlite');let {s,a,paths}=setup(file)
 try{
  const original=paths.admin(a.user).paths.find(p=>p.id==='sql'),before=s.db.prepare('SELECT COUNT(*) n FROM course_enrollments').get().n
  paths.save(a.user,'custom-sql',{...original,id:'custom-sql',name:'Tùy chọn',expectedRevision:0},true)
  paths.remove(a.user,'sql',original.revision);assert.equal(s.db.prepare('SELECT COUNT(*) n FROM course_enrollments').get().n,before)
  s.close();s=createStore(file);paths=createLearningPaths(s);assert.ok(paths.list().paths.some(p=>p.id==='custom-sql'));assert.ok(!paths.list().paths.some(p=>p.id==='sql'));assert.equal(s.db.prepare('PRAGMA quick_check').get().quick_check,'ok')
 }finally{s.close();rmSync(dir,{recursive:true,force:true})}
})
test('HTTP endpoints enforce sessions, actual admin role, same-origin writes and valid routes',async()=>{
 const {s,a,u}=setup(),server=createAuthServer({origin:'http://localhost',store:s,provider:{},configured:false,advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin=`http://127.0.0.1:${server.address().port}`
 const call=(path,who=null,method='GET',body,requestOrigin='http://localhost')=>fetch(origin+path,{method,headers:{origin:requestOrigin,'content-type':'application/json',cookie:who?`datalab_session=${who.sessionToken}`:''},...(body?{body:JSON.stringify(body)}:{})})
 try{
  assert.equal((await call('/api/learning/paths')).status,200)
  assert.equal((await call('/api/admin/learning-paths')).status,401)
  assert.equal((await call('/api/admin/learning-paths',u)).status,403)
  const original=(await (await call('/api/admin/learning-paths',a)).json()).paths[0]
  assert.equal((await call('/api/admin/learning-paths',a,'POST',{...original,id:'new-http',expectedRevision:0},'http://evil.test')).status,403)
  assert.equal((await call('/api/admin/learning-paths',a,'POST',{...original,id:'new-http',expectedRevision:0})).status,200)
  assert.equal((await call('/api/admin/learning-paths/new-http',a,'PUT',{...original,id:'new-http',expectedRevision:0})).status,409)
  assert.equal((await call('/api/admin/learning-paths/INVALID',a)).status,404)
  s.db.prepare('UPDATE users SET role=? WHERE id=?').run('guest',a.user.id)
  assert.equal((await call('/api/admin/learning-paths',a)).status,403)
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));s.close()}
})

test('participant counts deduplicate approved students across visible classes and exclude staff, disabled and pending users',()=>{
 const {s,a,u,paths}=setup();try{
  const v=sign(s,'second'),pending=sign(s,'pending'),disabled=sign(s,'disabled');s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(disabled.user.id)
  const insert=s.db.prepare('INSERT INTO course_enrollments(user_id,course,enrolled_at,status) VALUES(?,?,?,?)')
  for(const [id,course,status] of [[u.user.id,'theory/sql','approved'],[u.user.id,'practice/sql','approved'],[v.user.id,'theory/sql-advanced','approved'],[v.user.id,'theory/python','approved'],[pending.user.id,'theory/sql','pending'],[a.user.id,'theory/sql','approved'],[disabled.user.id,'theory/sql','approved']])insert.run(id,course,Date.now(),status)
  s.db.prepare('UPDATE users SET image=? WHERE id=?').run('https://images.example.test/learner.png',u.user.id);s.db.prepare('UPDATE users SET image=? WHERE id=?').run('https://name:secret@images.example.test/invalid.png',v.user.id);s.db.prepare('UPDATE users SET image=? WHERE id=?').run('https://images.example.test/admin.png',a.user.id)
  const list=paths.list().paths;assert.deepEqual(list.find(p=>p.id==='sql').participantAvatars,['https://images.example.test/learner.png']);assert.equal(list.find(p=>p.id==='sql').participantCount,2);assert.equal(list.find(p=>p.id==='python').participantCount,1)
  const previous=s.theoryCourses.bind(s);s.theoryCourses=()=>previous().map(c=>c.course==='theory/sql-advanced'?{...c,visible:false}:c)
  assert.equal(paths.list().paths.find(p=>p.id==='sql').participantCount,1)
 }finally{s.close()}
})
