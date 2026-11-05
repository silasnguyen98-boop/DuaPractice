import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createAdvancedRunner,productCatalog} from '../server/sql-advanced-runner.mjs'
assert.equal(productCatalog.lessons.length,40)
assert.equal(productCatalog.fixtures.length,3)
const runner=createAdvancedRunner()
if(!runner)throw Error('SQL Server sandbox chưa cấu hình')
const expected={}
try{
 for(const lesson of productCatalog.lessons){
  expected[lesson.id]=[]
  for(let index=0;index<3;index++){
   const actual=await runner.validateReference(lesson,index)
   const columns=lesson.instruction.match(/Kết quả cần có các cột: ([^.]+)\./)[1].split(',').map(c=>c.trim())
   assert.deepEqual(actual.result.columns,columns,lesson.id)
   assert.ok(actual.result.values.length,`${lesson.id}: expected at least one result row`)
   expected[lesson.id].push({result:actual.result,inspections:actual.inspections})
  }
  console.log(`${lesson.id}: 3 native SQL Server fixtures passed`)
 }
 const output=process.argv.find(arg=>arg.startsWith('--write='))?.slice(8)
 if(output)writeFileSync(output,JSON.stringify(expected,null,2)+'\n')
 else assert.deepEqual(expected,JSON.parse(readFileSync(new URL('../server/sql-product-expected.json',import.meta.url),'utf8')))
 console.log('40 answers, 120 native SQL Server fixture runs passed.')
}finally{await runner.close()}
