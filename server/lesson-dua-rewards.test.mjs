import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {createGarden} from './garden.mjs'
import {readFileSync} from 'node:fs'
const catalog=JSON.parse(readFileSync(new URL('./ranking-catalog.json',import.meta.url)))
const theory=Object.keys(catalog).find(c=>c.startsWith('theory/')&&catalog[c].length>1)
const practice=Object.keys(catalog).find(c=>c.startsWith('practice/')&&catalog[c].length)
const setup=()=>{const s=createStore(':memory:');const u=s.signIn({sub:'lesson-coins',email:'lesson-coins@example.test',email_verified:true},86400000).user;return {s,u}}
test('new theory/practice completions grant the CTA amount exactly once and refresh the ledger',()=>{
 const {s,u}=setup();try{
 s.saveProgress(u.id,{course:theory,lesson:catalog[theory][0],completed:false})
 assert.equal(s.garden(u.id).coins,0)
 const complete=(course,lesson)=>s.saveProgress(u.id,{course,lesson,completed:true})
 complete(theory,catalog[theory][0]);assert.equal(s.garden(u.id).coins,10000)
 complete(theory,catalog[theory][0]);assert.equal(s.garden(u.id).coins,10000)
 s.saveProgress(u.id,{course:theory,lesson:catalog[theory][0],completed:false});complete(theory,catalog[theory][0]);assert.equal(s.garden(u.id).coins,10000)
 complete(practice,catalog[practice][0]);assert.equal(s.garden(u.id).coins,30000)
 complete(theory,'unknown');assert.equal(s.garden(u.id).coins,30000)
 assert.equal(s.db.prepare('SELECT SUM(amount) n FROM garden_coin_events WHERE user_id=?').get(u.id).n,30000)
 assert.equal(s.db.prepare('SELECT COUNT(*) n FROM lesson_dua_claims WHERE user_id=?').get(u.id).n,2)
 }finally{s.close()}
})
test('installation never rewards old completed lessons, and restarting never pays twice',()=>{
 const {s,u}=setup();try{
 s.db.prepare('INSERT INTO learning_progress(user_id,course,lesson,completed,updated_at,completed_at) VALUES(?,?,?,?,?,?)').run(u.id,theory,catalog[theory][0],1,1,1)
 s.db.exec('DROP TABLE lesson_dua_claims')
 let g=createGarden(s.db,catalog);assert.equal(g.sync(u.id).coins,0)
 assert.equal(s.db.prepare('SELECT amount FROM lesson_dua_claims WHERE user_id=?').get(u.id).amount,0)
 s.saveProgress(u.id,{course:theory,lesson:catalog[theory][1],completed:true})
 assert.equal(g.sync(u.id).coins,10000)
 g=createGarden(s.db,catalog);assert.equal(g.sync(u.id).coins,10000)
 }finally{s.close()}
})
test('a failed wallet write rolls back the lesson claim and retries without losing or duplicating rewards',()=>{
 const {s,u}=setup();try{
 s.garden(u.id)
 s.db.prepare('INSERT INTO learning_progress(user_id,course,lesson,completed,updated_at,completed_at) VALUES(?,?,?,?,?,?)').run(u.id,theory,catalog[theory][0],1,1,1)
 s.db.exec("CREATE TRIGGER fail_lesson_wallet BEFORE UPDATE ON gardens BEGIN SELECT RAISE(ABORT,'wallet failed');END")
 assert.throws(()=>s.garden(u.id),/wallet failed/)
 assert.equal(s.db.prepare('SELECT COUNT(*) n FROM lesson_dua_claims WHERE user_id=?').get(u.id).n,0)
 s.db.exec('DROP TRIGGER fail_lesson_wallet')
 assert.equal(s.garden(u.id).coins,10000);assert.equal(s.garden(u.id).coins,10000)
 }finally{s.close()}
})
