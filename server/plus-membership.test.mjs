import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {DatabaseSync} from 'node:sqlite'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
test('Plus unlocks self-study and practice while preserving Pro and admin restrictions',async()=>{
 const store=createStore(':memory:')
 const account=store.signIn({sub:'plus-test',email:'plus@example.test',name:'Plus',email_verified:true},60000)
 const admin=store.signIn({sub:'admin-test',email:'admin@example.test',name:'Admin',email_verified:true},60000)
 store.setRole(admin.user.email,'admin')
 const server=createAuthServer({origin:'http://localhost',store,provider:{},log:{error:console.error}})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}`
 const call=(path,body,session=account)=>fetch(base+path,{method:body?'PUT':'GET',headers:{origin:'http://localhost',cookie:`datalab_session=${session.sessionToken}`,'content-type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})
 try {
  assert.throws(()=>store.enroll(account.user.id,'theory/sql-advanced'),/PRO_REQUIRED/)
  const grant=(session)=>fetch(base+`/api/admin/users/${account.user.id}/role`,{method:'PATCH',headers:{origin:'http://localhost',cookie:`datalab_session=${session.sessionToken}`,'content-type':'application/json'},body:JSON.stringify({role:'plus'})})
  assert.equal((await grant(account)).status,403)
  const response=await grant(admin)
  assert.equal(response.status,200)
  const changed=await response.json()
  assert.equal(changed.user.role,'plus');assert.equal(store.session(account.sessionToken).role,'plus')
  for(const course of ['theory/sql-advanced','practice/sql-advanced']){
   store.setCoursePolicy(course,'approval',admin.user.id)
   assert.equal(store.enroll(account.user.id,course).status,'approved')
   assert.equal(store.hasCourseAccess(account.user,course),true)
  }
  const taught=store.coursePolicies().find(c=>c.id.startsWith('classes/'))
  assert.equal(store.enroll(account.user.id,taught.id,'0912345678').status,'pending')
  const elearning=store.coursePolicies().find(c=>c.id.startsWith('elearning/'))
  if(elearning){
   assert.throws(()=>store.enroll(account.user.id,elearning.id),/PRO_REQUIRED/)
   store.db.prepare("INSERT OR REPLACE INTO course_enrollments(user_id,course,enrolled_at,status) VALUES(?,?,?,'approved')").run(account.user.id,elearning.id,Date.now())
   assert.equal(store.hasCourseAccess(account.user,elearning.id),false)
   assert.equal((await call('/api/learning/enrollments',{course:elearning.id})).status,403)
  }
  assert.equal(store.hasCourseAccess(account.user,'theory/domain-knowledge'),false)
  assert.equal((await call('/api/learning/enrollments',{course:'practice/sql-advanced'})).status,200)
  assert.equal(store.updateUserRole(admin.user.id,'plus').error,'LAST_ADMIN')
  store.setRole(account.user.email,'guest')
  assert.equal(store.hasCourseAccess({...account.user,role:'plus'},'theory/sql-advanced'),false)
 }finally{await new Promise(resolve=>server.close(resolve));store.close()}
})
test('legacy SQLite role migration preserves sessions, enrollments and references across reopen',()=>{
 const dir=mkdtempSync(join(tmpdir(),'plus-migration-')),path=join(dir,'auth.sqlite')
 try{
  const old=new DatabaseSync(path)
  old.exec(`CREATE TABLE users(id TEXT PRIMARY KEY,google_sub TEXT NOT NULL UNIQUE,email TEXT NOT NULL,name TEXT NOT NULL,image TEXT,role TEXT NOT NULL DEFAULT 'guest' CHECK(role IN ('guest', 'student', 'admin')),created_at INTEGER NOT NULL,updated_at INTEGER NOT NULL,last_login_at INTEGER NOT NULL);
  INSERT INTO users VALUES('old','old-sub','old@example.test','Old',NULL,'student',1,1,1)`)
  old.close()
  let store=createStore(path)
  store.enroll('old','theory/sql')
  const session=store.signIn({sub:'old-sub',email:'old@example.test',name:'Old',email_verified:true},60000)
  assert.equal(store.updateUserRole('old','plus').user.role,'plus')
  assert.equal(store.db.prepare('PRAGMA foreign_key_check').all().length,0)
  store.close();store=createStore(path)
  assert.equal(store.session(session.sessionToken).role,'plus')
  assert.equal(store.enrollments('old').length,1)
  assert.equal(store.db.prepare('PRAGMA foreign_keys').get().foreign_keys,1)
  store.close()
 }finally{rmSync(dir,{recursive:true,force:true})}
})
