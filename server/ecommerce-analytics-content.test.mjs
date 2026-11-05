import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const {lessons:published}=JSON.parse(readFileSync(new URL('./ecommerce-analytics.json',import.meta.url),'utf8'))
const ls=[...published].sort((a,b)=>a.id.localeCompare(b.id))
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`)
test('16 ecommerce lessons have complete worked teaching material',()=>{
 assert.deepEqual(ls.map(l=>l.id),Array.from({length:16},(_,i)=>`ecommerce-${String(i+1).padStart(2,'0')}`))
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
test('monthly KPI, category, SKU and contribution totals reconcile',()=>{
 const v=ls[2].table.rows.map(r=>r[1])
 assert.deepEqual(ls[2].visual.values,[v[0],v[0]-v[1],v[0]-v[1]-v[2]])
 assert.equal(v[0]-v[1]-v[2],280)
 assert.equal(v[6]/v[5]*100,4.5)
 assert.equal(v[4]/v[3]*100,8)
 assert.equal(v[8]/v[7]*100,18.75)
 const categories=ls[4].table.rows,sku=ls[5].table.rows,final=ls[13].table.rows
 assert.equal(categories.reduce((s,r)=>s+r[2],0),280)
 assert.equal(sku.reduce((s,r)=>s+r[1],0),280)
 assert.equal(sku[0][1]+sku[2][1],categories[0][2])
 assert.equal(sku[1][1],categories[1][2])
 assert.ok(sku.every((r,i)=>i===0||r[1]<=sku[i-1][1]))
 assert.deepEqual(ls[5].visual.values,sku.map(r=>r[1]))
 final.forEach((r,i)=>{
  assert.equal(r[1],categories[i][2])
  close(r[2]/r[1]*100,ls[13].visual.values[i])
 })
 const profit=ls[11].table.rows.map(r=>r[1])
 const contribution=profit[0]-profit[1]-profit[2]-profit[3]-profit[4]
 assert.equal(contribution,final.reduce((s,r)=>s+r[2],0))
 assert.deepEqual(ls[11].visual.values,[profit[0],contribution,contribution-profit[5]])
})
test('funnel nests users, basket calculations preserve direction and baseline',()=>{
 const f=ls[8]
 assert.deepEqual(f.visual.values,f.table.rows.map(r=>r[1]))
 assert.ok(f.visual.values.every((v,i,a)=>i===0||v<=a[i-1]))
 const [a,b,both,total]=ls[9].table.rows.map(r=>r[1])
 assert.deepEqual(ls[9].visual.values,[both/a*100,both/b*100])
 assert.equal(both/total,0.3)
 close((both/a)/(b/total),1.5)
})
test('fulfillment distinguishes overlapping return/refund subsets from delivery status',()=>{
 const l=ls[10],r=l.table.rows.map(r=>r[1])
 assert.equal(r[0]+r[1]+r[2],1000)
 assert.deepEqual(l.visual.values,r.slice(0,3))
 assert.equal(r[3]/r[0]*100,10)
 assert.equal(r[4]/1000*100,8)
})
