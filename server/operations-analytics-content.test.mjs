import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const {lessons:published}=JSON.parse(readFileSync(new URL('./operations-analytics.json',import.meta.url),'utf8'))
const ls=[...published].sort((a,b)=>a.id.localeCompare(b.id))
const values=n=>ls[n-1].table.rows.map(r=>r[1])
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`)
test('operations syllabus has 17 complete worked Business Operations lessons',()=>{
 assert.deepEqual(ls.map(l=>l.id),Array.from({length:17},(_,i)=>`operations-${String(i+1).padStart(2,'0')}`))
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
test('daily and bottleneck backlog bridges preserve flow conservation',()=>{
 const [opening,incoming,done,ending]=values(1)
 assert.equal(opening+incoming-done,ending)
 assert.deepEqual(ls[0].visual.values,[opening,ending])
 const rows=ls[5].table.rows
 rows.forEach((r,i)=>{
  assert.equal(r[1]+r[2]-r[3],r[4])
  if(i)assert.equal(rows[i-1][4],r[1])
 })
 assert.deepEqual(ls[5].visual.values,rows.map(r=>r[4]))
})
test('SLA, quality, utilization and weighted productivity retain distinct denominators',()=>{
 const [due,onTime,late,open,rework,hours,available]=values(3)
 assert.equal(onTime+late+open,due)
 const done=onTime+late
 assert.equal(onTime/due*100,80)
 assert.equal(rework/done*100,10)
 assert.equal(hours/available*100,90)
 assert.deepEqual(ls[8].visual.values,[onTime,late,open].map(v=>v/due*100))
 const p=ls[6].table.rows
 close(ls[6].visual.values[2],p.reduce((s,r)=>s+r[2],0)/p.reduce((s,r)=>s+r[3],0))
 assert.equal(values(10).reduce((a,b)=>a+b,0),done)
})
test('step means use the same sequential cohort and capacity converts minutes to hours',()=>{
 const steps=ls[4].table.rows
 const active=steps.reduce((s,r)=>s+r[1],0),wait=steps.reduce((s,r)=>s+r[2],0)
 assert.equal(active+wait,160)
 assert.equal(wait/(active+wait)*100,81.25)
 assert.deepEqual(ls[4].visual.values,steps.map(r=>r[2]))
 const [staff,hours,minutes,fraction,demand]=values(8)
 const theoretical=staff*hours*60/minutes
 assert.deepEqual(ls[7].visual.values,[theoretical,theoretical*fraction,demand])
})
test('cost, forecast and improvement scenarios reconcile with explicit assumptions',()=>{
 assert.equal(values(11).reduce((a,b)=>a+b,0)*1e6/90,100000)
 assert.deepEqual(ls[11].visual.values,[550,600,650].map(v=>v*18/60))
 const r=values(15)
 assert.equal(r[0]+r[1]-r[2],r[3])
 close(ls[14].visual.values[2],r[2]+r[6]/2*60/18)
 assert.equal(ls[14].visual.values[0]-ls[14].visual.values[2],5.5)
 const causes=values(13)
 assert.equal(causes.reduce((a,b)=>a+b,0),20)
 assert.equal((causes[0]+causes[1])/20*100,80)
})
