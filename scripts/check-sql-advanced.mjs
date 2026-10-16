import { readFileSync,writeFileSync } from 'node:fs'
import { createAdvancedRunner,advancedCatalog } from '../server/sql-advanced-runner.mjs'
for(const line of readFileSync('.env.sql.local','utf8').split('\n')){const i=line.indexOf('=');if(i>0&&!process.env[line.slice(0,i)])process.env[line.slice(0,i)]=line.slice(i+1)}
const runner=createAdvancedRunner()
if(!runner)throw new Error('SQL Server sandbox chưa cấu hình')
const onlyObjects=process.argv.includes('--only-objects')
const expected=onlyObjects?JSON.parse(readFileSync('server/sql-advanced-expected.json','utf8')):{};let total=0
const lessons=advancedCatalog.lessons.filter(l=>!onlyObjects||l.checks.some(c=>c.kind==='call'))
try{
 let next=0
 async function worker(){
  while(next<lessons.length){
   const lesson=lessons[next++]
   expected[lesson.id]=[]
   for(let index=0;index<advancedCatalog.fixtures.length;index++){
    const actual=await runner.validateReference(lesson,index)
    if(actual.inspections.some(x=>typeof x.value==='boolean'&&!x.value))throw new Error(lesson.id+': inspection failed '+JSON.stringify(actual.inspections))
    expected[lesson.id].push({result:actual.result,inspections:actual.inspections});total++
   }
   console.log(lesson.id+' passes 3 native SQL Server fixtures')
  }
 }
 const results=await Promise.allSettled(Array.from({length:process.argv.includes('--parallel')?2:1},()=>worker()))
 const failed=results.find(result=>result.status==='rejected')
 if(failed)throw failed.reason
 if(process.argv.includes('--write'))writeFileSync('server/sql-advanced-expected.json',JSON.stringify(expected,null,2)+'\n')
 console.log(`${lessons.length} answers; ${total} native fixture runs pass.`)
}finally{await runner.close()}
