import {test} from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {createStore} from './store.mjs'
import {createPetRoom} from './pet-room.mjs'
import {createPetSocial} from './pet-social.mjs'
function fixture(){
 const s=createStore(':memory:');let time=1794225600000;const room=createPetRoom(s.db,{now:()=>time});createPetSocial(s.db,{resolvePeer:room.resolvePeer,now:()=>time})
 const own=name=>{const {user}=s.signIn({sub:name,name,email:name+'@treat.test',email_verified:true},86400000);s.shop.claimStarter(user);s.garden(user.id);const g=JSON.parse(s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(user.id).state);g.coins=1000000;s.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(g),user.id);room.join(user,{visitId:'treat-test-visit-'+name});return user}
 const a=own('Alice'),b=own('Bob'),c=own('Carol'),balance=u=>room.snapshot(u).coins,body=()=>({targetId:room.snapshot(b).selfId,drinkId:'milk-coffee',expectedPrice:200000,requestId:randomUUID()}),send=(value=body())=>room.treats.create(a,value),accept=(t,extra={})=>room.seat(b,{treatId:t.id,drinkId:'milk-coffee',expectedPrice:200000,tableId:'leaf',seat:0,...extra})
 return {s,room,a,b,c,balance,body,send,accept,tick:n=>time+=n,renew(){for(const u of [a,b,c])room.join(u,{visitId:'treat-test-visit-'+u.name})},close(){room.close();s.close()}}
}
test('invitation is free; recipient chooses seat, only giver pays once, and receipt belongs to recipient',()=>{
 const f=fixture();try{
 const body=f.body(),t=f.send(body);assert.equal(f.balance(f.a),1000000);assert.equal(f.balance(f.b),1000000);assert.equal(f.send(body).id,t.id)
 f.tick(5000);const first=f.accept(t);assert.equal(f.balance(f.a),800000);assert.equal(f.balance(f.b),1000000);assert.equal(first.garden,undefined);assert.equal(first.order.expiresAt,1794225605000+3600000)
 const self=first.players.find(p=>p.id===first.selfId);assert.equal(self.drinkId,'milk-coffee');assert.equal(self.tableId,'leaf');assert.equal(self.seat,0)
 assert.equal(f.s.db.prepare('SELECT user_id FROM cafe_orders WHERE id=?').get(first.order.id).user_id,f.b.id)
 f.tick(1000);const again=f.accept(t);assert.equal(again.alreadyPurchased,true);assert.equal(again.order.expiresAt,first.order.expiresAt);assert.equal(f.balance(f.a),800000)
 assert.equal(f.room.treats.list(f.a).treats[0].status,'accepted');assert.equal(f.room.treats.list(f.c).treats.length,0)
 }finally{f.close()}
})
test('decline, cancel and expiry charge neither wallet; wrong users cannot accept/close',()=>{
 const f=fixture();try{
 const t=f.send();assert.throws(()=>f.room.seat(f.c,{treatId:t.id,drinkId:'milk-coffee',expectedPrice:200000,tableId:'leaf',seat:0}),e=>e.status===404)
 assert.throws(()=>f.room.seat(f.a,{treatId:t.id,drinkId:'milk-coffee',expectedPrice:200000,tableId:'leaf',seat:0}),e=>e.status===403)
 assert.throws(()=>f.room.treats.close(f.a,{id:t.id,action:'decline'}),e=>e.status===403)
 f.room.treats.close(f.b,{id:t.id,action:'decline'});assert.throws(()=>f.accept(t),e=>e.status===409)
 const cancelled=f.send();f.room.treats.close(f.a,{id:cancelled.id,action:'cancel'});assert.throws(()=>f.accept(cancelled),e=>e.status===409)
 const expired=f.send();f.tick(120001);f.renew();assert.throws(()=>f.accept(expired),e=>e.status===409);assert.equal(f.room.treats.list(f.b).treats[0].status,'expired')
 assert.equal(f.balance(f.a),1000000);assert.equal(f.balance(f.b),1000000)
 }finally{f.close()}
})
test('occupied seats, depleted giver wallet, blocks, offline giver and forged prices cannot charge',()=>{
 const f=fixture();try{
 const t=f.send();f.room.seat(f.c,{drinkId:'water',expectedPrice:100000,tableId:'leaf',seat:0,requestId:randomUUID()});assert.throws(()=>f.accept(t),e=>e.status===409)
 assert.throws(()=>f.accept(t,{expectedPrice:1,seat:1}),e=>e.status===409)
 const row=JSON.parse(f.s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(f.a.id).state);row.coins=0;f.s.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(row),f.a.id)
 assert.throws(()=>f.accept(t,{seat:1}),e=>e.status===409);row.coins=1000000;f.s.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(row),f.a.id)
 f.s.db.prepare('INSERT INTO pet_social_blocks VALUES(?,?)').run(f.a.id,f.b.id);assert.throws(()=>f.accept(t,{seat:1}),e=>e.status===403);f.s.db.prepare('DELETE FROM pet_social_blocks').run()
 f.room.leave(f.a,{visitId:'treat-test-visit-Alice'});assert.throws(()=>f.accept(t,{seat:1}),e=>e.status===409);assert.equal(f.balance(f.a),1000000);assert.equal(f.balance(f.b),1000000)
 }finally{f.close()}
})
test('failed final receipt update rolls back charge, new order and replaced old drink',()=>{
 const f=fixture();try{
 const t=f.send();f.s.db.exec("CREATE TRIGGER reject_treat BEFORE UPDATE ON cafe_treats WHEN NEW.status='accepted' BEGIN SELECT RAISE(ABORT,'test failure'); END")
 assert.throws(()=>f.accept(t),/test failure/);assert.equal(f.balance(f.a),1000000);assert.equal(f.s.db.prepare('SELECT COUNT(*) n FROM cafe_orders').get().n,0)
 assert.equal(f.room.treats.list(f.b).treats[0].status,'pending');f.s.db.exec('DROP TRIGGER reject_treat');f.accept(t);assert.equal(f.balance(f.a),800000)
 }finally{f.close()}
})
test('gift can be accepted with zero recipient funds; it survives reconnect, but explicit exit cannot redeem twice',()=>{
 const f=fixture();try{
 const g=JSON.parse(f.s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(f.b.id).state);g.coins=0;f.s.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(g),f.b.id)
 const t=f.send(),order=f.accept(t).order;f.room.leave(f.b,{visitId:'treat-test-visit-Bob'});f.room.join(f.b,{visitId:'treat-reconnected-bob-001'});assert.equal(f.room.snapshot(f.b).activeOrderId,order.id);assert.equal(f.balance(f.b),0)
 f.room.leave(f.b,{visitId:'treat-reconnected-bob-001',exit:true});f.room.join(f.b,{visitId:'treat-new-visit-bob-0001'});const retry=f.accept(t);assert.equal(retry.activeOrderId,null);assert.equal(retry.alreadyPurchased,true);assert.equal(f.balance(f.a),800000)
 }finally{f.close()}
})
test('self gifts, conflicting invitation IDs and reserved order IDs are rejected',()=>{
 const f=fixture();try{
 assert.throws(()=>f.send({...f.body(),targetId:f.room.snapshot(f.a).selfId}),e=>e.status===404)
 const body=f.body(),t=f.send(body);assert.throws(()=>f.send({...body,drinkId:'water',expectedPrice:100000}),e=>e.status===409)
 assert.throws(()=>f.room.seat(f.b,{requestId:'treat-'+t.id,drinkId:'milk-coffee',expectedPrice:200000,tableId:'leaf',seat:0}),e=>e.status===400)
 assert.equal(f.balance(f.a),1000000)
 }finally{f.close()}
})
