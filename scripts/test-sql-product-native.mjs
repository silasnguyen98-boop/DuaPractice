import assert from 'node:assert/strict'
import {createAdvancedRunner,productCatalog,marketingCatalog,advancedCatalog} from '../server/sql-advanced-runner.mjs'
import {readFileSync} from 'node:fs'
const expected=JSON.parse(readFileSync(new URL('../server/sql-product-expected.json',import.meta.url),'utf8'))
const runner=createAdvancedRunner()
if(!runner)throw Error('SQL Server sandbox chưa cấu hình')
try{
 for(const n of [13,18,32,38,40]){
  const lesson=productCatalog.lessons[n-1],result=await runner.run({lessonId:lesson.id,code:lesson.answer,check:true})
  assert.equal(result.tests.length,3);assert.ok(result.tests.every(t=>t.passed),JSON.stringify(result.tests))
  console.log(`${lesson.id}: native grading passes all three fixtures`)
 }
 const first=expected['sql-product-02'][0].result
 const values=first.values.map(row=>'('+row.map(v=>typeof v==='number'?v:"'"+v.replaceAll("'","''")+"'").join(',')+')').join(',')
 const hardcoded=await runner.run({lessonId:'sql-product-02',code:`SELECT * FROM (VALUES ${values}) v(${first.columns.join(',')});`,check:true})
 assert.deepEqual(hardcoded.tests.map(t=>t.passed),[true,false,false])
 const duplicates=await runner.run({lessonId:'sql-product-06',code:'SELECT CAST(event_time AS DATE) activity_date,COUNT(user_id) dau FROM events GROUP BY CAST(event_time AS DATE);',check:true})
 assert.ok(duplicates.tests.every(t=>!t.passed))
 const wrong=await runner.run({lessonId:'sql-product-32',code:'SELECT SUM(amount) mrr_usd FROM payments;',check:true})
 assert.ok(wrong.tests.every(t=>!t.passed))
 for(const lesson of [marketingCatalog.lessons[0],advancedCatalog.lessons.find(l=>l.id==='sql-adv-join-01')]){
  const regression=await runner.run({lessonId:lesson.id,code:lesson.answer,check:true})
  assert.ok(regression.tests.every(t=>t.passed),lesson.id)
 }
 console.log('Native grading rejects hardcoded results, duplicate active-user counts and payment-based MRR; Marketing and advanced SQL regressions pass.')
}finally{await runner.close()}
