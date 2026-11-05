import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore,publicMemberId} from './store.mjs'
import {createAuthServer} from './auth.mjs'
const sign=(s,id)=>s.signIn({sub:id,email:`${id}@test.local`,name:id,email_verified:true},86400000)
function fund(s,id,amount){s.garden(id);const state=JSON.parse(s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(id).state);state.coins=amount;s.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),id)}
test('shop debits the shared wallet once, preserves earned rankings, and persists ownership and frames',()=>{
 const s=createStore(':memory:')
 try{
  const user=sign(s,'buyer').user,other=sign(s,'other').user;fund(s,user.id,25000)
  const earned=s.wealthLeaderboard(user.id).entries.find(e=>e.memberId===publicMemberId(user.id))?.points
  assert.throws(()=>s.shop.equip(user,{frame:'frame-leaf'}),/chưa sở hữu/)
  assert.throws(()=>s.shop.buy(user,{productId:'frame-leaf',expectedPrice:1}),/Giá sản phẩm/);assert.equal(s.shop.snapshot(user).coins,25000)
  const bought=s.shop.buy(user,{expectedPrice:5000,productId:'frame-leaf',price:0})
  assert.equal(bought.coins,20000);assert.equal(bought.orders.length,1)
  assert.equal(s.garden(user.id).coins,20000)
  assert.throws(()=>s.shop.buy(user,{expectedPrice:5000,productId:'frame-leaf'}),/đã sở hữu/)
  assert.equal(s.shop.snapshot(user).coins,20000)
  assert.equal(s.shop.snapshot(other).orders.length,0)
  assert.equal(s.wealthLeaderboard(user.id).entries.find(e=>e.memberId===publicMemberId(user.id))?.points,earned)
  assert.equal(s.shop.equip(user,{frame:'frame-leaf'}).frame,'frame-leaf')
  assert.equal(s.memberProfile(publicMemberId(user.id)).member.avatarFrame,'frame-leaf')
  for(const board of [s.wealthLeaderboard(user.id),s.leaderboard(user.id)]){
   assert.equal(board.currentUser.avatarFrame,'frame-leaf')
   assert.equal(board.entries.find(e=>e.memberId===publicMemberId(user.id)).avatarFrame,'frame-leaf')
   assert.equal(board.entries.find(e=>e.memberId===publicMemberId(other.id)).avatarFrame,null)
  }
  assert.equal(s.shop.equip(user,{frame:null}).frame,null)
  assert.equal(s.wealthLeaderboard(user.id).currentUser.avatarFrame,null)
  assert.equal(s.leaderboard(user.id).currentUser.avatarFrame,null)
  s.shop.buy(user,{expectedPrice:15000,productId:'frame-sky'})
  assert.throws(()=>s.shop.buy(user,{expectedPrice:10000,productId:'frame-sun'}),/chưa đủ/)
  assert.equal(s.shop.snapshot(user).coins,5000)
  assert.equal(s.db.prepare("SELECT SUM(amount) AS amount FROM garden_coin_events WHERE user_id=? AND event LIKE 'shop:%'").get(user.id).amount,-20000)
 }finally{s.close()}
})
test('voucher opens at 100,000 DUA, can be paused, and keeps private single-use codes',()=>{
 const s=createStore(':memory:')
 try{
  const user=sign(s,'buyer').user,admin=sign(s,'admin').user,other=sign(s,'other').user
  admin.role='admin';fund(s,user.id,150000)
  assert.equal(s.shop.snapshot(null).products.find(p=>p.id==='scholarship-10').price,100000)
  s.shop.configure(admin,{id:'scholarship-10',price:100000,description:'Học bổng 10% lớp Bình dân học Data.',enabled:false})
  assert.throws(()=>s.shop.buy(user,{expectedPrice:100000,productId:'scholarship-10'}),/chưa mở bán/)
  assert.throws(()=>s.shop.configure(user,{id:'scholarship-10',price:100000,description:'10%',enabled:true}),/quản trị viên/)
  s.shop.configure(admin,{id:'scholarship-10',price:100000,description:'Học bổng 10% lớp Bình dân học Data. Liên hệ DUA Edu để áp dụng.',enabled:true})
  const result=s.shop.buy(user,{expectedPrice:100000,productId:'scholarship-10'}),code=result.orders[0].code
  assert.match(code,/^DUA10-[A-F0-9]{32}$/);assert.equal(result.coins,50000)
  assert.equal(s.shop.snapshot(other).orders.length,0);assert.equal(s.shop.snapshot(null).orders.length,0)
  assert.throws(()=>s.shop.redeem(user,{code}),/quản trị viên/)
  assert.throws(()=>s.shop.vouchers(user),/quản trị viên/)
  assert.equal(s.shop.redeem(admin,{code},12345).vouchers[0].redeemedAt,12345)
  assert.throws(()=>s.shop.redeem(admin,{code}),/đã được sử dụng/)
  assert.equal(s.shop.snapshot(user).orders[0].redeemedAt,12345)
 }finally{s.close()}
})
test('shop API requires a session, same-origin writes, and admin for product configuration',async()=>{
 const s=createStore(':memory:'),login=sign(s,'buyer'),server=createAuthServer({store:s,origin:'http://localhost',provider:{},log:{error:console.error}})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=`http://127.0.0.1:${server.address().port}`
 const body=JSON.stringify({expectedPrice:5000,productId:'frame-leaf'}),cookie=`datalab_session=${login.sessionToken}`
 try{
  assert.equal((await fetch(base+'/api/shop')).status,200)
  assert.equal((await fetch(base+'/api/shop/buy',{method:'POST',body,headers:{origin:'http://localhost'}})).status,401)
  assert.equal((await fetch(base+'/api/shop/buy',{method:'POST',body,headers:{cookie,origin:'https://evil.test'}})).status,403)
  assert.equal((await fetch(base+'/api/shop/configure',{method:'POST',body,headers:{cookie,origin:'http://localhost'}})).status,403)
  assert.equal((await fetch(base+'/api/shop/vouchers',{headers:{cookie}})).status,403)
  fund(s,login.user.id,6000)
  const [first,second]=await Promise.all([1,2].map(()=>fetch(base+'/api/shop/buy',{method:'POST',body,headers:{cookie,origin:'http://localhost'}})))
  assert.deepEqual([first.status,second.status].sort(),[200,409]);assert.equal(s.shop.snapshot(login.user).coins,1000)
  assert.equal((await fetch(base+'/api/shop/equip',{method:'POST',body:JSON.stringify({frame:'frame-leaf'}),headers:{cookie,origin:'http://localhost'}})).status,200)
  assert.equal(s.session(login.sessionToken).avatarFrame,'frame-leaf')
 }finally{await new Promise(resolve=>server.close(resolve));s.close()}
})

