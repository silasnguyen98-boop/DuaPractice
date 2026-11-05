import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const ranking=read('./ranking-catalog.json'),editable=read('./lesson-content-catalog.json')
for(const [name,count,prefix] of [['financial',15,'finance'],['banking',16,'banking'],['ecommerce',16,'ecommerce'],['operations',17,'operations'],['product',18,'product']]){
 const course=`theory/${name}-analytics`,content=read(`./${name}-analytics.json`)
 test(`${name}: six ordered modules, complete learning support and stable progress identifiers`,()=>{
  assert.equal(content.lessons.length,count)
  assert.equal(new Set(content.lessons.map(l=>l.id)).size,count)
  const categories=[...new Set(content.lessons.map(l=>l.category))]
  assert.equal(categories.length,6)
  categories.forEach((category,i)=>{
   assert.ok(category.startsWith(`Phần ${i+1} · `))
   assert.ok(content.lessons.filter(l=>l.category===category).length>=2)
  })
  // Every module is contiguous, so next/previous follows the visible syllabus.
  const runs=content.lessons.filter((l,i,a)=>i===0||l.category!==a[i-1].category).map(l=>l.category)
  assert.deepEqual(runs,categories)
  for(let n=1;n<=count;n++)assert.ok(content.lessons.some(l=>l.id===`${prefix}-${String(n).padStart(2,'0')}`))
  for(const l of content.lessons){
   assert.equal(l.learningSupport.terms.length,2,l.id)
   assert.ok(l.learningSupport.terms.every(t=>t.term&&t.meaning),l.id)
   assert.ok(l.learningSupport.explanation.length>180,l.id)
   assert.ok(l.learningSupport.question&&l.learningSupport.hint&&l.learningSupport.answer,l.id)
   assert.equal(l.sections.length,4,l.id)
   assert.ok(l.table.rows.every(row=>row.length===l.table.columns.length),l.id)
  }
  assert.deepEqual(ranking[course],content.lessons.map(l=>l.id))
  assert.deepEqual(editable.find(c=>c.id===course).lessons,content.lessons)
 })
}
test('new practice cases retain reconciled source arithmetic',()=>{
 const lesson=(course,id)=>read(`./${course}-analytics.json`).lessons.find(l=>l.id===id)
 let l=lesson('financial','finance-14');assert.equal(l.visual.values[1],l.table.rows[0][1]-l.table.rows[1][1]-l.table.rows[2][1])
 l=lesson('banking','banking-16');assert.ok(Math.abs(l.visual.values[2]-36/1000*100)<1e-9)
 l=lesson('ecommerce','ecommerce-16');assert.deepEqual(l.visual.values,l.table.rows.map(r=>r[2]-r[3]-r[4]))
 l=lesson('operations','operations-16');assert.equal(l.visual.values[1],20+100-90+5)
 l=lesson('product','product-18');assert.deepEqual(l.visual.values,l.table.rows.map(r=>r[2]/r[1]*100))
})
