import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createAuthServer} from './auth.mjs'
import {createStore} from './store.mjs'
import {createPetRoom} from './pet-room.mjs'
import {CAFE_DRINKS} from '../shared/pet-cafe.mjs'
function fixture(){
 let time=10000;const store=createStore(':memory:'),room=createPetRoom(store.db,{now:()=>time})
 const own=(id,coins=1000000)=>{const u=store.signIn({sub:id,email:`${id}@cafe.test`,name:id,email_verified:true},86400000).user;store.db.prepare('INSERT INTO learning_companions VALUES(?,?)').run(u.id,JSON.stringify({species:'cat',name:'Mèo Dứa'}));store.garden(u.id);const g=JSON.parse(store.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(u.id).state);g.coins=coins;store.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(g),u.id);room.join(u,{visitId:`paid-cafe-visit-${id}`});return u}
 return {store,room,own,now:()=>time,advance:ms=>{time+=ms},refresh:u=>room.join(u,{visitId:`paid-cafe-visit-${u.name}`}),close(){room.close();store.close()}}
}
const order=(requestId='paid-order-request-0001',drinkId='water',tableId='leaf',seat=0)=>({requestId,drinkId,tableId,seat,expectedPrice:CAFE_DRINKS.find(i=>i.id===drinkId).price})
const self=(room,u)=>{const s=room.snapshot(u);return s.players.find(p=>p.id===s.selfId)}
test('menu prices use the wallet unit consistently and food qualifies for seating',()=>{
 assert.ok(CAFE_DRINKS.every(i=>Number.isSafeInteger(i.price)&&i.price>0))
 assert.equal(CAFE_DRINKS.find(i=>i.id==='water').price,100000)
 assert.deepEqual(CAFE_DRINKS.filter(i=>i.category==='coffee').map(i=>i.price),[150000,200000,250000,300000])
 for(const id of ['classic-milk-tea','creme-milk-tea'])assert.equal(CAFE_DRINKS.find(i=>i.id===id).price,450000)
 assert.equal(CAFE_DRINKS.find(i=>i.id==='spicy-noodles').price,500000)
 const f=fixture();try{const u=f.own('food-only');assert.throws(()=>f.room.seat(u,{tableId:'leaf',seat:0}),e=>e.status===409);const result=f.room.seat(u,order(undefined,'spicy-noodles'));assert.equal(result.coins,500000);assert.equal(result.order.itemName,'Mì cay');assert.equal(self(f.room,u).drinkId,'spicy-noodles');assert.equal(self(f.room,u).tableId,'leaf')}finally{f.close()}
})
test('an order debits once, replay does not renew it, and seat changes are free',()=>{
 const f=fixture();try{const u=f.own('receipt'),body=order(),first=f.room.seat(u,body);assert.equal(first.coins,900000);assert.equal(first.order.price,100000)
 f.advance(2000);const retry=f.room.seat(u,body);assert.equal(retry.alreadyPurchased,true);assert.equal(retry.coins,900000);assert.equal(retry.order.id,first.order.id);assert.equal(self(f.room,u).drinkExpiresAt,first.order.expiresAt)
 f.room.seat(u,{tableId:'sun',seat:5});assert.equal(f.room.snapshot(u).coins,900000);assert.equal(self(f.room,u).drinkExpiresAt,first.order.expiresAt)
 f.room.seat(u,body);assert.equal(self(f.room,u).tableId,'sun','receipt replay cannot move the guest back')
 for(const changed of [{...body,seat:1},{...body,drinkId:'milk-coffee',expectedPrice:200000},{...body,expectedPrice:1}])assert.throws(()=>f.room.seat(u,changed),e=>e.status===409)
 assert.equal(f.store.db.prepare("SELECT SUM(amount) AS n FROM garden_coin_events WHERE user_id=? AND event LIKE 'cafe:%'").get(u.id).n,-100000)
 assert.equal(f.store.db.prepare('SELECT COUNT(*) AS n FROM cafe_orders WHERE user_id=?').get(u.id).n,1)
 }finally{f.close()}
})
test('occupied seats, stale prices, insufficient funds and malformed requests never debit or reserve',()=>{
 const f=fixture();try{const a=f.own('holder'),b=f.own('other'),poor=f.own('poor',99999);f.room.seat(a,order())
 assert.throws(()=>f.room.seat(b,order('paid-order-occupied-0001')),e=>e.status===409)
 assert.equal(f.room.snapshot(b).coins,1000000);assert.equal(self(f.room,b).tableId,null)
 assert.throws(()=>f.room.seat(b,{...order('paid-order-price-000001','water','leaf',1),expectedPrice:1}),e=>e.status===409)
 assert.throws(()=>f.room.seat(b,{...order(),requestId:'short'}),e=>e.status===400)
 assert.throws(()=>f.room.seat(poor,order('paid-order-insufficient','water','leaf',1)),e=>e.status===409)
 assert.equal(f.room.snapshot(poor).coins,99999)
 assert.equal(f.store.db.prepare('SELECT COUNT(*) AS n FROM cafe_orders WHERE user_id=? OR user_id=?').get(b.id,poor.id).n,0)
 const next=f.room.seat(b,order('paid-order-neighbor-001','classic-milk-tea','leaf',1));assert.equal(next.coins,550000);assert.equal(next.players.filter(p=>p.tableId==='leaf').length,2,'only the occupied seat is held')
 }finally{f.close()}
})
test('database failure rolls back wallet, ledger, receipt and seating together',()=>{
 const f=fixture();try{const u=f.own('rollback');f.store.db.exec("CREATE TRIGGER reject_cafe_event BEFORE INSERT ON garden_coin_events WHEN NEW.event LIKE 'cafe:%' BEGIN SELECT RAISE(ABORT,'test rejected cafe event'); END")
 assert.throws(()=>f.room.seat(u,order()),/test rejected/);assert.equal(f.room.snapshot(u).coins,1000000);assert.equal(self(f.room,u).tableId,null);assert.equal(f.store.db.prepare('SELECT COUNT(*) AS n FROM cafe_orders').get().n,0)
 f.store.db.exec('DROP TRIGGER reject_cafe_event');assert.equal(f.room.seat(u,order()).coins,900000)
 }finally{f.close()}
})
test('receipts never resurrect an order after departure; expired guests must reorder to take a new seat',()=>{
 const f=fixture();try{const u=f.own('departure');const first=f.room.seat(u,order());f.room.leave(u,{visitId:'paid-cafe-visit-departure',exit:true});f.room.join(u,{visitId:'paid-cafe-new-visit-01'})
 const retry=f.room.seat(u,order());assert.equal(retry.alreadyPurchased,true);assert.equal(retry.coins,900000);assert.equal(retry.activeOrderId,null);assert.equal(self(f.room,u).tableId,null)
 assert.throws(()=>f.room.seat(u,{tableId:'leaf',seat:0}),e=>e.status===409)
 const newOrder=f.room.seat(u,order('paid-order-next-000001'));assert.notEqual(newOrder.order.id,first.order.id)
 f.advance(3600001);f.room.join(u,{visitId:'paid-cafe-new-visit-01'})
 // Polling lease expired as well: buying a receipt cannot reopen an old visit.
 assert.equal(self(f.room,u).drinkId,null);assert.throws(()=>f.room.seat(u,{tableId:'sun',seat:0}),e=>e.status===409)
 const replay=f.room.seat(u,order('paid-order-next-000001'));assert.equal(replay.alreadyPurchased,true);assert.equal(replay.coins,800000)
 }finally{f.close()}
})

