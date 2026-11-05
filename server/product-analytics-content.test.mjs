import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const {lessons:published}=JSON.parse(readFileSync(new URL('./product-analytics.json',import.meta.url),'utf8'))
const ls=[...published].sort((a,b)=>a.id.localeCompare(b.id))
const v=n=>ls[n-1].table.rows.map(r=>r[1])
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`)
test('product syllabus contains 18 complete worked lessons',()=>{
 assert.deepEqual(ls.map(l=>l.id),Array.from({length:18},(_,i)=>`product-${String(i+1).padStart(2,'0')}`))
 for(const l of ls){
  assert.ok(l.goals.length>=2&&l.story.question&&l.story.answer,l.id)
  assert.equal(l.sections.length,4)
  assert.ok(l.sections[2].text.includes('Bước 1')&&l.pitfall,l.id)
  assert.ok(l.table.rows.every(r=>r.length===l.table.columns.length),l.id)
  if(l.visual.kind!=='flow'){
   assert.equal(l.visual.values.length,l.visual.labels.length)
   assert.ok(l.visual.values.every(v=>Number.isFinite(v)&&v>=0))
  }
 }
})
test('activation, funnel and final case reconcile by channel and step',()=>{
 const first=v(1),funnel=v(9),sources=ls[5].table.rows,final=ls[15].table.rows
 assert.deepEqual(first,funnel)
 assert.deepEqual(ls[8].visual.values,funnel)
 final.forEach((r,i)=>{
  assert.equal(r[1],sources[i][1])
  assert.equal(r[4],sources[i][2])
  close(r[4]/r[1]*100,ls[15].visual.values[i])
 })
 assert.deepEqual([1,2,3,4].map(j=>final.reduce((s,r)=>s+r[j],0)),funnel)
 assert.equal(final.reduce((s,r)=>s+r[4],0)/final.reduce((s,r)=>s+r[1],0)*100,40)
})
test('active windows, engagement and feature adoption preserve eligible denominators',()=>{
 const [d,w,m,cohort,activated]=v(3)
 assert.ok(d<=w&&w<=m)
 assert.equal(d/m*100,25)
 assert.equal(activated/cohort*100,40)
 const [users,sessions,events]=v(7)
 assert.deepEqual(ls[6].visual.values,[sessions/users,events/users])
 const [eligible,exposed,used,repeat]=v(8)
 assert.ok(repeat<=used&&used<=exposed&&exposed<=eligible)
 assert.equal(used/eligible*100,36)
 assert.equal(used/exposed*100,60)
})
test('retention and segmentation remain cohort-based, distinct from inactivity',()=>{
 assert.deepEqual(ls[9].visual.values,v(10).map(x=>x/1000*100))
 const inactive=v(11),total=inactive.reduce((a,b)=>a+b,0)
 assert.deepEqual(ls[10].visual.values,inactive.map(x=>x/total*100))
 const segments=ls[11].table.rows
 segments.forEach((r,i)=>close(r[2]/r[1]*100,ls[11].visual.values[i]))
 assert.equal(segments.reduce((s,r)=>s+r[2],0)/segments.reduce((s,r)=>s+r[1],0)*100,53.75)
 assert.ok(ls[9].sections[2].text.includes('không bắt buộc giảm đều'))
})
test('experiment uncertainty and monetization are consistent with displayed counts',()=>{
 const rows=ls[12].table.rows,[a,b]=rows.map(r=>r[2]/r[1])
 assert.deepEqual(ls[12].visual.values,[a*100,b*100])
 const se=Math.sqrt(a*(1-a)/rows[0][1]+b*(1-b)/rows[1][1])
 assert.ok(b-a-1.96*se<0)
 assert.ok(b-a+1.96*se>0)
 assert.ok(ls[12].sections[2].text.includes('−0,32 đến 8,32'))
 const [active,paying,revenue,free,upgraded]=v(14)
 assert.deepEqual(ls[13].visual.values,[revenue*1000/active,revenue*1000/paying])
 assert.equal(upgraded/free*100,10)
})
