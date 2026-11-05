import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {createStore} from './store.mjs'
import {createLessonContent} from './lesson-content.mjs'
const lessons=JSON.parse(readFileSync(new URL('../src/excelLessons.json',import.meta.url),'utf8'))
test('Excel is enrollable, awards XP for its own lessons, and exposes editable content',()=>{
 const store=createStore(':memory:')
 try{
  const {user}=store.signIn({sub:'excel-test',email:'excel@test.local',email_verified:true},60000)
  assert.equal(store.libraryCourses().find(c=>c.id==='excel').title,'Excel for Data Analyst')
  assert.equal(store.enroll(user.id,'theory/excel').status,'approved')
  for(const lesson of lessons)store.saveProgress(user.id,{course:'theory/excel',lesson:lesson.id,completed:true})
  assert.equal(store.progress(user.id).filter(p=>p.course==='theory/excel'&&p.completed).length,25)
  assert.equal(store.progress(user.id).filter(p=>p.course==='theory/google-sheets').length,0)
  assert.equal(store.leaderboard(user.id).currentUser.points,250)
  const content=createLessonContent(store.db)
  assert.equal(content.read('theory/excel').lessons.length,25)
  assert.ok(content.read('theory/excel').lessons[0].fields.some(f=>f.path.join('.')==='intro'))
 }finally{store.close()}
})

test('Excel uses original screenshots with source credit and no simulated SVGs',()=>{
 const shots=JSON.parse(readFileSync(new URL('../scripts/excel-screenshots.json',import.meta.url),'utf8'))
 assert.equal(shots.length,42)
 let originalImages=0,newImages=0
 for(const lesson of lessons){
  assert.ok(lesson.goals.length>=2,lesson.id)
  assert.ok(lesson.intro.length<400,lesson.id)
  assert.ok(lesson.sections.some(s=>s.blocks.filter(b=>b.kind==='step').length>=3),lesson.id)
  const images=lesson.sections.flatMap(s=>s.blocks).filter(b=>b.kind==='image')
  assert.ok(images.length>0,lesson.id)
  for(const image of images){
   assert.ok(!image.src.endsWith('.svg'),image.src)
   const data=readFileSync(new URL('../public'+image.src,import.meta.url))
   assert.ok(data.length>0,image.src)
   if(image.src.includes('/screenshots/')){
    newImages++
    const shot=shots.find(s=>s.src===image.src)
    assert.ok(shot,image.src)
    assert.equal(image.url,shot.sourcePage)
    assert.equal(image.source,shot.source)
    assert.equal(createHash('sha256').update(data).digest('hex'),shot.sha256)
    assert.ok(new URL(shot.sourcePage).protocol==='https:')
   }else originalImages++
  }
 }
 assert.equal(originalImages,16)
 assert.equal(newImages,42)
 const editable=JSON.parse(readFileSync(new URL('./lesson-content-catalog.json',import.meta.url),'utf8'))
 assert.deepEqual(editable.find(c=>c.id==='theory/excel').lessons,lessons)
})
