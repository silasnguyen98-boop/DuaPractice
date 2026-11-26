import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore} from './store.mjs'

test('learning progress, attendance and session checks keep public statistics warm',()=>{
  const store=createStore(':memory:')
  try {
    const account=store.signIn({sub:'warm',email:'warm@example.test',email_verified:true},60000)
    let reads=0
    const count=store.enrollmentCounts.bind(store)
    store.enrollmentCounts=()=>{reads++;return count()}
    const initial=store.publicCourseCommunity()
    store.db.prepare('INSERT INTO learning_progress(user_id,course,lesson,completed,updated_at) VALUES(?,?,?,?,?)').run(account.user.id,'theory/sql','sql-intro',1,Date.now())
    store.attendance(account.user.id)
    store.session(account.sessionToken)
    assert.deepEqual(store.publicCourseCommunity(),initial)
    assert.equal(reads,1)
    // The same status being saved again must not discard the warmed statistics.
    store.db.prepare("INSERT INTO course_enrollments(user_id,course,enrolled_at,status) VALUES(?,?,1,'approved')").run(account.user.id,'theory/sql')
    store.publicCourseCommunity()
    store.db.prepare("UPDATE course_enrollments SET status='approved',reviewed_at=42 WHERE user_id=?").run(account.user.id)
    assert.equal(store.publicCourseCommunity().find(c=>c.id==='theory/sql').participantCount,1)
    assert.equal(reads,2)
  } finally {store.close()}
})

test('public statistics immediately reflect external enrollment, photo and gift changes',()=>{
  const directory=mkdtempSync(join(tmpdir(),'community-cache-')),path=join(directory,'auth.sqlite'),store=createStore(path),writer=new DatabaseSync(path)
  try {
    const account=store.signIn({sub:'external',email:'external@example.test',picture:'https://example.test/a.png',email_verified:true},60000)
    const course='theory/sql',read=()=>store.publicCourseCommunity().find(c=>c.id===course)
    assert.equal(read().participantCount,0)
    writer.prepare("INSERT INTO course_enrollments(user_id,course,enrolled_at,status) VALUES(?,?,1,'approved')").run(account.user.id,course)
    assert.equal(read().participantCount,1)
    writer.prepare('UPDATE users SET image=? WHERE id=?').run('https://example.test/b.png',account.user.id)
    assert.deepEqual(read().participantAvatars,['https://example.test/b.png'])
    writer.prepare('DELETE FROM course_enrollments WHERE user_id=?').run(account.user.id)
    assert.equal(read().participantCount,0)
    writer.prepare('INSERT INTO promo_course_grants(user_id,course,granted_at,expires_at) VALUES(?,?,?,?)').run(account.user.id,course,Date.now(),Date.now()+60000)
    assert.equal(read().participantCount,1)
    writer.exec('BEGIN')
    writer.prepare('DELETE FROM promo_course_grants WHERE user_id=?').run(account.user.id)
    writer.exec('ROLLBACK')
    assert.equal(read().participantCount,1)
    writer.prepare('DELETE FROM promo_course_grants WHERE user_id=?').run(account.user.id)
    assert.equal(read().participantCount,0)
  } finally {writer.close();store.close();rmSync(directory,{recursive:true,force:true})}
})
