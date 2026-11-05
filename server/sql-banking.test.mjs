import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
const ids=['sql-banking-fraud','sql-banking-debt-collection','sql-digital-banking']
const catalogs=ids.map(id=>JSON.parse(readFileSync(new URL(`./${id}-catalog.json`,import.meta.url),'utf8')))
for(const [index,catalog] of catalogs.entries())test(`${ids[index]} preserves ERD, nullability, fixture ownership and forty tasks`,()=>{
 assert.equal(catalog.schema.tables.length,9);assert.equal(catalog.fixtures.length,3)
 assert.equal(new Set(catalog.lessons.map(l=>l.id)).size,40)
 for(let level=1;level<=4;level++)assert.equal(catalog.lessons.filter(l=>l.track===`level-${level}`).length,10)
 for(const fixture of catalog.fixtures){
  const rows=Object.fromEntries(fixture.tables.map(t=>[t.name,t.rows.map(r=>Object.fromEntries(t.columns.map((c,i)=>[c,r[i]])))]))
  for(const table of catalog.schema.tables)for(const field of table.fields){
   if(field.key==='PK')assert.equal(new Set(rows[table.name].map(r=>r[field.name])).size,rows[table.name].length)
   if(field.references){const [parent,key]=field.references.split('.');for(const row of rows[table.name])if(row[field.name]!==null)assert.ok(rows[parent].some(p=>p[key]===row[field.name]),`${table.name}.${field.name}`)}
   if(field.key==='FK?')assert.ok(rows[table.name].some(r=>r[field.name]===null),`${table.name}.${field.name} exercises NULL`)
  }
  if(index===0){for(const tx of rows.Transactions){const a=rows.Accounts.find(a=>a.AccountID===tx.AccountID);if(tx.CardID!==null)assert.equal(rows.Cards.find(c=>c.CardID===tx.CardID).AccountID,a.AccountID);if(tx.DeviceID!==null)assert.equal(rows.Devices.find(d=>d.DeviceID===tx.DeviceID).CustomerID,a.CustomerID)}
   for(const alert of rows.FraudAlerts)if(alert.CaseID!==null){const tx=rows.Transactions.find(t=>t.TransactionID===alert.TransactionID);assert.equal(rows.FraudCases.find(c=>c.CaseID===alert.CaseID).CustomerID,rows.Accounts.find(a=>a.AccountID===tx.AccountID).CustomerID)}
  }
  if(index===1){assert.equal(new Set(rows.OverdueAccounts.map(r=>`${r.LoanID}:${r.SnapshotDate}`)).size,rows.OverdueAccounts.length)
   for(const p of rows.Repayments)if(p.InstallmentID!==null)assert.equal(p.LoanID,rows.Installments.find(i=>i.InstallmentID===p.InstallmentID).LoanID)
   for(const p of rows.Repayments){const attributed=rows.RecoveryResults.filter(r=>r.RepaymentID===p.RepaymentID&&r.ResultStatus==='SUCCESS').reduce((s,r)=>s+r.RecoveredAmount,0);assert.ok(attributed<=p.PrincipalPaid+p.InterestPaid)}
  }
  if(index===2){for(const s of rows.LoginSessions)assert.equal(s.UserID,rows.Devices.find(d=>d.DeviceID===s.DeviceID).UserID);for(const t of rows.Transactions)if(t.SessionID!==null)assert.equal(t.UserID,rows.LoginSessions.find(s=>s.SessionID===t.SessionID).UserID)}
 }
})
test('Banking API requires its own enrollment and rejects cross-course lessons',async()=>{
 const store=createStore(':memory:')
 const learner=store.signIn({sub:'banking-learner',email:'banking-learner@example.test',email_verified:true},60000)
 store.setRole(learner.user.email,'plus')
 const calls=[];const server=createAuthServer({store,origin:'http://localhost:4173',advancedRunner:{async close(){},async run(body){calls.push(body);return {result:{columns:[],values:[]}}}}})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=`http://127.0.0.1:${server.address().port}`
 const post=(route,lesson)=>fetch(`${base}/api/practice/${route}/execute`,{method:'POST',headers:{origin:'http://localhost:4173','content-type':'application/json',cookie:`datalab_session=${learner.sessionToken}`},body:JSON.stringify({lessonId:lesson,code:'SELECT 1',check:false})})
 try{
  for(const [i,id] of ids.entries()){
   assert.equal((await post(id,catalogs[i].lessons[0].id)).status,403)
   store.enroll(learner.user.id,'practice/'+id)
   assert.equal((await post(id,catalogs[i].lessons[0].id)).status,200)
   assert.equal((await post(id,catalogs[(i+1)%3].lessons[0].id)).status,400)
   assert.equal((await post(id,'sql-retail-banking-01')).status,400)
   const policy=store.coursePolicies().find(c=>c.id==='practice/'+id);assert.equal(policy.pricing,'members');assert.equal(policy.mode,'approval')
  }
  assert.equal((await post('sql-retail-banking',catalogs[0].lessons[0].id)).status,400);assert.equal(calls.length,3)
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));store.close()}
})
