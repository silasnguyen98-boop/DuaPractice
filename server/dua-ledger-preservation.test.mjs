import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {preserveLegacyDuaLedger} from './dua-ledger-preservation.mjs'
function setup(){const d=new DatabaseSync(':memory:');d.exec('CREATE TABLE dua_currency_updates(id TEXT PRIMARY KEY);CREATE TABLE gardens(user_id TEXT PRIMARY KEY,state TEXT);CREATE TABLE garden_coin_events(user_id TEXT,event TEXT,amount INTEGER,created_at INTEGER,PRIMARY KEY(user_id,event));');return d}
test('historical earned DUA restored without changing wallet or post-release transactions; replay is safe',()=>{
 const d=setup(),b=setup();try{
 for(const db of [d,b])db.exec("INSERT INTO garden_coin_events VALUES('u','earned',1000,1),('u','spent',-900,2)")
 d.exec(`INSERT INTO gardens VALUES('u','{"coins":1007}');INSERT INTO garden_coin_events VALUES('u','currency-balance-preservation-20261107',900,0),('u','new-reward',10,3),('u','new-spend',-3,4)`)
 preserveLegacyDuaLedger(d,b)
 assert.equal(d.prepare("SELECT SUM(amount) n FROM garden_coin_events").get().n,1007)
 assert.equal(d.prepare("SELECT SUM(amount) n FROM garden_coin_events WHERE amount>0").get().n,10010)
 assert.equal(d.prepare("SELECT amount FROM garden_coin_events WHERE event='new-reward'").get().amount,10)
 assert.equal(JSON.parse(d.prepare('SELECT state FROM gardens').get().state).coins,1007)
 assert.deepEqual(preserveLegacyDuaLedger(d,b),{alreadyApplied:true})
 }finally{d.close();b.close()}
})
test('mismatched legacy data rolls back every ledger change',()=>{
 const d=setup(),b=setup();try{
 b.exec("INSERT INTO garden_coin_events VALUES('u','one',1,1),('u','missing',2,2)")
 d.exec("INSERT INTO garden_coin_events VALUES('u','one',1,1)")
 assert.throws(()=>preserveLegacyDuaLedger(d,b),/differs/)
 assert.equal(d.prepare('SELECT amount FROM garden_coin_events').get().amount,1)
 assert.equal(d.prepare("SELECT COUNT(*) n FROM app_migrations WHERE scope='dua-currency'").get().n,0)
 }finally{d.close();b.close()}
})
