import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.mjs'
import {formatDua} from '../src/duaCurrency.mjs'

test('attendance rolls each chest once, preserves milestones and resets after 28 days',()=>{
 const s=createStore(':memory:')
 try{
  const {user}=s.signIn({sub:'monthly',email:'monthly@test.local',email_verified:true},60000)
  const base=Date.parse('2026-10-27T03:00:00Z')
  const at=day=>s.monthlyAttendance.visit(user.id,base+(day-1)*86400000)
  function checkChest(day,min,max,bonus=''){
   const visited=at(day),gift=visited.gifts.find(g=>g.slot===visited.day)
   const event=`attendance:${visited.today}`
   const amount=s.db.prepare('SELECT amount FROM garden_coin_events WHERE user_id=? AND event=?').get(user.id,event).amount
   assert.ok(amount>=min*10&&amount<=max*10,`Day ${day}: ${amount}`)
   assert.equal(amount%10,0)
   assert.equal(gift.reward,`${bonus}${formatDua(amount)} DUA`)
   assert.deepEqual(at(day),visited)
   assert.equal(s.db.prepare('SELECT COUNT(*) AS total FROM garden_coin_events WHERE user_id=? AND event=?').get(user.id,event).total,1)
   return amount
  }
  const first=checkChest(1,50_000,100_000)
  assert.equal(JSON.parse(s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(user.id).state).coins,first)
  checkChest(3,500_000,1_000_000)
  assert.deepEqual(at(3).gifts.map(g=>g.slot),[1,3])
  checkChest(5,500_000,1_000_000)
  checkChest(7,500_000,3_000_000,'Khung Mầm xanh + ')
  assert.ok(s.db.prepare("SELECT id FROM shop_orders WHERE user_id=? AND product_id='frame-leaf'").get(user.id))
  checkChest(10,500_000,3_000_000)
  const voucher=at(14).gifts.find(g=>g.slot===14)
  assert.match(voucher.code,/^DUA5-/)
  assert.equal(at(14).gifts.find(g=>g.slot===14).code,voucher.code)
  checkChest(17,500_000,1_000_000)
  at(21)
  assert.equal(s.db.prepare('SELECT plus_expires_at AS expiry FROM users WHERE id=?').get(user.id).expiry,base+21*86400000)
  checkChest(24,500_000,3_000_000)
  assert.match(at(28).gifts.find(g=>g.slot===28).code,/^DUA10-/)
  assert.equal(s.shop.snapshot(user).orders.filter(o=>o.code).length,2)
  const admin={role:'admin'}
  s.shop.redeem(admin,{code:voucher.code},base+28*86400000)
  assert.throws(()=>s.shop.redeem(admin,{code:voucher.code}),/đã được sử dụng/)
  const reset=at(29)
  assert.equal(reset.day,1)
  assert.equal(reset.cycle,1)
  assert.equal(reset.gifts.length,1)
  checkChest(29,50_000,100_000)
 }finally{s.close()}
})
