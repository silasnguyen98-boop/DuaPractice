import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createAdvancedRunner,creditCatalog,retailBankingCatalog,marketingCatalog} from '../server/sql-advanced-runner.mjs'
for(const line of readFileSync('.env.sql.local','utf8').split('\n')){const i=line.indexOf('=');if(i>0&&!process.env[line.slice(0,i)])process.env[line.slice(0,i)]=line.slice(i+1)}
const expected=JSON.parse(readFileSync('server/sql-credit-expected.json','utf8')),runner=createAdvancedRunner();if(!runner)throw Error('SQL Server sandbox chưa cấu hình')
try{
 for(const n of [21,31,35]){
  const l=creditCatalog.lessons[n-1],r=await runner.run({lessonId:l.id,code:l.answer,check:true})
  assert.ok(r.tests.length===3&&r.tests.every(t=>t.passed),JSON.stringify(r.tests));console.log(l.id+': native grading passed')
 }
 const r=expected['sql-credit-31'][0].result,values=r.values.map(row=>'('+row.map(v=>v==null?'NULL':String(v)).join(',')+')').join(',')
 const hardcoded=await runner.run({lessonId:'sql-credit-31',code:`SELECT * FROM(VALUES ${values})v(${r.columns.join(',')});`,check:true})
 assert.deepEqual(hardcoded.tests.map(t=>t.passed),[true,false,false]);console.log('Hardcoded NPL result rejected on both variants')
 const original=creditCatalog.lessons[34].answer,bad=original.replace("status = 'SUCCESS'","status IN ('SUCCESS','FAILED','REVERSED')");assert.notEqual(bad,original)
 const wrong=await runner.run({lessonId:'sql-credit-35',code:bad,check:true});assert.ok(wrong.tests.some(t=>!t.passed));console.log('Reconciliation rejects failed and reversed collections')
 for(const l of [retailBankingCatalog.lessons[12],marketingCatalog.lessons[0]]){
  const r=await runner.run({lessonId:l.id,code:l.answer,check:true});assert.ok(r.tests.every(t=>t.passed));console.log(l.id+': existing native course regression passed')
 }
}finally{await runner.close()}
