import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { createAdvancedRunner } from '../server/sql-advanced-runner.mjs'
const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'))
const topics=read('../src/sqlAnalystAdvancedTopics.json')
const native=read('../server/sql-theory-catalog.json')
const fixtures=read('../src/sqlAdvancedData.json')[0].tables
const rows=name=>fixtures.find(t=>t.name===name).rows.map(row=>Object.fromEntries(fixtures.find(t=>t.name===name).columns.map((c,i)=>[c,row[i]])))
assert.equal(topics.length,46)
assert.equal(new Set(topics.map(t=>t.id)).size,46)
assert.deepEqual([...new Set(topics.map(t=>t.category))].map(c=>topics.filter(t=>t.category===c).length),[7,6,5,6,5,6,6,5])
const snapshots={}
const runner=createAdvancedRunner()
assert(runner,'SQL Server environment is required')
try {
 for(const topic of topics){
  assert.equal(native.find(l=>l.id===topic.id).answer,topic.example)
  const {result,plans}=await runner.run({lessonId:topic.id,code:topic.example,check:false})
  assert(result.columns.length>0,topic.id)
  snapshots[topic.id]={sqlHash:createHash('sha256').update(topic.example).digest('hex'),result,operators:[...new Set((plans??[]).flatMap(xml=>[...xml.matchAll(/PhysicalOp="([^"]+)"/g)].map(m=>m[1])))]}
  if(topic.id==='sql-da-advanced-06-03')assert(plans.some(p=>p.includes('ShowPlanXML')))
  if(topic.id==='sql-da-advanced-07-05'){assert.deepEqual(result.values[0].slice(0,3),[3,2,1]);assert(Math.abs(Number(result.values[0][3])-1/3)<1e-6)}
  if(topic.id==='sql-da-advanced-08-05'){
   const paid=rows('Orders').filter(o=>o.Status==='Paid'&&o.OrderDate>='2026-01-01'&&o.OrderDate<'2026-04-01')
   assert.equal(result.values.length,3)
   assert.equal(result.values.reduce((sum,row)=>sum+Number(row[result.columns.indexOf('Revenue')]),0),paid.reduce((sum,o)=>sum+o.Revenue,0))
   assert.equal(result.values.reduce((sum,row)=>sum+Number(row[result.columns.indexOf('PaidOrders')]),0),paid.length)
  }
  console.log('PASS',topic.id,topic.title)
 }
} finally {await runner.close()}
if(process.env.SQL_THEORY_SNAPSHOT_PATH)writeFileSync(process.env.SQL_THEORY_SNAPSHOT_PATH,JSON.stringify(snapshots,null,2)+'\n')
console.log('46 examples passed on SQL Server; chapter counts, funnel, revenue reconciliation and execution plan verified.')
