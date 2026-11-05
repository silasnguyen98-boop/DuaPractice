import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
const origin='http://localhost:4173',course='theory/data-driven',lesson='data-driven-01'
async function fixture(path=':memory:'){
 const store=createStore(path),accounts=['one','two','admin'].map(name=>store.signIn({sub:'study-'+name,email:name+'@study.test',email_verified:true},86400000))
 store.setRole(accounts[0].user.email,'student');store.enroll(accounts[0].user.id,course);store.setRole(accounts[2].user.email,'admin')
 const server=createAuthServer({store,origin,provider:{},advancedRunner:null});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}/api/learning/lesson-study`
 const call=async(index,method='GET',body,requestOrigin=origin,query=`course=${course}&lesson=${lesson}`)=>{
  const r=await fetch(base+'?'+query,{method,headers:{Origin:requestOrigin,...(index!==null?{Cookie:'datalab_session='+accounts[index].sessionToken}:{}),...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});return {status:r.status,data:await r.json()}
 }
 return {store,accounts,call,async close(){await new Promise(resolve=>server.close(resolve));store.close()}}
}
test('notes and bookmarks are private, require access to write, and validate course, origin and length',async()=>{
 const f=await fixture();try{
  const value={course,lesson,revision:0,note:'Ghi chú riêng'}
  assert.equal((await f.call(null)).status,401)
  assert.equal((await f.call(1,'PUT',value)).status,403)
  assert.equal((await f.call(0,'PUT',value,'https://evil.test')).status,403)
  assert.equal((await f.call(0,'PUT',{...value,lesson:'unknown'})).status,404)
  assert.equal((await f.call(0,'PUT',{...value,note:'x'.repeat(10001)})).status,400)
  assert.equal((await f.call(0,'PUT',{...value,bookmarked:'yes'})).status,400)
  assert.equal((await f.call(0,'PUT',value)).status,200)
  assert.equal((await f.call(1)).data.study.note,'')
  assert.equal((await f.call(2)).data.study.note,'')
  assert.equal((await f.call(1,'GET',undefined,origin,`course=${course}&list=1`)).data.total,0)
 }finally{await f.close()}
})
test('bookmark and note updates preserve each other, reject stale writes, and support reopening saved lessons',async()=>{
 const f=await fixture();try{
  let r=await f.call(0,'PUT',{course,lesson,revision:0,bookmarked:true});assert.deepEqual(r.data.study,{bookmarked:true,note:'',revision:1})
  r=await f.call(0,'PUT',{course,lesson,revision:1,note:'Nhớ kiểm tra mẫu số'});assert.equal(r.data.study.bookmarked,true)
  assert.equal((await f.call(0,'PUT',{course,lesson,revision:1,note:'Ghi đè cũ'})).status,409)
  assert.equal((await f.call(0)).data.study.note,'Nhớ kiểm tra mẫu số')
  await f.call(0,'PUT',{course,lesson,revision:2,bookmarked:false})
  let list=(await f.call(0,'GET',undefined,origin,`course=${course}&list=1`)).data
  assert.equal(list.total,1);assert.equal(list.items[0].hasNote,true);assert.equal(list.items[0].bookmarked,false);assert.equal(list.items[0].note,undefined)
  await f.call(0,'PUT',{course,lesson,revision:3,note:''})
  list=(await f.call(0,'GET',undefined,origin,`course=${course}&list=1`)).data;assert.equal(list.total,0)
 }finally{await f.close()}
})
test('saved study data survives closing and reopening SQLite',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'dua-study-')),path=join(dir,'study.sqlite');let f=await fixture(path)
 try{
  const id=f.accounts[0].user.id;await f.call(0,'PUT',{course,lesson,revision:0,bookmarked:true,note:'Giữ sau khi khởi động lại'});await f.close();f=null
  const store=createStore(path);try{const row=store.db.prepare('SELECT * FROM lesson_study WHERE user_id=?').get(id);assert.equal(row.bookmarked,1);assert.equal(row.note,'Giữ sau khi khởi động lại')}finally{store.close()}
 }finally{if(f)await f.close();rmSync(dir,{recursive:true,force:true})}
})
