import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'))
const lessons=read('../src/interviewHandbookLessons.json'),course='theory/da-interview-intern'
test('the handbook has six complete chapters and is published in a free interview category',()=>{
 assert.deepEqual(lessons.map(l=>l.title),['Hiểu về DA Interview','CV & Portfolio','HR Interview','Technical Interview','Project & Business Case','Interview Preparation'])
 assert.equal(new Set(lessons.map(l=>l.id)).size,6)
 for(const chapter of lessons){assert.ok(chapter.sections.length>=5);assert.ok(chapter.checklist.length>=4);assert.ok(chapter.practice.length>=2);assert.ok(chapter.sections.every(s=>s.title&&s.paragraphs.length>=2&&s.paragraphs.every(p=>p.trim().length>40)));assert.ok(chapter.practice.every(e=>e.prompt&&e.answer))}
 const card=read('./theory-catalog.json').find(c=>c.course===course),policy=read('./course-catalog.json').find(c=>c.id===course)
 assert.equal(card.group,'interview');assert.equal(card.title,'DA Interview Handbook - Intern')
 assert.equal(policy.mode,'open');assert.equal(policy.pricing,'free')
 assert.deepEqual(read('./ranking-catalog.json')[course],lessons.map(l=>l.id))
 assert.equal(read('./lesson-content-catalog.json').find(c=>c.id===course).lessons.length,6)
})
test('the handbook SQL example handles customers without paid orders and avoids count-star errors',()=>{
 const db=new DatabaseSync(':memory:')
 try{
  db.exec("CREATE TABLE customers(customer_id INTEGER PRIMARY KEY);CREATE TABLE orders(order_id INTEGER PRIMARY KEY,customer_id INTEGER,status TEXT,amount INTEGER);INSERT INTO customers VALUES(1),(2),(3);INSERT INTO orders VALUES(1,1,'Paid',100),(2,1,'Paid',200),(3,2,'Cancelled',900)")
  const sql=lessons[3].sections.find(s=>s.code?.startsWith('SELECT')).code
  assert.deepEqual(db.prepare(sql).all().map(row=>({...row})),[{customer_id:1,paid_orders:2,paid_amount:300},{customer_id:2,paid_orders:0,paid_amount:0},{customer_id:3,paid_orders:0,paid_amount:0}])
 }finally{db.close()}
})
test('a Free account enrolls immediately, reads editable content and saves all six chapters',async()=>{
 const store=createStore(':memory:'),origin='http://localhost:5173'
 const signed=store.signIn({sub:'interview-free',email:'intern@interview.test',name:'Intern',email_verified:true},60000)
 const server=createAuthServer({store,origin,provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const call=(path,method='GET',body)=>fetch(`http://127.0.0.1:${server.address().port}${path}`,{method,headers:{Cookie:`datalab_session=${signed.sessionToken}`,Origin:origin,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})
 try{
  assert.equal(store.hasCourseAccess(signed.user,course),false)
  const enrolled=await call('/api/learning/enrollments','PUT',{course})
  assert.equal(enrolled.status,200);assert.equal((await enrolled.json()).enrollment.status,'approved')
  assert.equal(store.hasCourseAccess(signed.user,course),true)
  assert.equal((await call(`/api/learning/lesson-content?course=${encodeURIComponent(course)}`)).status,200)
  for(const lesson of lessons)assert.equal((await call('/api/learning/progress','PUT',{course,lesson:lesson.id,completed:true})).status,200)
  const progress=await(await call('/api/learning/progress')).json()
  assert.equal(progress.progress.filter(p=>p.course===course&&p.completed).length,6)
  assert.equal(store.session(signed.sessionToken).role,'guest')
  assert.equal(store.libraryCourses().find(c=>c.course===course).group,'interview')
 }finally{await new Promise(resolve=>server.close(resolve));store.close()}
})
