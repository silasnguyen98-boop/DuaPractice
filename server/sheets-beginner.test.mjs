import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore} from './store.mjs'
test('Sheets rename migrates default metadata while preserving progress, enrollment and custom titles',()=>{
 const dir=mkdtempSync(join(tmpdir(),'dua-sheets-')),path=join(dir,'auth.sqlite');let store=createStore(path)
 try{
  const {user}=store.signIn({sub:'sheets-beginner',email:'sheets@test.local',email_verified:true},60000)
  store.enroll(user.id,'theory/google-sheets');store.saveProgress(user.id,{course:'theory/google-sheets',lesson:'sheets-05',completed:true})
  store.db.prepare('UPDATE theory_courses SET title=?,description=? WHERE id=?').run('Google Sheets cho Data','Làm sạch dữ liệu, dùng công thức và tổng hợp báo cáo trên Sheets.','sheets')
  store.close();store=createStore(path)
  const card=store.libraryCourses().find(c=>c.id==='sheets')
  assert.equal(card.title,'Google Sheet cho Data Analyst (Cơ bản)');assert.match(card.description,/Bắt đầu từ ô/)
  assert.equal(store.progress(user.id).find(p=>p.lesson==='sheets-05').completed,true)
  assert.equal(store.enrollments(user.id).find(e=>e.course==='theory/google-sheets').status,'approved')
  store.db.prepare('UPDATE theory_courses SET title=? WHERE id=?').run('Tên riêng do admin đặt','sheets')
  store.close();store=createStore(path)
  assert.equal(store.libraryCourses().find(c=>c.id==='sheets').title,'Tên riêng do admin đặt')
 }finally{store.close();rmSync(dir,{recursive:true,force:true})}
})
