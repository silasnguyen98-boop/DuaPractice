import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { createAdvancedRunner,advancedCatalog } from '../server/sql-advanced-runner.mjs'
for(const line of readFileSync('.env.sql.local','utf8').split('\n')){const i=line.indexOf('=');if(i>0&&!process.env[line.slice(0,i)])process.env[line.slice(0,i)]=line.slice(i+1)}
const runner=createAdvancedRunner()
const lesson=id=>advancedCatalog.lessons.find(l=>l.id===id)
async function pass(id){const l=lesson(id),r=await runner.run({lessonId:id,code:l.answer,check:true});assert.ok(r.tests.every(t=>t.passed),JSON.stringify(r.tests));return r}
try{
 await pass('sql-adv-join-01')
 await pass('sql-adv-temporary-10')
 await pass('sql-adv-procedures-01')
 const fake=await runner.run({lessonId:'sql-adv-procedures-01',code:"SELECT OrderID,OrderDate,Revenue FROM Orders WHERE OrderDate>='2026-01-01' AND OrderDate<'2026-03-01';",check:true})
 assert.ok(fake.tests.some(t=>!t.passed),'Missing procedure must fail even if result matches')
 await pass('sql-adv-control-05')
 await pass('sql-adv-control-06')
 const plan=await pass('sql-adv-dynamic-08')
 assert.ok(plan.plans.some(p=>p.includes('ShowPlanXML')))
 const mutated=await runner.run({lessonId:'sql-adv-control-04',code:'UPDATE Accounts SET Balance=999; SELECT AccountID,Balance FROM Accounts;',check:false})
 assert.equal(mutated.result.values[0][1],999)
 const fresh=await runner.run({lessonId:'sql-adv-control-04',code:'SELECT AccountID,Balance FROM Accounts ORDER BY AccountID;',check:false})
 assert.deepEqual(fresh.result.values,[[1,1000],[2,500],[3,0]])
 await assert.rejects(()=>runner.run({lessonId:'sql-adv-control-04',code:'BEGIN TRAN; UPDATE Accounts SET Balance=1; SELECT AccountID,Balance FROM Accounts;',check:false}),/transaction mở/i)
 await assert.rejects(()=>runner.run({lessonId:'sql-adv-join-01',code:'CREATE DATABASE escape_test; SELECT 1;',check:false}),/permission|denied/i)
 await assert.rejects(()=>runner.run({lessonId:'sql-adv-join-01',code:"WAITFOR DELAY '00:00:12'; SELECT 1;",check:false}),/timeout|time|cancel/i)
 await assert.rejects(()=>runner.run({lessonId:'sql-adv-join-01',code:'SELECT a.EmployeeID FROM Employees a CROSS JOIN Employees b CROSS JOIN Employees c CROSS JOIN Employees d CROSS JOIN Employees e;',check:false}),/1000 dòng/)
 await pass('sql-adv-window-05')
 console.log('Native SQL Server: procedures, table variables/temp scope, transactions/state, plans, data reset, permission boundary, cancellation and row limit pass.')
}finally{await runner.close()}
