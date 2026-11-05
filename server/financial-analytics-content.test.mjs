import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const content=JSON.parse(readFileSync(new URL('./financial-analytics.json',import.meta.url),'utf8'))
const lessons=[...content.lessons].sort((a,b)=>a.id.localeCompare(b.id))
const values=n=>lessons[n-1].table.rows.map(r=>r[1])
test('finance syllabus has 15 unique complete worked lessons',()=>{
 assert.deepEqual(lessons.map(l=>l.id),Array.from({length:15},(_,i)=>`finance-${String(i+1).padStart(2,'0')}`))
 for(const l of lessons){
  assert.ok(l.goals.length>=2,l.id)
  assert.ok(l.story.question&&l.story.answer,l.id)
  assert.equal(l.sections.length,4)
  assert.ok(l.sections[2].text.includes('Bước 1'),l.id)
  assert.ok(l.pitfall,l.id)
  assert.ok(l.table.rows.every(r=>r.length===l.table.columns.length),l.id)
  if(l.visual.kind!=='flow'){
   assert.equal(l.visual.values.length,l.visual.labels.length)
   assert.ok(l.visual.values.every(v=>Number.isFinite(v)&&v>=0))
  }
 }
})
test('P&L, balance sheet and cash flow reconcile across lessons',()=>{
 const [revenue,cogs,opex,dep,interest,tax]=values(3)
 const net=revenue-cogs-opex-interest-tax
 assert.equal(net,28)
 const b=lessons[7].table.rows
 for(const col of [1,2])assert.equal(b.slice(0,4).reduce((s,r)=>s+r[col],0),b.slice(4).reduce((s,r)=>s+r[col],0))
 assert.equal(b[6][2]-b[6][1],net)
 assert.equal(b[3][1]+20-dep,b[3][2])
 const cash=net+dep-(b[1][2]-b[1][1])-(b[2][2]-b[2][1])+(b[4][2]-b[4][1])
 assert.equal(cash,8)
 assert.equal(b[0][1]+cash-20+15,b[0][2])
 assert.deepEqual(lessons[0].visual.values,[b[0][1],b[0][2]])
})
test('break-even cases and budget bridge preserve their formulas',()=>{
 for(const r of lessons[6].table.rows){
  assert.equal(r[2],r[1]*0.3)
  assert.equal(r[3],r[1]*0.18)
 }
 const budget=lessons[8].table.rows
 for(const col of [1,2])assert.equal(budget[0][col]-budget[1][col]-budget[2][col],budget[3][col])
})
test('working capital cycle uses credit purchases consistently',()=>{
 const [, ,ar,inv,ap,revenue,cogs,purchases]=values(10)
 assert.equal(purchases,cogs+inv)
 const b=lessons[7].table.rows
 const avg=i=>(b[i][1]+b[i][2])/2
 const dso=avg(1)/revenue*30,dio=avg(2)/cogs*30,dpo=avg(4)/purchases*30
 assert.deepEqual(lessons[9].visual.values,[dso,dio,dpo,dso+dio-dpo])
 assert.equal(revenue-ar-(purchases-ap)-70-5-7,8)
})
test('forecast and final cash scenarios reconcile with displayed assumptions',()=>{
 assert.deepEqual(lessons[10].visual.values,[270,300,330].map(r=>r*0.4-80))
 const [opening,receipts,committed,reserve,newOrder]=values(13)
 assert.deepEqual(lessons[12].visual.values,[opening+receipts-committed,opening+receipts-committed-newOrder,reserve])
 assert.equal(opening+receipts-committed-reserve,13)
})
