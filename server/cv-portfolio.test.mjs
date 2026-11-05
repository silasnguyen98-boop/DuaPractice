import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'))
const lessons=read('../src/cvPortfolioLessons.json'),course='theory/cv-portfolio-da'
test('CV course publishes 20 complete lessons in five chapters with editable content and free access',()=>{
 assert.equal(lessons.length,20)
 assert.equal(new Set(lessons.map(l=>l.id)).size,20)
 const counts=Object.values(Object.groupBy(lessons,l=>l.category)).map(group=>group.length)
 assert.deepEqual(counts,[3,5,5,3,4])
 for(const lesson of lessons){
  assert.equal(lesson.sections.length,3)
  assert.ok(lesson.sections.every(s=>s.title&&s.paragraphs.length>=2))
  assert.ok(lesson.checklist.length>=3)
  assert.equal(lesson.practice.length,2)
  assert.equal(lesson.sources,undefined)
 }
 assert.deepEqual(read('./ranking-catalog.json')[course],lessons.map(l=>l.id))
 const policy=read('./course-catalog.json').find(c=>c.id===course)
 assert.equal(policy.mode,'open');assert.equal(policy.pricing,'free')
 const card=read('./theory-catalog.json').find(c=>c.course===course)
 assert.equal(card.title,'CV & Portfolio for Data Analyst');assert.equal(card.group,'interview')
 const content=read('./lesson-content-catalog.json').find(c=>c.id===course)
 assert.equal(content.lessons.length,20)
 assert.deepEqual(content.lessons,lessons)
})
test('portfolio SQL sample reproduces all three customer cases and preserves the expected amounts',()=>{
 const db=new DatabaseSync(':memory:')
 try{
  db.exec("CREATE TABLE customers(customer_id INTEGER PRIMARY KEY);CREATE TABLE orders(order_id INTEGER PRIMARY KEY,customer_id INTEGER,status TEXT,amount INTEGER);INSERT INTO customers VALUES(1),(2),(3);INSERT INTO orders VALUES(1,1,'Paid',100000),(2,1,'Paid',200000),(3,2,'Cancelled',900000)")
  const sql=lessons[14].sections.find(s=>s.code).code
  assert.deepEqual(db.prepare(sql).all().map(row=>({...row})),[{customer_id:1,paid_orders:2,paid_amount:300000},{customer_id:2,paid_orders:0,paid_amount:0},{customer_id:3,paid_orders:0,paid_amount:0}])
 }finally{db.close()}
})
test('Free learner enrolls, reads all editable lessons and saves CV progress separately from Interview',async()=>{
 const store=createStore(':memory:'),origin='http://localhost:5173'
 const signed=store.signIn({sub:'cv-free',email:'cv@portfolio.test',name:'CV Reader',email_verified:true},60000)
 const server=createAuthServer({store,origin,provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const call=(path,method='GET',body)=>fetch(`http://127.0.0.1:${server.address().port}${path}`,{method,headers:{Cookie:`datalab_session=${signed.sessionToken}`,Origin:origin,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})
 try{
  assert.equal(store.hasCourseAccess(signed.user,course),false)
  const enrollment=await call('/api/learning/enrollments','PUT',{course})
  assert.equal(enrollment.status,200);assert.equal((await enrollment.json()).enrollment.status,'approved')
  assert.equal(store.hasCourseAccess(signed.user,course),true)
  const content=await call(`/api/learning/lesson-content?course=${encodeURIComponent(course)}`)
  assert.equal(content.status,200)
  for(const lesson of lessons)assert.equal((await call('/api/learning/progress','PUT',{course,lesson:lesson.id,completed:true})).status,200)
  const progress=await(await call('/api/learning/progress')).json()
  assert.equal(progress.progress.filter(p=>p.course===course&&p.completed).length,20)
  assert.equal(progress.progress.filter(p=>p.course==='theory/da-interview-intern').length,0)
  assert.equal(store.libraryCourses().find(c=>c.course===course).title,'CV & Portfolio for Data Analyst')
 }finally{await new Promise(resolve=>server.close(resolve));store.close()}
})
