import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const content=JSON.parse(readFileSync(new URL('./banking-analytics.json',import.meta.url),'utf8'))
const ls=[...content.lessons].sort((a,b)=>a.id.localeCompare(b.id))
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`)
test('banking syllabus has 16 complete independently tracked lessons',()=>{
 assert.deepEqual(ls.map(l=>l.id),Array.from({length:16},(_,i)=>`banking-${String(i+1).padStart(2,'0')}`))
 for(const l of ls){
  assert.ok(l.goals.length>=2,l.id)
  assert.ok(l.story.question&&l.story.answer,l.id)
  assert.equal(l.sections.length,4)
  assert.ok(l.sections[2].text.includes('Bước 1'),l.id)
  assert.ok(l.table.rows.every(r=>r.length===l.table.columns.length),l.id)
  assert.ok(l.pitfall,l.id)
  if(l.visual.kind!=='flow'){
   assert.equal(l.visual.values.length,l.visual.labels.length)
   assert.ok(l.visual.values.every(v=>Number.isFinite(v)&&v>=0))
  }
 }
})
test('deposit and loan totals reconcile across KPI, portfolio and branch examples',()=>{
 const m=ls[2].table.rows.map(r=>r[1])
 const deposit=ls[5].table.rows
 assert.equal(deposit.reduce((s,r)=>s+r[2],0),m[1])
 close(deposit[0][2]/m[1]*100,ls[5].visual.values[1])
 const portfolio=ls[6].table.rows,branches=ls[10].table.rows
 assert.equal(portfolio.reduce((s,r)=>s+r[1],0),m[2])
 assert.equal(portfolio.reduce((s,r)=>s+r[2],0),m[3])
 assert.equal(branches.reduce((s,r)=>s+r[1],0),m[1])
 assert.equal(branches.reduce((s,r)=>s+r[2],0),m[2])
 assert.equal(branches.reduce((s,r)=>s+r[3],0),m[3])
 for(const [i,r] of branches.entries())close(r[3]/r[2]*100,ls[10].visual.values[i])
 assert.deepEqual(ls[2].visual.values,[m[0]/m[1]*100,m[2]/m[1]*100,m[3]/m[2]*100])
 close((m[4]-m[5])/m[6]*12*100,4)
})
test('risk buckets preserve balances and separate observed NPL from supplied PD',()=>{
 const rows=ls[7].table.rows,total=rows.reduce((s,r)=>s+r[1],0)
 assert.equal(total,800)
 assert.equal(rows.slice(1).reduce((s,r)=>s+r[1],0)/total*100,12.5)
 assert.equal(rows.slice(2).reduce((s,r)=>s+r[1],0)/total*100,7.5)
 assert.equal(rows.at(-1)[1]/total*100,3)
 assert.ok(ls[7].sections[2].text.includes('0,8 triệu'))
 assert.ok(ls[7].sections[2].text.includes('Không suy ra PD này từ bảng snapshot'))
 close(0.02*0.4*100,0.8)
})
test('transaction, penetration, retention and final customer rates preserve denominators',()=>{
 const txn=ls[8].table.rows
 close(txn[0][1]/txn.reduce((s,r)=>s+r[1],0)*100,ls[8].visual.values[0])
 close(txn[0][2]/txn.reduce((s,r)=>s+r[2],0)*100,ls[8].visual.values[1])
 const p=ls[9].table.rows.map(r=>r[1])
 assert.equal(p[0]+p[1]-p[2],700)
 close(p[3]/1000*100,ls[9].visual.values[1])
 const r=ls[11].table.rows,total=r.reduce((s,row)=>s+row[1],0)
 assert.equal(total,700)
 r.forEach((row,i)=>close(row[1]/total*100,ls[11].visual.values[i]))
 const final=ls[13].table.rows
 final.forEach((row,i)=>close(row[5]/row[4]*100,ls[13].visual.values[i]))
 close(final.reduce((s,r)=>s+r[5],0)/final.reduce((s,r)=>s+r[4],0)*100,ls[13].visual.values[2])
})
