import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore} from './store.mjs'
import {migrateDuaCurrency} from './dua-currency-migration.mjs'
import {formatDua,duaAmount,duaMinor,convertLegacyDuaText,duaUnitVersion,formatDuaCompact,roundDuaText} from '../src/duaCurrency.mjs'
test('10:1 denomination preserves fractional amounts and exact round trips',()=>{
 assert.equal(formatDua(1000000),'100.000');assert.equal(formatDua(505),'51');assert.equal(formatDua(3),'0');assert.equal(formatDua(-3),'-0')
 for(const raw of [0,1,3,5,18,505,77701,1000000,12000000])assert.equal(duaMinor(duaAmount(raw)),raw)
 assert.equal(convertLegacyDuaText('DA101 · 100 DUA Edu · 100.000 VND'),'DA101 · 100 DUA Edu · 100.000 VND')
 assert.equal(duaMinor('50,5'),505)
 assert.ok(!formatDuaCompact(1255000).includes(','))
 assert.equal(roundDuaText('+50,5 DUA · 100 XP'),'+51 DUA · 100 XP')
 for(const bad of ['1.25','-1','NaN','Infinity','1e3'])assert.throws(()=>duaMinor(bad))
 assert.equal(convertLegacyDuaText('100 XP · +1.000.000 DUA · -5 DUA Coins'),'100 XP · +100.000 DUA · -1 DUA Coins')
})
test('historical conversion runs once and preserves displayed balances, converts labels and keeps entitlements',()=>{
 const dir=mkdtempSync(join(tmpdir(),'dua-units-')),path=join(dir,'db.sqlite');let s=createStore(path)
 try{
  const u=s.signIn({sub:'currency',email:'currency@example.test',email_verified:true},86400000).user
  let garden=s.garden(u.id);garden.coins=50007;garden.history=[{event:'old-credit',label:'Thưởng · +50.007 DUA',at:1}]
  s.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(garden),u.id)
  s.db.prepare('INSERT INTO garden_coin_events VALUES(?,?,?,?)').run(u.id,'test-credit',50007,1)
  s.db.prepare('INSERT INTO attendance_gifts(user_id,day,cycle,slot,reward) VALUES(?,?,?,?,?)').run(u.id,'2026-01-01',0,1,'5.000 DUA')
  s.db.prepare('INSERT INTO shop_orders(id,user_id,product_id,price,created_at,description) VALUES(?,?,?,?,?,?)').run('old-order',u.id,'frame-leaf',300000,1,'Đổi khung · 300.000 DUA')
  s.db.prepare("DELETE FROM app_migrations WHERE scope='dua-currency' AND id=?").run(duaUnitVersion)
  s.close();s=createStore(path)
  const read=()=>JSON.parse(s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(u.id).state)
  assert.equal(formatDua(read().coins),'50.007');assert.equal(read().coins,500070);assert.equal(read().version,garden.version);assert.equal(read().history[0].label,'Thưởng · +5.001 DUA')
  assert.equal(s.db.prepare('SELECT SUM(amount) n FROM garden_coin_events WHERE user_id=?').get(u.id).n,500070)
  assert.equal(s.db.prepare('SELECT reward FROM attendance_gifts WHERE user_id=?').get(u.id).reward,'500 DUA')
  assert.equal(s.db.prepare('SELECT price FROM shop_orders WHERE id=?').get('old-order').price,300000)
  assert.equal(s.db.prepare('SELECT description FROM shop_orders WHERE id=?').get('old-order').description,'Đổi khung · 30.000 DUA')
  s.close();s=createStore(path);assert.equal(read().history[0].label,'Thưởng · +5.001 DUA');assert.equal(read().coins,500070)
  assert.equal(s.db.prepare("SELECT COUNT(*) n FROM app_migrations WHERE scope='dua-currency' AND id=?").get(duaUnitVersion).n,1)
 }finally{s.close();rmSync(dir,{recursive:true,force:true})}
})
test('failed label migration rolls back without marking completion or touching balances',()=>{
 const s=createStore(':memory:')
 try{
  const u=s.signIn({sub:'rollback-currency',email:'rollback@example.test',email_verified:true},86400000).user
  const state=s.garden(u.id);state.coins=1;state.history=[{label:'+10 DUA',event:'old',at:1}]
  s.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),u.id)
  s.db.prepare('INSERT INTO attendance_gifts(user_id,day,cycle,slot,reward) VALUES(?,?,?,?,?)').run(u.id,'2026-01-01',0,1,'5.000 DUA')
  s.db.prepare("DELETE FROM app_migrations WHERE scope='dua-currency' AND id=?").run(duaUnitVersion)
  s.db.exec("CREATE TRIGGER fail_conversion BEFORE UPDATE ON attendance_gifts BEGIN SELECT RAISE(ABORT,'conversion failed');END")
  assert.throws(()=>migrateDuaCurrency(s.db),/conversion failed/)
  const saved=JSON.parse(s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(u.id).state)
  assert.equal(saved.coins,1);assert.equal(saved.history[0].label,'+10 DUA')
  assert.equal(s.db.prepare("SELECT COUNT(*) n FROM app_migrations WHERE scope='dua-currency' AND id=?").get(duaUnitVersion).n,0)
 }finally{s.close()}
})
