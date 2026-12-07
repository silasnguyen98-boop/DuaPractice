import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore} from './store.mjs'
import {createAuthServer} from './auth.mjs'
import {universeMessageCatalog,pickUniverseMessage} from './universe-messages.mjs'
const sign=(s,id)=>s.signIn({sub:id,email:`${id}@universe.test`,name:id,email_verified:true},86400000)
function fund(s,u,amount){s.garden(u.id);const state=JSON.parse(s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(u.id).state);state.coins=amount;s.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),u.id)}
const draw=(requestId='universe-draw-request-0001',expectedPrice=500000)=>({productId:'universe-message',requestId,expectedPrice})
test('366 complete messages have unique IDs, titles and bodies; every card is reachable',()=>{
 assert.equal(universeMessageCatalog.length,366);assert.equal(new Set(universeMessageCatalog.map(c=>c.id)).size,366);assert.equal(new Set(universeMessageCatalog.map(c=>c.title)).size,366);assert.equal(new Set(universeMessageCatalog.map(c=>c.body)).size,366)
 for(let i=0;i<366;i++){const c=pickUniverseMessage(i);assert.ok(c.title&&c.body&&c.prompt);assert.ok(['light','moon','sun','star'].includes(c.theme))}
 assert.throws(()=>pickUniverseMessage(-1));assert.throws(()=>pickUniverseMessage(366))
})
test('daily draws charge exactly once per request, never repeat cards and history is private',()=>{
 const s=createStore(':memory:')
 try{
  const a=sign(s,'reader').user,b=sign(s,'other').user;fund(s,a,1500000)
  const first=s.shop.buy(a,draw(),1000),again=s.shop.buy(a,draw(),2000)
  assert.equal(first.coins,1000000);assert.deepEqual(first.messageDraw,again.messageDraw);assert.equal(again.coins,1000000);assert.equal(again.alreadyPurchased,true);assert.equal(again.garden.coins,again.coins,'retry carries the current wallet state for the navigation balance')
  const second=s.shop.buy(a,draw('universe-draw-request-0002'),86401000)
  assert.equal(second.coins,500000);assert.notEqual(first.messageDraw.id,second.messageDraw.id);assert.equal(second.universeMessages.length,2)
  assert.equal(s.shop.snapshot(b).universeMessages.length,0);assert.equal(s.shop.snapshot(null).universeMessages.length,0)
  assert.equal(s.db.prepare("SELECT SUM(amount) AS amount FROM garden_coin_events WHERE user_id=? AND event LIKE 'shop:%'").get(a.id).amount,-1000000)
  assert.equal(s.shop.snapshot(a).companion,null,'drawing a message does not grant a pet')
 }finally{s.close()}
})
test('failed price / funds / invalid request checks leave wallet and history unchanged; disabled account cannot buy',()=>{
 const s=createStore(':memory:')
 try{
  const a=sign(s,'limited').user;fund(s,a,499999)
  assert.throws(()=>s.shop.buy(a,draw('short')),/không hợp lệ/)
  assert.throws(()=>s.shop.buy(a,draw(undefined,1)),/Giá/)
  assert.throws(()=>s.shop.buy(a,draw()),/chưa đủ/)
  assert.equal(s.shop.snapshot(a).coins,499999);assert.equal(s.shop.snapshot(a).universeMessages.length,0)
  assert.equal(s.db.prepare("SELECT COUNT(*) AS n FROM garden_coin_events WHERE user_id=? AND event LIKE 'shop:%'").get(a.id).n,0)
  fund(s,a,1500000);s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(a.id)
  assert.throws(()=>s.shop.buy(a,draw()),/không khả dụng/)
 }finally{s.close()}
})
test('a saved message survives restart; retry remains free after price change or sale closure',()=>{
 const dir=mkdtempSync(join(tmpdir(),'dua-universe-')),file=join(dir,'auth.sqlite');let s=createStore(file)
 try{
  const a=sign(s,'persistent').user,admin=sign(s,'admin').user;admin.role='admin';fund(s,a,3000000)
  const first=s.shop.buy(a,draw(),1000)
  s.shop.configure(admin,{id:'universe-message',price:20000,enabled:false,description:'Bộ bài tạm nghỉ'})
  s.close();s=createStore(file)
  assert.deepEqual(s.shop.snapshot(a).universeMessages[0],first.messageDraw)
  const replay=s.shop.buy(a,draw());assert.equal(replay.coins,2500000);assert.deepEqual(replay.messageDraw,first.messageDraw)
  assert.throws(()=>s.shop.buy(a,draw('universe-draw-request-0002')),/tạm nghỉ/)
  s.shop.configure(admin,{id:'universe-message',price:20000,enabled:true,description:'Giá mới'})
  assert.throws(()=>s.shop.buy(a,draw('universe-draw-request-0002')),/Giá/)
  assert.equal(s.shop.buy(a,draw('universe-draw-request-0002',20000),86401000).coins,2480000)
 }finally{s.close();rmSync(dir,{recursive:true,force:true})}
})
test('shop API requires login and same-origin purchase requests; public snapshots expose no messages',async()=>{
 const s=createStore(':memory:'),a=sign(s,'api-reader');fund(s,a.user,1500000)
 const origin='http://localhost',server=createAuthServer({origin,store:s,provider:{},configured:false,advancedRunner:null});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=`http://127.0.0.1:${server.address().port}`
 try{
  assert.equal((await fetch(base+'/api/shop/buy',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(draw())})).status,401)
  const headers={origin:'https://evil.test',cookie:`datalab_session=${a.sessionToken}`,'Content-Type':'application/json'}
  assert.equal((await fetch(base+'/api/shop/buy',{method:'POST',headers,body:JSON.stringify(draw())})).status,403)
  headers.origin=origin;const response=await fetch(base+'/api/shop/buy',{method:'POST',headers,body:JSON.stringify(draw())});assert.equal(response.status,200);assert.ok((await response.json()).messageDraw.body)
  const publicData=await fetch(base+'/api/shop').then(r=>r.json());assert.deepEqual(publicData.universeMessages,[])
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));s.close()}
})