test('Plus 1 day costs 50,000 DUA, activates immediately and can be extended with safe retries',()=>{
 const s=createStore(':memory:')
 try{
  const signed=sign(s,'plus-buyer'),user=signed.user;fund(s,user.id,120000)
  const product=s.shop.snapshot(null).products.find(p=>p.id==='plus-7d')
  assert.equal(product.price,50000);assert.equal(product.enabled,true);assert.equal(product.kind,'membership')
  const now=Date.now(),requestId=crypto.randomUUID(),body={productId:'plus-7d',expectedDurationDays:1,expectedPrice:50000,requestId}
  assert.throws(()=>s.shop.buy(user,{...body,expectedDurationDays:7},now),/Thời hạn gói/)
  assert.equal(s.shop.snapshot(user).coins,120000)
  const first=s.shop.buy(user,body,now)
  assert.equal(first.coins,70000);assert.equal(first.membership.expiresAt,now+86400000)
  assert.equal(s.session(signed.sessionToken).role,'plus');assert.equal(s.session(signed.sessionToken).plusExpiresAt,first.membership.expiresAt)
  assert.equal(first.orders[0].expiresAt,first.membership.expiresAt)
  const retry=s.shop.buy(user,body,now+1)
  assert.equal(retry.coins,70000);assert.equal(retry.garden.coins,70000);assert.equal(retry.membership.alreadyPurchased,true);assert.equal(retry.orders.length,1)
  const second=s.shop.buy(user,{...body,requestId:crypto.randomUUID()},now)
  assert.equal(second.coins,20000);assert.equal(second.membership.expiresAt,now+2*86400000);assert.equal(second.orders.length,2);assert.equal(second.orders[0].expiresAt,second.membership.expiresAt)
  assert.equal(s.garden(user.id).coins,20000)
  assert.equal(s.db.prepare("SELECT SUM(amount) AS total FROM garden_coin_events WHERE user_id=? AND event LIKE 'shop:%'").get(user.id).total,-100000)
  assert.throws(()=>s.shop.buy(user,{...body,requestId:crypto.randomUUID()},now+2000),/chưa đủ DUA/)
  assert.equal(s.shop.snapshot(user).coins,20000);assert.equal(s.shop.snapshot(user).orders.length,2)
  assert.equal(s.session(signed.sessionToken).plusExpiresAt,now+2*86400000)
 }finally{s.close()}
})
test('Plus purchases reject stale prices and protect Pro, unlimited Plus, and disabled accounts without charging',()=>{
 const s=createStore(':memory:')
 try{
  const free=sign(s,'free').user;fund(s,free.id,60000)
  const body={productId:'plus-7d',expectedDurationDays:1,expectedPrice:50000,requestId:crypto.randomUUID()}
  assert.throws(()=>s.shop.buy(free,{...body,expectedPrice:1}),/Giá sản phẩm/)
  assert.throws(()=>s.shop.buy(free,{...body,requestId:null}),/Yêu cầu mua/)
  for(const role of ['admin','student','plus']){
   const user=sign(s,'protected-'+role).user;s.setRole(user.email,role);fund(s,user.id,60000)
   assert.throws(()=>s.shop.buy({...user,role:'guest'},{...body,requestId:crypto.randomUUID()}),/Pro|Plus không giới hạn/)
   assert.equal(s.shop.snapshot(user).coins,60000);assert.equal(s.shop.snapshot(user).orders.length,0)
  }
  s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(free.id)
  assert.throws(()=>s.shop.buy(free,body),/không khả dụng/)
  assert.equal(s.shop.snapshot(free).coins,60000)
 }finally{s.close()}
})
test('concurrent Plus purchase retries debit once and future renewals use the current wallet',async()=>{
 const s=createStore(':memory:'),origin='http://localhost',signed=sign(s,'http-plus');fund(s,signed.user.id,50000)
 const server=createAuthServer({store:s,origin,provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=`http://127.0.0.1:${server.address().port}`
 const body={productId:'plus-7d',expectedDurationDays:1,expectedPrice:50000,requestId:crypto.randomUUID()}
 const post=value=>fetch(base+'/api/shop/buy',{method:'POST',headers:{Origin:origin,Cookie:`datalab_session=${signed.sessionToken}`,'Content-Type':'application/json'},body:JSON.stringify(value)})
 try{
  const results=await Promise.all([post(body),post(body)])
  assert.ok(results.every(r=>r.status===200))
  const values=await Promise.all(results.map(r=>r.json()));assert.deepEqual(values.map(v=>v.membership.alreadyPurchased).sort(),[false,true])
  assert.equal(s.shop.snapshot(signed.user).coins,0);assert.equal(s.shop.snapshot(signed.user).orders.length,1)
  assert.equal((await post({...body,requestId:crypto.randomUUID()})).status,409)
  assert.equal(s.shop.snapshot(signed.user).coins,0)
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));s.close()}
})
test('Plus purchase receipts persist across reopen and replay after a price change',async()=>{
 const {mkdtempSync,rmSync}=await import('node:fs'),{tmpdir}=await import('node:os'),{join}=await import('node:path')
 const directory=mkdtempSync(join(tmpdir(),'dua-shop-plus-')),file=join(directory,'auth.sqlite');let s=createStore(file)
 try{
  const signed=sign(s,'persistent-plus'),admin=sign(s,'shop-admin');s.setRole(admin.user.email,'admin');fund(s,signed.user.id,60000)
  const body={productId:'plus-7d',expectedDurationDays:1,expectedPrice:50000,requestId:crypto.randomUUID()},first=s.shop.buy(signed.user,body)
  const expiry=first.membership.expiresAt;s.close();s=createStore(file)
  s.shop.configure(s.session(admin.sessionToken),{id:'plus-7d',price:60000,description:'Plus 1 ngày',enabled:false})
  const replay=s.shop.buy(signed.user,body)
  assert.equal(replay.coins,10000);assert.equal(replay.membership.alreadyPurchased,true);assert.equal(replay.membership.expiresAt,expiry)
  assert.equal(s.session(signed.sessionToken).plusExpiresAt,expiry)
 }finally{s.close();rmSync(directory,{recursive:true,force:true})}
})

