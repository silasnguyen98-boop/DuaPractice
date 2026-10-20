import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
test('Pro enrollment immediately grants access; Free is blocked and taught classes need approval',()=>{
 const store=createStore(':memory:')
 try {
  const {user}=store.signIn({sub:'pro',email:'pro@example.test',name:'Pro',email_verified:true},60000)
  const course='theory/sql-advanced'
  store.setCoursePolicy(course,'approval',user.id)
  assert.throws(()=>store.enroll(user.id,course),/PRO_REQUIRED/)
  store.setRole(user.email,'student')
  assert.equal(store.enroll(user.id,course).status,'approved')
  assert.equal(store.hasCourseAccess({...user,role:'student'},course),true)
  assert.equal(store.enroll(user.id,course).status,'approved')
  const other='practice/sql-advanced'
  store.setCoursePolicy(other,'approval',user.id)
  assert.equal(store.enroll(user.id,other).status,'approved')
  const taught=JSON.parse(readFileSync(new URL('./course-catalog.json',import.meta.url))).find(c=>c.id.startsWith('classes/'))
  store.setCoursePolicy(taught.id,'approval',user.id)
  assert.equal(store.enroll(user.id,taught.id,'0912345678').status,'pending')
 } finally {store.close()}
})
