import {test} from 'node:test'
import assert from 'node:assert/strict'
import {dialectLessons,validateDialectRequest} from './sql-dialect-runner.mjs'

test('dialect comparison uses a fixed lesson catalog and single read queries',()=>{
 for(const [lessonId,lesson] of Object.entries(dialectLessons)){
  for(const engine of ['mysql','sqlserver']){
   assert.equal(validateDialectRequest({lessonId,engine,code:lesson.examples[engine]}),lesson.examples[engine])
  }
 }
 const baseline={lessonId:'sql-intro',engine:'mysql',code:"SELECT ';' AS example;"}
 assert.equal(validateDialectRequest(baseline),baseline.code)
 for(const change of [{lessonId:'constructor'},{engine:'postgresql'},{code:'DELETE FROM orders'},{code:'SELECT 1; SELECT 2'},{code:'SELECT /* comment */ 1'},{code:'SELECT '+'a'.repeat(4000)}]){
  assert.throws(()=>validateDialectRequest({...baseline,...change}),{status:400})
 }
})
