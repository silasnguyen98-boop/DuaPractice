import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {migrateAppClocks,migrateShopAppearance,migrationHistory} from './database-consolidation.mjs'
import {createWorldChat} from './world-chat.mjs'

test('upgrading legacy tables retains release markers, schedules, and both profile selections',t=>{
 const db=new DatabaseSync(':memory:')
 t.after(()=>db.close())
 db.exec(`
  CREATE TABLE users(id TEXT PRIMARY KEY);
  INSERT INTO users VALUES ('both'),('frame-only'),('background-only');
  CREATE TABLE shop_equipped(user_id TEXT PRIMARY KEY REFERENCES users(id),frame TEXT NOT NULL);
  CREATE TABLE shop_backgrounds(user_id TEXT PRIMARY KEY REFERENCES users(id),background TEXT NOT NULL);
  INSERT INTO shop_equipped VALUES ('both','leaf'),('frame-only','sun');
  INSERT INTO shop_backgrounds VALUES ('both','forest'),('background-only','hill');
  CREATE TABLE notification_clock(id INTEGER PRIMARY KEY,value INTEGER NOT NULL);
  CREATE TABLE ranking_reward_clock(id INTEGER PRIMARY KEY,next_start INTEGER NOT NULL);
  INSERT INTO notification_clock VALUES (1,123);
  INSERT INTO ranking_reward_clock VALUES (1,456);
  CREATE TABLE course_merge_migrations(id TEXT PRIMARY KEY,applied_at INTEGER NOT NULL,summary TEXT NOT NULL);
  CREATE TABLE dua_currency_updates(id TEXT PRIMARY KEY);
  CREATE TABLE garden_price_correction_runs(id TEXT PRIMARY KEY,hash TEXT NOT NULL,applied_at INTEGER NOT NULL,cutoff INTEGER NOT NULL);
  INSERT INTO course_merge_migrations VALUES ('legacy',789,'{"learners":42}');
  INSERT INTO dua_currency_updates VALUES ('legacy');
  INSERT INTO garden_price_correction_runs VALUES ('correction','hash',789,321);
 `)
 const merge=migrationHistory(db,'course-merge')
 assert.equal(merge.record('legacy'),false)
 assert.deepEqual({...merge.get('legacy')},{applied_at:789,details:'{"learners":42}'})
 assert.equal(migrationHistory(db,'dua-currency').record('legacy'),false)
 assert.deepEqual(JSON.parse(migrationHistory(db,'garden-price-correction').get('correction').details),{hash:'hash',cutoff:321})

 for(let attempt=0;attempt<2;attempt++){
  migrateAppClocks(db)
  migrateShopAppearance(db)
 }
 assert.deepEqual(db.prepare('SELECT name,value FROM app_clocks ORDER BY name').all().map(Object.values),[
  ['notification',123],['ranking-reward',456],
 ])
 assert.deepEqual(db.prepare('SELECT user_id,frame,background FROM shop_appearance ORDER BY user_id').all().map(Object.values),[
  ['background-only',null,'hill'],['both','leaf','forest'],['frame-only','sun',null],
 ])
 db.prepare("UPDATE shop_appearance SET frame=NULL WHERE user_id='both'").run()
 assert.equal(db.prepare("SELECT background FROM shop_appearance WHERE user_id='both'").get().background,'forest')
 db.prepare("DELETE FROM users WHERE id='frame-only'").run()
 assert.equal(db.prepare("SELECT 1 FROM shop_appearance WHERE user_id='frame-only'").get(),undefined)
 assert.deepEqual(db.prepare("SELECT name FROM sqlite_schema WHERE type='table' ORDER BY name").all().map(r=>r.name),[
  'app_clocks','app_migrations','shop_appearance','users',
 ])
 assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[])
})

test('an invalid legacy row rolls back the whole copy and allows a retry',t=>{
 const db=new DatabaseSync(':memory:')
 t.after(()=>db.close())
 db.exec(`
  CREATE TABLE users(id TEXT PRIMARY KEY);
  INSERT INTO users VALUES ('valid');
  CREATE TABLE shop_equipped(user_id TEXT PRIMARY KEY,frame TEXT NOT NULL);
  CREATE TABLE shop_backgrounds(user_id TEXT PRIMARY KEY,background TEXT NOT NULL);
  INSERT INTO shop_equipped VALUES ('valid','leaf');
  INSERT INTO shop_backgrounds VALUES ('missing','hill');
 `)
 assert.throws(()=>migrateShopAppearance(db),/FOREIGN KEY constraint failed/)
 assert.equal(db.prepare('SELECT frame FROM shop_equipped').get().frame,'leaf')
 assert.equal(db.prepare("SELECT 1 FROM sqlite_schema WHERE name='shop_appearance'").get(),undefined)
 db.exec("INSERT INTO users VALUES ('missing')")
 migrateShopAppearance(db)
 assert.equal(db.prepare('SELECT COUNT(*) AS total FROM shop_appearance').get().total,2)
})

test('world chat restores legacy pin-only messages, pin snapshots and reaction versions',t=>{
 const db=new DatabaseSync(':memory:')
 t.after(()=>db.close())
 db.exec(`
  CREATE TABLE world_chat_messages(id TEXT PRIMARY KEY,payload TEXT NOT NULL,created_at INTEGER NOT NULL);
  CREATE TABLE world_chat_pins(id TEXT PRIMARY KEY,payload TEXT NOT NULL,pinned_at INTEGER NOT NULL,pinned_by TEXT NOT NULL);
  CREATE TABLE world_chat_reaction_versions(message_id TEXT PRIMARY KEY,version INTEGER NOT NULL);
  INSERT INTO world_chat_messages VALUES ('first','{"id":"first","text":"history","at":1}',1);
  INSERT INTO world_chat_pins VALUES
    ('first','{"id":"first","text":"snapshot","at":1}',8,'admin'),
    ('second','{"id":"second","text":"old pin","at":2}',9,'admin');
  INSERT INTO world_chat_reaction_versions VALUES ('second',7);
 `)
 createWorldChat(db).close()
 createWorldChat(db).close()
 const rows=db.prepare('SELECT * FROM world_chat_messages ORDER BY id').all()
 assert.equal(JSON.parse(rows[0].payload).text,'history')
 assert.equal(JSON.parse(rows[0].pinned_payload).text,'snapshot')
 assert.equal(rows[0].pinned_by,'admin')
 assert.equal(rows[1].created_at,2)
 assert.equal(rows[1].pinned_at,9)
 assert.equal(rows[1].reaction_version,7)
 assert.equal(db.prepare("SELECT COUNT(*) AS total FROM sqlite_schema WHERE name IN ('world_chat_pins','world_chat_reaction_versions')").get().total,0)
})
