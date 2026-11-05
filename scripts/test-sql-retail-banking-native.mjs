import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createAdvancedRunner,retailBankingCatalog,marketingCatalog,productCatalog} from '../server/sql-advanced-runner.mjs'
for(const line of readFileSync('.env.sql.local','utf8').split('\n')){const i=line.indexOf('=');if(i>0&&!process.env[line.slice(0,i)])process.env[line.slice(0,i)]=line.slice(i+1)}
const expected=JSON.parse(readFileSync('server/sql-retail-banking-expected.json','utf8')),runner=createAdvancedRunner()
if(!runner)throw Error('SQL Server sandbox chưa cấu hình')
try{
 for(const n of [13,33,40]){
  const l=retailBankingCatalog.lessons[n-1],r=await runner.run({lessonId:l.id,code:l.answer,check:true})
  assert.ok(r.tests.length===3&&r.tests.every(t=>t.passed),JSON.stringify(r.tests));console.log(l.id+': grading passes all fixtures')
 }
 const r=expected['sql-retail-banking-13'][0].result
 const values=r.values.map(row=>'('+row.map(v=>v==null?'NULL':String(v)).join(',')+')').join(',')
 const hardcoded=await runner.run({lessonId:'sql-retail-banking-13',code:`SELECT * FROM(VALUES ${values})v(${r.columns.join(',')});`,check:true})
 assert.deepEqual(hardcoded.tests.map(t=>t.passed),[true,false,false]);console.log('Hardcoded sample fails both variant fixtures')
 const bad=retailBankingCatalog.lessons[39].answer.replace("t.transaction_status = 'POSTED'","t.transaction_status IN ('POSTED','PENDING','REVERSED')")
 assert.notEqual(bad,retailBankingCatalog.lessons[39].answer)
 const wrong=await runner.run({lessonId:'sql-retail-banking-40',code:bad,check:true});assert.ok(wrong.tests.some(t=>!t.passed));console.log('Reconciliation rejects pending/reversed postings')
 for(const l of [marketingCatalog.lessons[0],productCatalog.lessons[0]]){
  const result=await runner.run({lessonId:l.id,code:l.answer,check:true});assert.ok(result.tests.every(t=>t.passed));console.log(l.id+': existing course native regression passed')
 }
}finally{await runner.close()}
