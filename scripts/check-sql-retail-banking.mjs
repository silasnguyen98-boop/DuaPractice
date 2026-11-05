import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createAdvancedRunner,retailBankingCatalog} from '../server/sql-advanced-runner.mjs'
for(const line of readFileSync('.env.sql.local','utf8').split('\n')){const i=line.indexOf('=');if(i>0&&!process.env[line.slice(0,i)])process.env[line.slice(0,i)]=line.slice(i+1)}
const runner=createAdvancedRunner();if(!runner)throw Error('SQL Server sandbox chưa cấu hình')
const expected={}
try{
 let next=0
 async function worker(){while(next<retailBankingCatalog.lessons.length){
  const lesson=retailBankingCatalog.lessons[next++]
  expected[lesson.id]=[]
  for(let i=0;i<3;i++){
   const actual=await runner.validateReference(lesson,i)
   const columns=lesson.instruction.match(/Kết quả cần có các cột: ([^.]+)\./)[1].split(',').map(s=>s.trim())
   assert.deepEqual(actual.result.columns,columns,lesson.id)
   assert.ok(actual.result.values.length,`${lesson.id}: fixture ${i} should exercise the answer`)
   expected[lesson.id].push({result:actual.result,inspections:actual.inspections})
  }
  console.log(`${lesson.id}: 3 native fixtures passed`)
 }}
 await Promise.all([worker(),worker()])
 if(process.argv.includes('--write'))writeFileSync('server/sql-retail-banking-expected.json',JSON.stringify(expected,null,2)+'\n')
 else assert.deepEqual(expected,JSON.parse(readFileSync('server/sql-retail-banking-expected.json','utf8')))
 console.log('40 answers × 3 SQL Server fixtures passed')
}finally{await runner.close()}
