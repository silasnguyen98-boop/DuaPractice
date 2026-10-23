import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {createAdvancedRunner,marketingCatalog} from '../server/sql-advanced-runner.mjs'
for(const line of readFileSync('.env.sql.local','utf8').split('\n')){const i=line.indexOf('=');if(i>0&&!process.env[line.slice(0,i)])process.env[line.slice(0,i)]=line.slice(i+1)}
assert.equal(marketingCatalog.lessons.length,40)
assert.equal(marketingCatalog.fixtures.length,3)
assert.equal(new Set(marketingCatalog.lessons.map(l=>l.id)).size,40)
const runner=createAdvancedRunner()
if(!runner)throw Error('SQL Server sandbox chưa cấu hình')
const expected={};let runs=0
let checkpoint={}
try{checkpoint=JSON.parse(readFileSync('/tmp/sql-marketing-validation-checkpoint.json','utf8'))}catch{}
const runnerSource=readFileSync('server/sql-advanced-runner.mjs','utf8')
try{
 for(const lesson of marketingCatalog.lessons){
  const digest=createHash('sha256').update(JSON.stringify({fixtures:marketingCatalog.fixtures,answer:lesson.answer,tables:lesson.tables,runnerSource})).digest('hex')
  if(checkpoint[lesson.id]?.digest===digest){expected[lesson.id]=checkpoint[lesson.id].results;runs+=3;console.log(`${lesson.id}: 3 native fixtures cached`);continue}
  expected[lesson.id]=[]
  for(let index=0;index<marketingCatalog.fixtures.length;index++){
   const actual=await runner.validateReference(lesson,index)
   assert.ok(actual.result.columns.length,lesson.id)
   expected[lesson.id].push({result:actual.result,inspections:actual.inspections});runs++
  }
  checkpoint[lesson.id]={digest,results:expected[lesson.id]};writeFileSync('/tmp/sql-marketing-validation-checkpoint.json',JSON.stringify(checkpoint))
  console.log(`${lesson.id}: 3 native SQL Server fixtures passed`)
 }
 if(process.argv.includes('--write'))writeFileSync('server/sql-marketing-expected.json',JSON.stringify(expected,null,2)+'\n')
 else assert.deepEqual(expected,JSON.parse(readFileSync('server/sql-marketing-expected.json','utf8')),'Reference key needs regeneration')
 await import('./audit-sql-marketing.mjs')
 console.log(`${marketingCatalog.lessons.length} answers, ${runs} native fixture runs passed.`)
}finally{await runner.close()}
