import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'))
const catalog=read('./sql-product-catalog.json'),schema=catalog.schema
test('Product fixtures preserve all nine tables, foreign keys, event ownership and meaningful edge cases',()=>{
 assert.equal(catalog.lessons.length,40)
 assert.equal(new Set(catalog.lessons.map(l=>l.id)).size,40)
 const groups=Map.groupBy(catalog.lessons,l=>l.track)
 assert.equal(groups.size,8)
 for(const group of groups.values())assert.equal(group.length,5)
 for(const lesson of catalog.lessons){assert.equal(lesson.engine,'sqlserver');assert.equal(lesson.datasetId,'product');assert.equal(lesson.tables.length,9);assert.ok(lesson.hint&&lesson.answer);assert.ok(!/\bSELECT\b/i.test(lesson.starter))}
 for(const fixture of catalog.fixtures){
  const tables=Object.fromEntries(fixture.tables.map(t=>[t.name,t.rows.map(row=>Object.fromEntries(t.columns.map((col,i)=>[col,row[i]])))]))
  assert.equal(Object.keys(tables).length,9)
  for(const table of schema.tables)for(const field of table.fields){
   if(field.key==='PK')assert.equal(new Set(tables[table.name].map(r=>r[field.name])).size,tables[table.name].length)
   if(field.references){const [parent,key]=field.references.split('.');for(const row of tables[table.name])if(row[field.name]!=null)assert.ok(tables[parent].some(p=>p[key]===row[field.name]),`${table.name}.${field.name}`)}
  }
  for(const event of tables.events){const session=tables.sessions.find(s=>s.session_id===event.session_id);assert.equal(session.user_id,event.user_id);assert.ok(event.event_time>=session.started_at);if(session.ended_at)assert.ok(event.event_time<=session.ended_at);assert.doesNotThrow(()=>JSON.parse(event.event_params));assert.ok(event.event_time<'2026-04-01')}
  assert.equal(new Set(tables.experiment_assignments.map(a=>`${a.experiment_id}:${a.user_id}`)).size,tables.experiment_assignments.length)
  assert.ok(tables.users.some(u=>!tables.events.some(e=>e.user_id===u.user_id)))
  assert.ok(tables.features.some(f=>!tables.events.some(e=>e.feature_id===f.feature_id)))
  assert.ok(tables.sessions.some(s=>s.ended_at===null))
  for(const state of ['failed','succeeded','refunded'])assert.ok(tables.payments.some(p=>p.payment_status===state))
  assert.ok(tables.payments.some(p=>p.currency!=='USD'))
  assert.ok(tables.subscriptions.some(s=>s.status==='trial'))
  assert.ok(tables.plans.some(p=>p.billing_period==='Yearly'))
 }
 assert.equal(schema.tables.find(t=>t.name==='experiment_assignments').fields.find(f=>f.name==='user_id').references,'users.user_id')
})
test('Product execution uses its own enrollment, rejects cross-course lesson IDs and preserves Plus eligibility',async()=>{
 const store=createStore(':memory:'),origin='http://localhost:4173'
 const login=(id,role)=>{const account=store.signIn({sub:id,email:id+'@product.test',email_verified:true},60000);store.setRole(account.user.email,role);return account}
 const learner=login('product','plus'),marketing=login('marketing','student'),free=login('free','guest')
 store.enroll(learner.user.id,'practice/sql-product');store.enroll(marketing.user.id,'practice/sql-marketing')
 const calls=[],runner={run:async body=>{calls.push(body);return{result:{columns:['n'],values:[[1]]},tests:null}},close:async()=>{}}
 const server=createAuthServer({store,origin,provider:{},advancedRunner:runner})
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const base=`http://127.0.0.1:${server.address().port}`,path='/api/practice/sql-product/execute'
 const body={lessonId:'sql-product-01',code:catalog.lessons[0].answer,check:false}
 const post=(person,value=body,route=path,site=origin)=>fetch(base+route,{method:'POST',headers:{Origin:site,'Content-Type':'application/json',...(person?{Cookie:`datalab_session=${person.sessionToken}`}:{})},body:JSON.stringify(value)})
 try{
  assert.equal((await post(null)).status,401)
  assert.equal((await post(free)).status,403)
  assert.equal((await post(marketing)).status,403)
  assert.equal((await post(learner,body,path,'https://evil.example')).status,403)
  for(const lessonId of ['sql-marketing-01','sql-adv-join-01','unknown'])assert.equal((await post(learner,{...body,lessonId})).status,400)
  for(const route of ['/api/practice/sql-marketing/execute','/api/practice/sql-advanced/execute'])assert.equal((await post(marketing,body,route)).status,400)
  assert.equal(calls.length,0)
  assert.equal((await post(learner)).status,200)
  assert.equal(calls.length,1)
  assert.equal(store.progress(learner.user.id).length,0)
  assert.equal(store.coursePolicies().find(c=>c.id==='practice/sql-product').pricing,'members')
  store.setRole(learner.user.email,'guest')
  assert.equal((await post(learner)).status,403)
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r));store.close()}
})
