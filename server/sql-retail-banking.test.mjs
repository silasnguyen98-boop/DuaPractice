import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
const catalog=JSON.parse(readFileSync(new URL('./sql-retail-banking-catalog.json',import.meta.url),'utf8'))
test('Retail Banking preserves the eight-table ERD, composite balance key and ownership constraints',()=>{
 assert.equal(catalog.lessons.length,40);assert.equal(catalog.fixtures.length,3)
 assert.equal(new Set(catalog.lessons.map(l=>l.id)).size,40)
 for(const level of [1,2,3,4])assert.equal(catalog.lessons.filter(l=>l.track===`level-${level}`).length,10)
 for(const l of catalog.lessons){assert.equal(l.engine,'sqlserver');assert.equal(l.datasetId,'retail-banking');assert.equal(l.tables.length,8);assert.ok(l.hint&&l.answer);assert.ok(!/\bSELECT\b/.test(l.starter))}
 for(const fixture of catalog.fixtures){
  const rows=Object.fromEntries(fixture.tables.map(t=>[t.name,t.rows.map(r=>Object.fromEntries(t.columns.map((c,i)=>[c,r[i]])))]))
  assert.equal(Object.keys(rows).length,8)
  for(const table of catalog.schema.tables)for(const field of table.fields){
   if(field.key==='PK'&&table.name!=='account_balance_daily')assert.equal(new Set(rows[table.name].map(r=>r[field.name])).size,rows[table.name].length)
   if(field.references){const [parent,key]=field.references.split('.');for(const row of rows[table.name])assert.ok(rows[parent].some(r=>r[key]===row[field.name]),`${table.name}.${field.name}`)}
  }
  assert.equal(new Set(rows.account_balance_daily.map(r=>`${r.account_id}:${r.balance_date}`)).size,rows.account_balance_daily.length)
  for(const d of rows.term_deposits){assert.equal(d.customer_id,rows.accounts.find(a=>a.account_id===d.account_id).customer_id);assert.ok(d.start_date<d.maturity_date)}
  for(const t of rows.account_transactions){assert.ok(t.amount>0);assert.ok(t.transaction_time>=rows.accounts.find(a=>a.account_id===t.account_id).opened_at)}
  assert.ok(rows.accounts.some(a=>a.currency==='USD'));assert.ok(rows.customers.some(c=>!rows.accounts.some(a=>a.customer_id===c.customer_id)));assert.ok(rows.branches.some(b=>!rows.accounts.some(a=>a.branch_id===b.branch_id)))
  for(const state of ['POSTED','PENDING','REVERSED'])assert.ok(rows.account_transactions.some(t=>t.transaction_status===state))
  for(const state of ['SUCCESS','FAILED','REVERSED'])assert.ok(rows.card_transactions.some(t=>t.transaction_status===state))
 }
})
test('Retail Banking execution requires its own enrollment and keeps other SQL courses isolated',async()=>{
 const store=createStore(':memory:'),origin='http://localhost:4173'
 const login=(id,role)=>{const a=store.signIn({sub:id,email:id+'@banking.test',email_verified:true},60000);store.setRole(a.user.email,role);return a}
 const learner=login('banking','plus'),other=login('marketing','student'),free=login('free','guest')
 store.enroll(learner.user.id,'practice/sql-retail-banking');store.enroll(other.user.id,'practice/sql-marketing')
 const calls=[],runner={run:async body=>{calls.push(body);return{result:{columns:['n'],values:[[1]]},tests:null}},close:async()=>{}}
 const server=createAuthServer({store,origin,provider:{},advancedRunner:runner});await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const base=`http://127.0.0.1:${server.address().port}`,path='/api/practice/sql-retail-banking/execute',body={lessonId:'sql-retail-banking-01',code:catalog.lessons[0].answer,check:false}
 const post=(user,value=body,p=path,site=origin)=>fetch(base+p,{method:'POST',headers:{Origin:site,'Content-Type':'application/json',...(user?{Cookie:`datalab_session=${user.sessionToken}`}:{})},body:JSON.stringify(value)})
 try{
  assert.equal((await post(null)).status,401);assert.equal((await post(free)).status,403);assert.equal((await post(other)).status,403)
  assert.equal((await post(learner,body,path,'https://evil.example')).status,403)
  for(const id of ['sql-marketing-01','sql-product-01','sql-adv-join-01','unknown'])assert.equal((await post(learner,{...body,lessonId:id})).status,400)
  for(const route of ['sql-marketing','sql-product','sql-advanced'])assert.equal((await post(learner,body,`/api/practice/${route}/execute`)).status,400)
  assert.equal(calls.length,0);assert.equal((await post(learner)).status,200);assert.equal(calls.length,1)
  const policy=store.coursePolicies().find(c=>c.id==='practice/sql-retail-banking');assert.equal(policy.pricing,'members');assert.equal(policy.mode,'approval')
  store.setRole(learner.user.email,'guest');assert.equal((await post(learner)).status,403)
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r));store.close()}
})

test('SQL practice naming migration preserves existing drafts and enrollment',async()=>{
 const {mkdtempSync,rmSync}=await import('node:fs'),{tmpdir}=await import('node:os'),{join}=await import('node:path')
 const directory=mkdtempSync(join(tmpdir(),'dua-sql-practice-names-')),file=join(directory,'auth.sqlite');let store=createStore(file)
 try{
  const account=store.signIn({sub:'names',email:'names@test.local',email_verified:true},60000)
  store.enroll(account.user.id,'practice/sql');store.saveProgress(account.user.id,{course:'practice/sql',lesson:'sql-basic-select-01',code:'SELECT * FROM Customers;',completed:true})
  for(const [id,title] of [['sql-basic','SQL Cơ bản'],['sql-advanced','SQL nâng cao'],['sql-marketing','Thực hành SQL trên bộ dữ liệu Marketing'],['sql-product','Thực hành SQL trên bộ dữ liệu Product Analytics']])store.db.prepare('UPDATE theory_courses SET title=? WHERE id=?').run(title,id)
  store.close();store=createStore(file)
  for(const c of store.practiceCourses().filter(c=>['sql-credit','sql-retail-banking','sql-product','sql-marketing','sql-advanced'].includes(c.id)))assert.match(c.title,/^Thực chiến SQL/)
  assert.equal(store.progress(account.user.id)[0].code,'SELECT * FROM Customers;');assert.equal(store.progress(account.user.id)[0].completed,true)
  assert.ok(store.hasCourseAccess(store.session(account.sessionToken),'practice/sql'))
 }finally{store.close();rmSync(directory,{recursive:true,force:true})}
})
