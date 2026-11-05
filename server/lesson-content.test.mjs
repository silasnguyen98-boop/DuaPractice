import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {createStore} from './store.mjs'
import {createLessonContent} from './lesson-content.mjs'
import {createAuthServer} from './auth.mjs'
test('lesson edits persist, preserve IDs and reject stale or structural edits',()=>{
 const dir=mkdtempSync(join(tmpdir(),'lesson-edit-')),file=join(dir,'auth.sqlite')
 let store=createStore(file),editor=createLessonContent(store.db)
 try{
  const lesson=editor.read('theory/da101').lessons[0],title=lesson.fields.find(f=>f.label==='title')
  assert.equal(editor.save('theory/da101',lesson.id,[{...title,value:'Bài học đã sửa'}],0,'admin').status,200)
  assert.equal(editor.save('theory/da101',lesson.id,[],0,'admin').status,409)
  assert.equal(editor.save('theory/da101',lesson.id,[{path:['id'],value:'other'}],1,'admin').status,400)
  assert.equal(editor.save('theory/da101',lesson.id,[{path:['__proto__','polluted'],value:'yes'}],1,'admin').status,400)
  store.close();store=createStore(file);editor=createLessonContent(store.db)
  const saved=editor.read('theory/da101').lessons[0]
  assert.equal(saved.id,lesson.id);assert.equal(saved.revision,1);assert.equal(saved.fields.find(f=>f.label==='title').value,'Bài học đã sửa')
  assert.equal(editor.apply('theory/da101',[{id:lesson.id,title:'Old'}])[0].title,'Bài học đã sửa')
 }finally{store.close();rmSync(dir,{recursive:true,force:true})}
})
test('content API enforces admin, origin, enrollment, and revisions',async()=>{
 const store=createStore(':memory:')
 const admin=store.signIn({sub:'content-admin',email:'admin@content.test',email_verified:true},60000)
 store.setRole(admin.user.email,'admin')
 const student=store.signIn({sub:'content-student',email:'student@content.test',email_verified:true},60000)
 const origin='http://localhost:5173',server=createAuthServer({store,origin,provider:{},advancedRunner:null})
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`
 const path='/api/admin/lesson-content?course=theory%2Fda101'
 const headers=user=>user?{Cookie:`datalab_session=${user.sessionToken}`} : {}
 const get=(path,user)=>fetch(base+path,{headers:headers(user)})
 try{
  assert.equal((await get(path)).status,401);assert.equal((await get(path,student)).status,403)
  const source=await (await get(path,admin)).json(),lesson=source.lessons[0]
  const body={lesson:lesson.id,revision:0,fields:[{path:['title'],value:'Tiêu đề mới'}]}
  const put=(extra={})=>fetch(base+path,{method:'PUT',headers:{...headers(admin),Origin:origin,'Content-Type':'application/json',...extra},body:JSON.stringify(body)})
  assert.equal((await put({Origin:'https://other.example'})).status,403)
  assert.equal((await put()).status,200);assert.equal((await put()).status,409)
  const learner='/api/learning/lesson-content?course=theory%2Fda101'
  assert.equal((await get(learner,student)).status,403)
  store.enroll(student.user.id,'theory/da101')
  const updated=await (await get(learner,student)).json()
  assert.equal(updated.edits[0].changes[0].value,'Tiêu đề mới')
  assert.equal(store.adminEvents().events[0].action,'lesson.updated')
 }finally{await new Promise(r=>server.close(r));store.close()}
})
