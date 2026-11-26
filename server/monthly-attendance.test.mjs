import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
test('monthly attendance grants increasing DUA once, keeps gaps, grants milestones and resets after 28 days',()=>{
 const s=createStore(':memory:')
 try{
  const {user}=s.signIn({sub:'monthly',email:'monthly@test.local',email_verified:true},60000)
  const base=Date.parse('2026-10-27T03:00:00Z'),at=n=>s.monthlyAttendance.visit(user.id,base+(n-1)*86400000)
  assert.equal(at(1).gifts[0].reward,'50.000 DUA');at(1)
  assert.equal(JSON.parse(s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(user.id).state).coins,500_000)
  assert.equal(at(3).gifts.length,2)
  at(7);assert.ok(s.db.prepare("SELECT id FROM shop_orders WHERE user_id=? AND product_id='frame-leaf'").get(user.id))
  const voucher=at(14).gifts.find(g=>g.slot===14);assert.match(voucher.code,/^DUA5-/)
  assert.equal(at(14).gifts.find(g=>g.slot===14).code,voucher.code)
  at(21);assert.equal(s.db.prepare('SELECT plus_expires_at AS expiry FROM users WHERE id=?').get(user.id).expiry,base+21*86400000)
  const day24=at(24)
  assert.equal(day24.gifts.find(g=>g.slot===24).reward,'280.000 DUA')
  assert.equal(s.db.prepare('SELECT amount FROM garden_coin_events WHERE user_id=? AND event=?').get(user.id,`attendance:${day24.today}`).amount,2_800_000)
  assert.match(at(28).gifts.find(g=>g.slot===28).code,/^DUA10-/)
  assert.equal(s.shop.snapshot(user).orders.filter(o=>o.code).length,2)
  const admin={role:'admin'};s.shop.redeem(admin,{code:voucher.code},base+28*86400000)
  assert.throws(()=>s.shop.redeem(admin,{code:voucher.code}),/đã được sử dụng/)
  const reset=at(29);assert.equal(reset.day,1);assert.equal(reset.cycle,1);assert.equal(reset.gifts.length,1)
 }finally{s.close()}
})
