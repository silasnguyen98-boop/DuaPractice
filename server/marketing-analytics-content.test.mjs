import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const {lessons}=JSON.parse(readFileSync(new URL('./domain-knowledge.json',import.meta.url),'utf8'))
test('all 25 analytics lessons provide worked cases and consistent visual dimensions',()=>{
 assert.equal(lessons.length,25)
 for(const l of lessons){
  assert.ok(l.goals.length>=2,l.id)
  assert.ok(l.story.question&&l.story.answer,l.id)
  assert.ok(l.table.rows.every(r=>r.length===l.table.columns.length),l.id)
  assert.equal(l.sections.length,4)
  assert.ok(l.sections[2].text.includes('Bước 1'),l.id)
  if(l.visual.kind!=='flow')assert.equal(l.visual.values.length,l.visual.labels.length,l.id)
 }
})
test('CAC and final contribution illustrations reconcile to the source tables',()=>{
 for(const id of ['marketing-01','marketing-05']){
  const l=lessons.find(l=>l.id===id)
  const expected=l.table.rows.map(r=>r[1]/r[id==='marketing-01'?3:2])
  assert.deepEqual(l.visual.values,expected)
 }
 const l=lessons.at(-1)
 assert.deepEqual(l.visual.values,l.table.rows.map(r=>r[3]/r[2]))
})
test('each attribution model preserves the original order revenue',()=>{
 const rows=lessons.find(l=>l.id==='marketing-10').table.rows
 for(const column of [1,2,3])assert.equal(rows.reduce((s,r)=>s+r[column],0),900000)
})
test('experiment reports uncertainty that includes zero for the displayed counts',()=>{
 const rows=lessons.find(l=>l.id==='marketing-11').table.rows
 const [a,b]=rows.map(r=>r[2]/r[1])
 const se=Math.sqrt(a*(1-a)/rows[0][1]+b*(1-b)/rows[1][1])
 assert.ok(b-a-1.96*se<0)
 assert.ok(b-a+1.96*se>0)
 assert.ok(lessons.find(l=>l.id==='marketing-11').sections[2].text.includes('−0,41 đến 2,41'))
})

test('six modules keep stable legacy IDs and the catalog matches the published syllabus',()=>{
 const groups=Map.groupBy(lessons,l=>l.category)
 assert.deepEqual([...groups.values()].map(group=>group.length),[4,4,5,5,4,3])
 assert.equal(new Set(lessons.map(l=>l.id)).size,25)
 for(let i=1;i<=13;i++)assert.ok(lessons.some(l=>l.id===`marketing-${String(i).padStart(2,'0')}`))
 const ranking=JSON.parse(readFileSync(new URL('./ranking-catalog.json',import.meta.url),'utf8'))
 assert.deepEqual(ranking['theory/domain-knowledge'],lessons.map(l=>l.id))
 const editable=JSON.parse(readFileSync(new URL('./lesson-content-catalog.json',import.meta.url),'utf8'))
 assert.deepEqual(editable.find(c=>c.id==='theory/domain-knowledge').lessons,lessons)
})

test('every lesson explains vocabulary and offers a separate worked self-check',()=>{
 for(const lesson of lessons){
  const support=lesson.learningSupport
  assert.equal(support.terms.length,2,lesson.id)
  assert.ok(support.terms.every(item=>item.term&&item.meaning),lesson.id)
  assert.ok(support.explanation.length>250,lesson.id)
  assert.ok(support.question&&support.hint&&support.answer,lesson.id)
 }
})