test('new shop prices migrate once, preserving prior purchases and later admin configuration',async()=>{
 const {mkdtempSync,rmSync}=await import('node:fs'),{tmpdir}=await import('node:os'),{join}=await import('node:path')
 const directory=mkdtempSync(join(tmpdir(),'dua-shop-prices-')),file=join(directory,'auth.sqlite');let s=createStore(file)
 try{
  const buyer=sign(s,'legacy-buyer'),admin=sign(s,'price-admin');s.setRole(admin.user.email,'admin');fund(s,buyer.user.id,10000)
  for(const [id,price] of [['scholarship-10',null],['frame-leaf',150],['frame-sun',250],['frame-sky',250]]){
   const p=s.shop.snapshot(null).products.find(p=>p.id===id);s.db.prepare('UPDATE shop_products SET config=? WHERE id=?').run(JSON.stringify({...p,price,enabled:id!=='scholarship-10'}),id)
  }
  s.shop.buy(buyer.user,{productId:'frame-leaf',expectedPrice:150})
  s.db.prepare('DELETE FROM shop_catalog_updates WHERE id=?').run('20261025-scholarship-frame-prices');s.close();s=createStore(file)
  const prices=Object.fromEntries(s.shop.snapshot(null).products.filter(p=>!p.rewardOnly).map(p=>[p.id,p.price]))
  assert.deepEqual(prices,{'background-meadow':8000,'background-sunset':12000,'background-starlight':18000,'plus-7d':50000,'scholarship-10':100000,'frame-leaf':5000,'frame-sun':10000,'frame-sky':15000})
  assert.equal(s.shop.snapshot(null).products.find(p=>p.id==='scholarship-10').enabled,true)
  assert.equal(s.shop.snapshot(buyer.user).orders[0].price,150);assert.equal(s.shop.snapshot(buyer.user).coins,9850)
  s.shop.configure(s.session(admin.sessionToken),{id:'frame-leaf',price:7000,description:'Mầm xanh',enabled:true});s.close();s=createStore(file)
  assert.equal(s.shop.snapshot(null).products.find(p=>p.id==='frame-leaf').price,7000)
 }finally{s.close();rmSync(directory,{recursive:true,force:true})}
})

