import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createAdvancedRunner,bankingCatalogs} from '../server/sql-advanced-runner.mjs'
for(const line of readFileSync('.env.sql.local','utf8').split('\n')){const i=line.indexOf('=');if(i>0&&!process.env[line.slice(0,i)])process.env[line.slice(0,i)]=line.slice(i+1)}
const runner=createAdvancedRunner();if(!runner)throw Error('SQL Server sandbox chưa cấu hình')
try{
 for(const [dataset,catalog] of Object.entries(bankingCatalogs)){
  if(process.env.BANKING_DATASET&&process.env.BANKING_DATASET!==dataset)continue
  const expected={};let next=0
  async function worker(){while(next<catalog.lessons.length){const lesson=catalog.lessons[next++];expected[lesson.id]=[];for(let i=0;i<catalog.fixtures.length;i++){
   const actual=await runner.validateReference(lesson,i)
   const columns=lesson.instruction.match(/Kết quả cần có các cột: ([^.]+)\./)[1].split(',').map(s=>s.trim())
   assert.deepEqual(actual.result.columns,columns,lesson.id)
   expected[lesson.id].push({result:actual.result,inspections:actual.inspections})
  }console.log(`${lesson.id}: 3 native fixtures passed`)}}
  await Promise.all([worker(),worker()])
  const path=`server/sql-${dataset}-expected.json`
  if(process.argv.includes('--write'))writeFileSync(path,JSON.stringify(expected,null,2)+'\n')
  else assert.deepEqual(expected,JSON.parse(readFileSync(path,'utf8')))
 }
}finally{await runner.close()}