test('payment receipts remain idempotent after the room object is restarted',()=>{
 const f=fixture();let reopened
 try{const u=f.own('restart'),first=f.room.seat(u,order());f.room.close();reopened=createPetRoom(f.store.db,{now:f.now});reopened.join(u,{visitId:'paid-room-reopened-001'});const replay=reopened.seat(u,order());assert.equal(replay.order.id,first.order.id);assert.equal(replay.coins,900000);assert.equal(replay.alreadyPurchased,true);assert.equal(replay.activeOrderId,first.order.id);assert.equal(self(reopened,u).tableId,'leaf')}finally{reopened?.close();f.close()}
})

test('concurrent HTTP retries debit once; two guests competing for one seat charge only the winner',async()=>{
 const s=createStore(':memory:'),origin='http://localhost'
 const identities=['http-a','http-b','http-c'].map(id=>{const identity=s.signIn({sub:id,email:`${id}@cafe.test`,name:id,email_verified:true},86400000),u=identity.user;s.db.prepare('INSERT INTO learning_companions VALUES(?,?)').run(u.id,JSON.stringify({species:'cat',name:'Mèo Dứa'}));s.garden(u.id);const g=JSON.parse(s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(u.id).state);g.coins=1000000;s.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(g),u.id);return identity})
 const server=createAuthServer({origin,store:s,provider:{},configured:false,advancedRunner:null});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=`http://127.0.0.1:${server.address().port}`
 const post=(identity,path,body)=>fetch(base+path,{method:'POST',headers:{origin,cookie:`datalab_session=${identity.sessionToken}`,'Content-Type':'application/json'},body:JSON.stringify(body)})
 try{
  for(let i=0;i<identities.length;i++)assert.equal((await post(identities[i],'/api/pet-room/join',{visitId:`http-cafe-visit-000${i}`})).status,200)
  const repeated=await Promise.all([1,2].map(()=>post(identities[0],'/api/pet-room/seat',order('http-same-order-request'))));assert.deepEqual(repeated.map(r=>r.status),[200,200]);const data=await Promise.all(repeated.map(r=>r.json()));assert.equal(data[0].order.id,data[1].order.id);assert.equal(data[1].coins,900000)
  const racing=await Promise.all(identities.slice(1).map((identity,i)=>post(identity,'/api/pet-room/seat',order(`http-race-order-request-${i}`,'water','leaf',1))));assert.deepEqual(racing.map(r=>r.status).sort(),[200,409])
  const wallets=identities.slice(1).map(i=>JSON.parse(s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(i.user.id).state).coins);assert.equal(wallets.reduce((a,b)=>a+b),1900000)
  assert.equal(s.db.prepare('SELECT COUNT(*) AS n FROM cafe_orders').get().n,2)
  assert.equal(s.db.prepare("SELECT SUM(amount) AS n FROM garden_coin_events WHERE event LIKE 'cafe:%'").get().n,-200000)
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));s.close()}
})
test('network disconnect and expired leases restore the paid drink and latest seat without extending expiry or charging',()=>{
 const f=fixture();try{
 const u=f.own('restore'),first=f.room.seat(u,order());f.room.seat(u,{tableId:'sun',seat:4})
 f.advance(16000);f.room.join(u,{visitId:'restored-network-visit-0001'});const p=self(f.room,u)
 assert.equal(p.tableId,'sun');assert.equal(p.seat,4);assert.equal(p.drinkId,'water');assert.equal(p.drinkExpiresAt,first.order.expiresAt);assert.equal(f.room.snapshot(u).coins,900000)
 const retry=f.room.seat(u,order());assert.equal(retry.alreadyPurchased,true);assert.equal(retry.activeOrderId,first.order.id);assert.equal(self(f.room,u).tableId,'sun')
 f.room.seat(u,{tableId:null});f.room.leave(u,{visitId:'restored-network-visit-0001'});f.room.join(u,{visitId:'restored-standing-visit-01'});assert.equal(self(f.room,u).tableId,null);assert.equal(self(f.room,u).drinkId,'water')
 }finally{f.close()}
})
test('reconnecting never steals an occupied chair; a full table returns the owner to the lobby with their drink',()=>{
 const f=fixture();try{
 const a=f.own('owner'),first=f.room.seat(a,order());f.room.leave(a,{visitId:'paid-cafe-visit-owner'})
 const guests=[];for(let i=0;i<6;i++){const b=f.own('guest'+i);guests.push(b);f.room.seat(b,order('restore-seat-guest-'+String(i).padStart(4,'0'),'water','leaf',i));if(i===0){f.room.join(a,{visitId:'restore-one-occupied-visit'});assert.equal(self(f.room,a).seat,1);assert.equal(self(f.room,b).seat,0);f.room.leave(a,{visitId:'restore-one-occupied-visit'})}}
 f.room.join(a,{visitId:'restore-full-table-visit01'});assert.equal(self(f.room,a).tableId,null);assert.equal(self(f.room,a).drinkId,'water');assert.equal(f.room.snapshot(a).activeOrderId,first.order.id)
 f.room.seat(a,{tableId:'sun',seat:2});assert.equal(f.room.snapshot(a).coins,900000);assert.equal(self(f.room,guests[0]).seat,0)
 }finally{f.close()}
})
test('explicit exit ends the final visit order, while closing one of several tabs keeps the shared order',()=>{
 const f=fixture();try{
 const u=f.own('multi'),first=f.room.seat(u,order());f.room.join(u,{visitId:'restore-second-tab-00001'})
 f.room.leave(u,{visitId:'paid-cafe-visit-multi',exit:true});assert.equal(f.room.snapshot(u).activeOrderId,first.order.id)
 f.room.leave(u,{visitId:'restore-second-tab-00001',exit:true});f.room.join(u,{visitId:'restore-new-visit-afterexit'});assert.equal(f.room.snapshot(u).activeOrderId,null)
 assert.throws(()=>f.room.seat(u,{tableId:'leaf',seat:0}),e=>e.status===409);assert.equal(f.room.snapshot(u).coins,900000)
 }finally{f.close()}
})
