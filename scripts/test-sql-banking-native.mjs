import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createAdvancedRunner,bankingCatalogs} from '../server/sql-advanced-runner.mjs'
for(const line of readFileSync('.env.sql.local','utf8').split('\n')){const i=line.indexOf('=');if(i>0&&!process.env[line.slice(0,i)])process.env[line.slice(0,i)]=line.slice(i+1)}
const runner=createAdvancedRunner();if(!runner)throw Error('SQL sandbox chưa cấu hình')
try{
 for(const catalog of Object.values(bankingCatalogs)){
  const lesson=catalog.lessons[10]
  const good=await runner.run({lessonId:lesson.id,code:lesson.answer,check:true});assert.equal(good.tests.length,3);assert.ok(good.tests.every(t=>t.passed),lesson.id)
  // Literal fixture-zero IDs must fail the other independent fixtures.
  const first=good.result;const literal=v=>v===null?'NULL':typeof v==='number'?String(v):"N'"+String(v).replaceAll("'","''")+"'"
  const code=first.values.map(row=>'SELECT '+row.map((v,i)=>literal(v)+' AS ['+first.columns[i]+']').join(',')).join(' UNION ALL ')
  const bad=await runner.run({lessonId:lesson.id,code,check:true});assert.equal(bad.tests[0].passed,true);assert.ok(bad.tests.slice(1).some(t=>!t.passed))
  console.log(`${lesson.datasetId}: native grading accepts reference and rejects hardcoded fixture-zero output`)
 }
}finally{await runner.close()}
