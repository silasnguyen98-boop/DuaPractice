import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
const origin='https://registrations.example.test'
async function fixture(){
 const store=createStore(':memory:')
 const accounts=['admin','learner'].map(name=>store.signIn({sub:name,email:name+'@registrations.test',name,email_verified:true},86400000))
 store.setRole(accounts[0].user.email,'admin')
 const server=createAuthServer({store,origin,provider:{},advancedRunner:null})
 const id=accounts[1].user.id,course='classes/binh-dan-hoc-data-2026-11'
 store.db.prepare('INSERT INTO course_enrollments(user_id,course,enrolled_at,status,zalo_phone) VALUES(?,?,?,?,?)').run(id,course,Date.parse('2026-11-04T17:30:00Z'),'pending','0912345678')
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const call=async(index,query='',method='GET',body,requestOrigin=origin)=>{
  const response=await fetch(`http://127.0.0.1:${server.address().port}/api/admin/registrations${query}`,{method,headers:{Origin:requestOrigin,...(index===null?{}:{Cookie:'__Host-datalab_session='+accounts[index].sessionToken}),...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined})
  return {status:response.status,data:await response.json()}
 }
 return {store,accounts,course,id,call,input:{userId:id,course,status:'contacted',note:'Đã trao đổi lịch học',paidVnd:null,version:0},async close(){await new Promise(resolve=>server.close(resolve));store.close()}}
}
test('registration queue enforces admin permissions, Vietnam dates, course, access and category filters',async()=>{
 const f=await fixture();try{
  assert.equal((await f.call(null)).status,401);assert.equal((await f.call(1)).status,403)
  const listing=await f.call(0,'?from=2026-11-05&to=2026-11-05&category=online');assert.equal(listing.status,200);assert.equal(listing.data.total,1);assert.equal(listing.data.items[0].paidVnd,null);assert.equal(listing.data.items[0].status,'new')
  assert.equal((await f.call(0,'?from=2026-11-04&to=2026-11-04')).data.total,0)
  assert.equal((await f.call(0,'?search=091234')).data.total,1)
  assert.equal((await f.call(0,'?search=%')).data.total,0)
  assert.equal((await f.call(0,'?access=approved')).data.total,0)
  for(const query of ['?page=1.1','?status=bad','?category=bad','?from=2026-02-30','?from=2026-11-06&to=2026-11-05','?course=missing'])assert.equal((await f.call(0,query)).status,400)
 }finally{await f.close()}
})
test('workflow updates never grant access or notify; payment is explicit, revisions prevent lost notes and deletion cleans followups',async()=>{
 const f=await fixture();try{
  assert.equal((await f.call(0,'','PATCH',f.input,'https://evil.test')).status,403)
  assert.equal((await f.call(1,'','PATCH',f.input)).status,403)
  for(const change of [{status:'approved'},{paidVnd:-1},{paidVnd:2.5},{paidVnd:1000000001},{note:'a'.repeat(4001)},{version:-1}])assert.equal((await f.call(0,'','PATCH',{...f.input,...change})).status,400)
  const notifications=f.store.db.prepare('SELECT COUNT(*) AS n FROM notifications').get().n
  assert.equal((await f.call(0,'','PATCH',{...f.input,status:'paid',paidVnd:3500000})).status,200)
  assert.equal((await f.call(0,'','PATCH',f.input)).status,409)
  let listing=(await f.call(0,'?status=paid')).data;assert.equal(listing.total,1);assert.equal(listing.items[0].paidVnd,3500000);assert.equal(listing.items[0].version,1);assert.equal(listing.items[0].accessStatus,'pending')
  assert.equal(f.store.db.prepare('SELECT COUNT(*) AS n FROM notifications').get().n,notifications)
  assert.equal((await f.call(0,'','PATCH',{...f.input,version:1,status:'cancelled'})).status,200)
  assert.equal(f.store.db.prepare('SELECT status FROM course_enrollments WHERE user_id=? AND course=?').get(f.id,f.course).status,'pending')
  assert.ok(f.store.db.prepare("SELECT 1 FROM admin_events WHERE action='registration.updated'").get())
  f.store.removeEnrollment(f.course,f.id,f.accounts[0].user.id)
  assert.equal(f.store.db.prepare('SELECT COUNT(*) AS n FROM enrollment_followups').get().n,0)
  assert.equal((await f.call(0,'','PATCH',f.input)).status,404)
 }finally{await f.close()}
})