test('three daily draws reset at Vietnam midnight; a fourth attempt never debits',()=>{
 const s=createStore(':memory:')
 try{
  const a=sign(s,'midnight').user,b=sign(s,'midnight-other').user;fund(s,a,4000000);fund(s,b,1000000)
  const at=Date.UTC(2026,10,8,16,59,59),ids=new Set()
  for(let i=0;i<3;i++){const value=s.shop.buy(a,draw(`midnight-draw-request-${i}`),at+i);ids.add(value.messageDraw.cardId);assert.equal(value.universeMessageStatus.remainingToday,2-i);assert.equal(value.universeMessageStatus.dailyLimit,3)}
  assert.equal(ids.size,3)
  const full=s.shop.buy(a,draw('midnight-draw-request-0'),at+10);assert.equal(full.universeMessageStatus.nextDrawAt,at+1000);assert.equal(full.alreadyPurchased,true)
  assert.throws(()=>s.shop.buy(a,draw('midnight-draw-request-fourth'),at+999),e=>e.status===429)
  assert.equal(s.shop.snapshot(a).coins,2500000)
  const next=s.shop.buy(a,draw('midnight-next-day-request'),at+1000);assert.ok(!ids.has(next.messageDraw.cardId));assert.equal(next.coins,2000000);assert.equal(next.universeMessageStatus.remainingToday,2)
  assert.equal(s.shop.buy(b,draw('midnight-other-request-01'),at+1001).coins,500000,'limits are per account')
 }finally{s.close()}
})
test('122 days with three draws each yield the complete unique set; all history is available and completion never charges again',()=>{
 const s=createStore(':memory:')
 try{
  const a=sign(s,'complete').user;fund(s,a,366*500000);const ids=new Set()
  for(let i=0;i<366;i++){
   const result=s.shop.buy(a,draw(`complete-draw-request-${String(i).padStart(4,'0')}`),1000+Math.floor(i/3)*86400000)
   assert.ok(!ids.has(result.messageDraw.cardId));ids.add(result.messageDraw.cardId)
   assert.equal(result.universeMessageStatus.collected,i+1)
   if(i%3===2)assert.throws(()=>s.shop.buy(a,draw(`duplicate-day-request-${String(i).padStart(4,'0')}`),1001+Math.floor(i/3)*86400000),e=>e.status===(i===365?409:429))
  }
  const snapshot=s.shop.snapshot(a)
  assert.equal(ids.size,366);assert.equal(snapshot.universeMessages.length,366);assert.equal(snapshot.coins,0);assert.equal(snapshot.universeMessageStatus.completed,true)
  assert.throws(()=>s.shop.buy(a,draw('after-completion-request'),367*86400000),e=>e.status===409)
  assert.equal(s.shop.buy(a,draw('complete-draw-request-0000'),367*86400000).coins,0)
 }finally{s.close()}
})
test('price migration preserves old receipts, old duplicate cards and subsequent admin edits',()=>{
 const dir=mkdtempSync(join(tmpdir(),'dua-universe-migrate-')),file=join(dir,'auth.sqlite');let s=createStore(file)
 try{
  const a=sign(s,'legacy-reader').user,admin=sign(s,'legacy-admin').user;admin.role='admin';fund(s,a,2000000)
  const old=universeMessageCatalog[0]
  for(let i=0;i<2;i++)s.db.prepare('INSERT INTO universe_message_draws VALUES(?,?,?,?,?,?,?,?,?,?)').run(`old-draw-${i}`,a.id,`old-request-0000000${i}`,old.id,old.title,old.body,old.prompt,old.theme,10000,1000+i)
  s.shop.configure(admin,{id:'universe-message',price:10000,enabled:true,description:'Bộ 24 lá cũ'})
  s.db.prepare("DELETE FROM app_migrations WHERE scope='shop' AND id=?").run('20261108-universe-366-daily-50k')
  s.close();s=createStore(file)
  const snapshot=s.shop.snapshot(a);assert.equal(snapshot.products.find(p=>p.id==='universe-message').price,500000);assert.equal(snapshot.coins,2000000);assert.equal(snapshot.universeMessages.length,2);assert.equal(snapshot.universeMessageStatus.collected,1)
  assert.equal(s.shop.buy(a,draw('old-request-00000000'),86401000).alreadyPurchased,true)
  const next=s.shop.buy(a,draw('legacy-next-request-0001'),86401000);assert.notEqual(next.messageDraw.cardId,old.id)
  s.shop.configure(admin,{id:'universe-message',price:600000,enabled:true,description:'Giá đã chỉnh'})
  s.close();s=createStore(file);assert.equal(s.shop.snapshot(a).products.find(p=>p.id==='universe-message').price,600000)
 }finally{s.close();rmSync(dir,{recursive:true,force:true})}
})