test('profile backgrounds are permanent purchases and equip independently of avatar frames',()=>{
 const s=createStore(':memory:')
 try{
  const signed=sign(s,'background-buyer'),user=signed.user,other=sign(s,'background-other').user
  fund(s,user.id,50000)
  const backgrounds=s.shop.snapshot(null).products.filter(p=>p.kind==='background')
  assert.equal(backgrounds.length,3)
  assert.throws(()=>s.shop.equip(user,{background:'background-meadow'}),/chưa sở hữu/)
  assert.throws(()=>s.shop.buy(user,{productId:'background-meadow',expectedPrice:1}),/Giá sản phẩm/)
  const bought=s.shop.buy(user,{productId:'background-meadow',expectedPrice:8000})
  assert.equal(bought.coins,42000)
  assert.throws(()=>s.shop.buy(user,{productId:'background-meadow',expectedPrice:8000}),/đã sở hữu/)
  s.shop.buy(user,{productId:'frame-leaf',expectedPrice:5000})
  s.shop.equip(user,{frame:'frame-leaf'})
  assert.equal(s.shop.equip(user,{background:'background-meadow'}).background,'background-meadow')
  assert.equal(s.shop.snapshot(user).frame,'frame-leaf')
  assert.equal(s.session(signed.sessionToken).profileBackground,'background-meadow')
  assert.equal(s.memberProfile(publicMemberId(user.id)).member.profileBackground,'background-meadow')
  assert.equal(s.shop.snapshot(other).background,null)
  assert.throws(()=>s.shop.equip(other,{background:'background-meadow'}),/chưa sở hữu/)
  assert.throws(()=>s.shop.equip(user,{background:'frame-leaf'}),/chưa sở hữu/)
  assert.equal(s.shop.equip(user,{background:null}).background,null)
  assert.equal(s.shop.snapshot(user).frame,'frame-leaf')
  assert.equal(s.shop.snapshot(user).coins,37000)
  s.shop.equip(user,{background:'background-meadow'})
  assert.equal(s.session(signed.sessionToken).profileBackground,'background-meadow')
  assert.equal(s.shop.snapshot(user).orders.filter(o=>o.productId==='background-meadow').length,1)
 }finally{s.close()}
})

