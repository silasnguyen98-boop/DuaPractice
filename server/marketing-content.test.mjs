import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const content=JSON.parse(readFileSync(new URL('./data-driven-marketing.json',import.meta.url),'utf8'))
const lesson=id=>content.lessons.find(l=>l.id===id)
test('all existing Marketing lesson IDs retain complete teaching material',()=>{
 assert.deepEqual(content.lessons.map(l=>l.id),Array.from({length:13},(_,i)=>`ddm-${String(i+1).padStart(2,'0')}`))
 for(const l of content.lessons){
  assert.ok(l.goals.length>=2,l.id)
  assert.ok(l.story.question&&l.story.answer&&l.story.scene,l.id)
  assert.ok(l.table.rows.length>1,l.id)
  assert.ok(l.table.rows.every(row=>row.length===l.table.columns.length),l.id)
  assert.ok(l.pitfall,l.id)
  assert.equal(l.sections.length,4,l.id)
  if(l.visual.kind==='flow')assert.ok(l.visual.steps.length>1,l.id)
  else{
   assert.equal(l.visual.values.length,l.visual.labels.length,l.id)
   assert.ok(l.visual.values.every(n=>Number.isFinite(n)&&n>=0),l.id)
   for(const v of l.visual.views??[])assert.equal(v.values.length,l.visual.labels.length,l.id)
  }
 }
})
test('weighted CTR illustration uses counts, not an average of rates',()=>{
 const l=lesson('ddm-03'),rows=l.table.rows
 const rate=rows.reduce((s,r)=>s+r[2],0)/rows.reduce((s,r)=>s+r[1],0)*100
 assert.ok(Math.abs(rate-l.visual.values[2])<1e-10)
 assert.notEqual(rate,(l.visual.values[0]+l.visual.values[1])/2)
})
test('social and ad measure switches reconcile with the displayed source table',()=>{
 const social=lesson('ddm-05')
 assert.deepEqual(social.visual.views[0].values,social.table.rows.map(row=>row[2]))
 assert.deepEqual(social.visual.views[1].values,social.table.rows.map(row=>row[4]))
 const ads=lesson('ddm-06')
 assert.deepEqual(ads.visual.views[0].values,ads.table.rows.map(row=>1000000/row[2]))
 assert.deepEqual(ads.visual.views[1].values,ads.table.rows.map(row=>1000000/row[3]))
})
test('website rates and funnel preserve their denominator',()=>{
 const web=lesson('ddm-07')
 assert.deepEqual(web.visual.values,web.table.rows.slice(0,2).map(row=>row[3]/row[1]*100))
 const funnel=lesson('ddm-08')
 assert.deepEqual(funnel.visual.values,funnel.table.rows.map(row=>row[1]))
 assert.ok(funnel.visual.values.every((n,i,values)=>i===0||n<=values[i-1]))
})
test('budget bridge reconciles and final case does not fabricate revenue',()=>{
 const budget=lesson('ddm-10').table.rows.map(row=>row[1])
 assert.equal(budget[0]-budget[1],budget[2])
 assert.equal(budget[2]-budget[3]-budget[4],budget[5])
 const final=lesson('ddm-13')
 assert.deepEqual(final.visual.values,final.table.rows.map(row=>row[5]))
 assert.ok(final.table.rows.every(row=>row[5]<=row[4]&&row[4]<=row[3]))
 assert.ok(final.sections[3].text.includes('quyết định có điều kiện'))
})