test('simultaneous API draws from separate tabs admit only three charges for the day',async()=>{
 const s=createStore(':memory:'),a=sign(s,'concurrent-reader');fund(s,a.user,2000000)
 const origin='http://localhost',server=createAuthServer({origin,store:s,provider:{},configured:false,advancedRunner:null});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=`http://127.0.0.1:${server.address().port}`
 try{
  const responses=await Promise.all([1,2,3,4].map(i=>fetch(base+'/api/shop/buy',{method:'POST',headers:{origin,cookie:`datalab_session=${a.sessionToken}`,'Content-Type':'application/json'},body:JSON.stringify(draw(`concurrent-draw-request-${i}`))})))
  assert.deepEqual(responses.map(r=>r.status).sort(),[200,200,200,429]);assert.equal(s.shop.snapshot(a.user).coins,500000);assert.equal(s.shop.snapshot(a.user).universeMessages.length,3)
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));s.close()}
})

test('saved cards and receipt retries show clearer catalog wording without rewriting purchase records',()=>{
 const s=createStore(':memory:')
 try{
  const a=sign(s,'edited-wording').user;fund(s,a,1000000)
  const first=s.shop.buy(a,draw(),1000),card=universeMessageCatalog.find(c=>c.id===first.messageDraw.cardId)
  s.db.prepare('UPDATE universe_message_draws SET title=?,body=?,prompt=? WHERE id=?').run('Tên cũ','Câu chữ cũ chưa rõ ý','Gợi ý chung chung',first.messageDraw.id)
  const saved=s.shop.snapshot(a).universeMessages[0],replay=s.shop.buy(a,draw(),2000)
  for(const value of [saved,replay.messageDraw]){assert.equal(value.title,card.title);assert.equal(value.body,card.body);assert.equal(value.prompt,card.prompt);assert.equal(value.id,first.messageDraw.id);assert.equal(value.price,500000);assert.equal(value.createdAt,1000)}
  assert.equal(replay.coins,500000);assert.equal(replay.alreadyPurchased,true)
  assert.equal(s.db.prepare('SELECT body FROM universe_message_draws WHERE id=?').get(first.messageDraw.id).body,'Câu chữ cũ chưa rõ ý','original purchase snapshot remains intact')
  assert.equal(s.shop.snapshot(a).universeMessageStatus.collected,1)
 }finally{s.close()}
})