test('background ownership and selection survive store restart',async()=>{
 const {mkdtempSync,rmSync}=await import('node:fs'),{tmpdir}=await import('node:os'),{join}=await import('node:path')
 const directory=mkdtempSync(join(tmpdir(),'dua-background-')),file=join(directory,'auth.sqlite');let s=createStore(file)
 try{
  const signed=sign(s,'persistent-background');fund(s,signed.user.id,20000)
  s.shop.buy(signed.user,{productId:'background-starlight',expectedPrice:18000})
  s.shop.equip(signed.user,{background:'background-starlight'})
  s.close();s=createStore(file)
  assert.equal(s.shop.snapshot(signed.user).background,'background-starlight')
  assert.equal(s.shop.snapshot(signed.user).coins,2000)
  assert.equal(s.session(signed.sessionToken).profileBackground,'background-starlight')
  assert.equal(s.shop.snapshot(signed.user).orders[0].productId,'background-starlight')
 }finally{s.close();rmSync(directory,{recursive:true,force:true})}
})

test('Plus one-day migration updates legacy catalog once and preserves existing membership expiry',async()=>{
 const {mkdtempSync,rmSync}=await import('node:fs'),{tmpdir}=await import('node:os'),{join}=await import('node:path')
 const directory=mkdtempSync(join(tmpdir(),'dua-shop-duration-')),file=join(directory,'auth.sqlite');let s=createStore(file)
 try{
  const signed=sign(s,'legacy-duration'),expiry=Date.now()+7*86400000
  s.db.prepare("UPDATE users SET role='plus',plus_expires_at=? WHERE id=?").run(expiry,signed.user.id)
  s.db.prepare('UPDATE shop_products SET config=? WHERE id=?').run(JSON.stringify({id:'plus-7d',kind:'membership',name:'Plus 7 ngày',description:'Plus 7 ngày',price:62000,enabled:false}),'plus-7d')
  s.db.prepare('DELETE FROM shop_catalog_updates WHERE id=?').run('20261027-plus-one-day');s.close();s=createStore(file)
  const product=s.shop.snapshot(null).products.find(p=>p.id==='plus-7d')
  assert.equal(product.name,'Plus 1 ngày');assert.match(product.description,/trong 1 ngày/);assert.equal(product.price,62000);assert.equal(product.enabled,false)
  assert.equal(s.session(signed.sessionToken).plusExpiresAt,expiry)
 }finally{s.close();rmSync(directory,{recursive:true,force:true})}
})
