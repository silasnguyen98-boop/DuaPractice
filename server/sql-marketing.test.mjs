import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
const catalog=JSON.parse(readFileSync(new URL('./sql-marketing-catalog.json',import.meta.url),'utf8'))

test('Marketing has the forty supplied scenarios and eleven tables with consistent keys and accounting',()=>{
 assert.equal(catalog.lessons.length,40);assert.equal(new Set(catalog.lessons.map(l=>l.id)).size,40)
 for(let level=1;level<=4;level++)assert.equal(catalog.lessons.filter(l=>l.track===`level-${level}`).length,10)
 for(const lesson of catalog.lessons){assert.equal(lesson.engine,'sqlserver');assert.equal(lesson.datasetId,'marketing');assert.equal(lesson.tables.length,11);assert.ok(lesson.instruction&&lesson.hint&&lesson.answer);assert.ok(!/\bSELECT\b/i.test(lesson.starter))}
 for(const fixture of catalog.fixtures){
  assert.equal(fixture.tables.length,11)
  const objects=Object.fromEntries(fixture.tables.map(table=>[table.name,table.rows.map(row=>Object.fromEntries(table.columns.map((name,index)=>[name,row[index]])))]))
  for(const order of objects.orders){
   const net=objects.order_items.filter(i=>i.order_id===order.order_id).reduce((sum,i)=>sum+i.quantity*i.unit_price-i.discount,0)
   assert.equal(net,order.total_amount)
   assert.ok(objects.customers.some(c=>c.customer_id===order.customer_id))
  }
  assert.ok(objects.customers.some(c=>!objects.orders.some(o=>o.customer_id===c.customer_id)))
  assert.ok(objects.content.some(c=>!objects.interactions.some(i=>i.content_id===c.content_id)))
  assert.ok(objects.products.some(p=>!objects.order_items.some(i=>i.product_id===p.product_id)))
  assert.ok(objects.marketing_leads.some(l=>l.customer_id===null))
 }
})

test('Marketing execution checks its own enrollment and cannot borrow SQL advanced or theory access',async()=>{
 const store=createStore(':memory:')
 const login=sub=>store.signIn({sub,email:sub+'@test.local',email_verified:true},600000)
 const learner=login('marketing'),advanced=login('advanced'),guest=login('free')
 for(const person of [learner,advanced])store.setRole(person.user.email,'student')
 for(const [person,course] of [[learner,'practice/sql-marketing'],[advanced,'practice/sql-advanced']]){store.enroll(person.user.id,course);store.reviewEnrollment(course,person.user.id,'approved',person.user.id)}
 const calls=[],runner={run:async body=>{calls.push(body);return{result:{columns:['n'],values:[[1]]},tests:null}},close:async()=>{}}
 const origin='http://localhost:4173',server=createAuthServer({store,provider:{},origin,advancedRunner:runner})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}`
 const headers=person=>({origin,cookie:`datalab_session=${person.sessionToken}`,'content-type':'application/json'})
 const body={lessonId:'sql-marketing-01',code:'SELECT full_name,email,phone,city FROM customers;',check:false}
 const post=(path,person=learner,value=body,custom={})=>fetch(base+path,{method:'POST',headers:{...headers(person),...custom},body:JSON.stringify(value)})
 const path='/api/practice/sql-marketing/execute'
 try{
  assert.equal((await fetch(base+path,{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(body)})).status,401)
  assert.equal((await post(path,guest)).status,403)
  assert.equal((await post(path,advanced)).status,403)
  assert.equal((await post(path,learner,body,{origin:'https://evil.example'})).status,403)
  assert.equal((await post(path,learner,{...body,check:'yes'})).status,400)
  assert.equal((await post(path,learner,{...body,lessonId:'sql-adv-join-01'})).status,400)
  assert.equal((await post('/api/practice/sql-advanced/execute',advanced)).status,400)
  assert.equal(calls.length,0)
  assert.equal((await post(path)).status,200);assert.equal(calls.length,1)
  assert.equal(store.progress(learner.user.id).length,0)
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));store.close()}
})
