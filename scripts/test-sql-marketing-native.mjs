import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createAdvancedRunner,marketingCatalog,advancedCatalog} from '../server/sql-advanced-runner.mjs'
for(const line of readFileSync('.env.sql.local','utf8').split('\n')){const i=line.indexOf('=');if(i>0&&!process.env[line.slice(0,i)])process.env[line.slice(0,i)]=line.slice(i+1)}
const runner=createAdvancedRunner()
if(!runner)throw Error('SQL Server sandbox chưa cấu hình')
try{
 for(const n of [7,27,34,38,40]){
  const lesson=marketingCatalog.lessons[n-1]
  const actual=await runner.run({lessonId:lesson.id,code:lesson.answer,check:true})
  assert.equal(actual.tests.length,3);assert.ok(actual.tests.every(test=>test.passed),JSON.stringify(actual.tests))
  console.log(`${lesson.id}: native grading passes all 3 fixtures`)
 }
 const missingDistinct=await runner.run({lessonId:'sql-marketing-07',code:'SELECT channel_name,channel_type FROM channels;',check:true})
 assert.deepEqual(missingDistinct.tests.map(t=>t.passed),[true,false,false])
 const wrong=await runner.run({lessonId:'sql-marketing-01',code:'SELECT 1 AS wrong;',check:true})
 assert.ok(wrong.tests.every(t=>!t.passed))
 // The shared runner still picks the legacy fixture and answer key for existing SQL classes.
 const old=advancedCatalog.lessons.find(l=>l.id==='sql-adv-join-01')
 const regression=await runner.run({lessonId:old.id,code:old.answer,check:true})
 assert.ok(regression.tests.every(t=>t.passed))
 console.log('Native Marketing grading, missing DISTINCT detection, incorrect output and advanced SQL regression pass.')
}finally{await runner.close()}
