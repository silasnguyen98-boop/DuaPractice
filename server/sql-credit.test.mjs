import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
const catalog=JSON.parse(readFileSync(new URL('./sql-credit-catalog.json',import.meta.url),'utf8'))
test('Credit Analytics preserves nine ERD tables, unique profiles and payment ownership',()=>{
 assert.equal(catalog.lessons.length,40);assert.equal(catalog.fixtures.length,3)
 assert.equal(new Set(catalog.lessons.map(l=>l.id)).size,40)
 for(const level of [1,2,3,4])assert.equal(catalog.lessons.filter(l=>l.track===`level-${level}`).length,10)
 for(const l of catalog.lessons){assert.equal(l.engine,'sqlserver');assert.equal(l.datasetId,'credit');assert.equal(l.tables.length,9);assert.ok(l.hint&&l.answer.includes('\n'));assert.ok(!/\bSELECT\b/.test(l.starter))}
 for(const [i,fixture] of catalog.fixtures.entries()){
  const rows=Object.fromEntries(fixture.tables.map(t=>[t.name,t.rows.map(r=>Object.fromEntries(t.columns.map((c,i)=>[c,r[i]])))]))
  assert.equal(Object.keys(rows).length,9)
  for(const table of catalog.schema.tables)for(const field of table.fields){
   if(field.key==='PK')assert.equal(new Set(rows[table.name].map(r=>r[field.name])).size,rows[table.name].length)
   if(field.references){const [parent,key]=field.references.split('.');for(const r of rows[table.name])assert.ok(rows[parent].some(p=>p[key]===r[field.name]),`${table.name}.${field.name}`)}
  }
  assert.equal(new Set(rows.credit_profiles.map(r=>r.customer_id)).size,rows.credit_profiles.length)
  assert.equal(new Set(rows.loan_balance_daily.map(r=>`${r.loan_id}:${r.balance_date}`)).size,rows.loan_balance_daily.length)
  for(const p of rows.loan_payments){assert.equal(p.loan_id,rows.loan_payment_schedule.find(s=>s.schedule_id===p.schedule_id).loan_id);assert.equal(p.payment_amount,p.principal_paid+p.interest_paid+p.fee_paid)}
  for(const s of rows.loan_payment_schedule)assert.equal(s.total_due,s.principal_due+s.interest_due+s.fee_due)
  for(const state of ['SUCCESS','FAILED','REVERSED'])assert.ok(rows.loan_payments.some(p=>p.status===state))
  assert.ok(rows.loan_payments.some(p=>p.payment_date>='2026-04-01'))
  assert.ok(rows.loan_risk_history.some(r=>r.status==='VOID'));assert.ok(rows.loan_risk_history.some(r=>r.as_of_date>'2026-03-31'))
  assert.ok(rows.loans.some(l=>!rows.loan_disbursements.some(d=>d.loan_id===l.loan_id)))
  assert.ok(rows.customers.some(c=>!rows.loans.some(l=>l.customer_id===c.customer_id)))
  const gaps=rows.loan_balance_daily.filter(b=>b.closing_principal!==b.opening_principal+b.principal_increase-b.principal_decrease)
  assert.equal(gaps.length,i===2?1:0)
  assert.ok(fixture.tables.every(t=>t.rows.length<=1000))
 }
})
test('Credit execution requires distinct enrollment and preserves access isolation across SQL classes',async()=>{
 const store=createStore(':memory:'),origin='http://localhost:4173'
 const login=(id,role)=>{const a=store.signIn({sub:id,email:id+'@credit.test',email_verified:true},60000);store.setRole(a.user.email,role);return a}
 const learner=login('credit','plus'),other=login('retail','student'),free=login('free','guest')
 store.enroll(learner.user.id,'practice/sql-credit');store.enroll(other.user.id,'practice/sql-retail-banking')
 const calls=[],runner={run:async body=>{calls.push(body);return{result:{columns:['n'],values:[[1]]},tests:null}},close:async()=>{}}
 const server=createAuthServer({store,origin,provider:{},advancedRunner:runner});await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const base=`http://127.0.0.1:${server.address().port}`,path='/api/practice/sql-credit/execute',body={lessonId:'sql-credit-01',code:catalog.lessons[0].answer,check:false}
 const post=(u,value=body,p=path,site=origin)=>fetch(base+p,{method:'POST',headers:{Origin:site,'Content-Type':'application/json',...(u?{Cookie:`datalab_session=${u.sessionToken}`}:{})},body:JSON.stringify(value)})
 try{
  assert.equal((await post(null)).status,401);assert.equal((await post(free)).status,403);assert.equal((await post(other)).status,403)
  assert.equal((await post(learner,body,path,'https://evil.example')).status,403)
  for(const id of ['sql-retail-banking-01','sql-marketing-01','sql-product-01','sql-adv-join-01','unknown'])assert.equal((await post(learner,{...body,lessonId:id})).status,400)
  for(const route of ['sql-retail-banking','sql-marketing','sql-product','sql-advanced'])assert.equal((await post(learner,body,`/api/practice/${route}/execute`)).status,400)
  assert.equal(calls.length,0);assert.equal((await post(learner)).status,200);assert.equal(calls.length,1)
  assert.equal(store.progress(learner.user.id).length,0)
  const policy=store.coursePolicies().find(c=>c.id==='practice/sql-credit');assert.equal(policy.pricing,'members');assert.equal(policy.mode,'approval')
  store.saveProgress(learner.user.id,{course:'practice/sql-credit',lesson:body.lessonId,code:body.code,completed:true})
  assert.equal(store.practiceLeaderboard(learner.user.id,'practice/sql-credit').currentUser.completed,1)
  assert.equal(store.practiceLeaderboard(learner.user.id,'practice/sql-retail-banking').currentUser,null)
  store.setRole(learner.user.email,'guest');assert.equal((await post(learner)).status,403)
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r));store.close()}
})
