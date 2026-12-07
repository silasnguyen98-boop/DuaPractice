import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore,publicMemberId} from './store.mjs'
import {createAuthServer} from './auth.mjs'
const sign=(s,id)=>s.signIn({sub:id,email:`${id}@test.local`,name:id,email_verified:true},86400000)
function fund(s,id,amount){s.garden(id);const state=JSON.parse(s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(id).state);state.coins=amount;s.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),id)}
test('shop debits the shared wallet once, preserves earned rankings, and persists ownership and frames',()=>{
 const s=createStore(':memory:')
 try{
  const user=sign(s,'buyer').user,other=sign(s,'other').user;fund(s,user.id,1500000)
  const earned=s.wealthLeaderboard(user.id).entries.find(e=>e.memberId===publicMemberId(user.id))?.points
  assert.throws(()=>s.shop.equip(user,{frame:'frame-leaf'}),/chưa sở hữu/)
  assert.throws(()=>s.shop.buy(user,{productId:'frame-leaf',expectedPrice:1}),/Giá sản phẩm/);assert.equal(s.shop.snapshot(user).coins,1500000)
  const bought=s.shop.buy(user,{expectedPrice:300000,productId:'frame-leaf',price:0})
  assert.equal(bought.coins,1200000);assert.equal(bought.orders.length,1)
  assert.equal(s.garden(user.id).coins,1200000)
  assert.throws(()=>s.shop.buy(user,{expectedPrice:300000,productId:'frame-leaf'}),/đã sở hữu/)
  assert.equal(s.shop.snapshot(user).coins,1200000)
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
  s.shop.buy(user,{expectedPrice:1000000,productId:'frame-sky'})
  assert.throws(()=>s.shop.buy(user,{expectedPrice:600000,productId:'frame-sun'}),/chưa đủ/)
  assert.equal(s.shop.snapshot(user).coins,200000)
  assert.equal(s.db.prepare("SELECT SUM(amount) AS amount FROM garden_coin_events WHERE user_id=? AND event LIKE 'shop:%'").get(user.id).amount,-1300000)
 }finally{s.close()}
})
test('voucher opens at 3,000,000 DUA, can be paused, and keeps private single-use codes',()=>{
 const s=createStore(':memory:')
 try{
  const user=sign(s,'buyer').user,admin=sign(s,'admin').user,other=sign(s,'other').user
  admin.role='admin';fund(s,user.id,4500000)
  assert.equal(s.shop.snapshot(null).products.find(p=>p.id==='scholarship-10').price,3000000)
  s.shop.configure(admin,{id:'scholarship-10',price:3000000,description:'Học bổng 10% lớp Bình dân học Data.',enabled:false})
  assert.throws(()=>s.shop.buy(user,{expectedPrice:3000000,productId:'scholarship-10'}),/chưa mở bán/)
  assert.throws(()=>s.shop.configure(user,{id:'scholarship-10',price:3000000,description:'10%',enabled:true}),/quản trị viên/)
  s.shop.configure(admin,{id:'scholarship-10',price:3000000,description:'Học bổng 10% lớp Bình dân học Data. Liên hệ DUA Edu để áp dụng.',enabled:true})
  const result=s.shop.buy(user,{expectedPrice:3000000,productId:'scholarship-10'}),code=result.orders[0].code
  assert.match(code,/^DUA10-[A-F0-9]{32}$/);assert.equal(result.coins,1500000)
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
 const body=JSON.stringify({expectedPrice:300000,productId:'frame-leaf'}),cookie=`datalab_session=${login.sessionToken}`
 try{
  assert.equal((await fetch(base+'/api/shop')).status,200)
  assert.equal((await fetch(base+'/api/shop/buy',{method:'POST',body,headers:{origin:'http://localhost'}})).status,401)
  assert.equal((await fetch(base+'/api/shop/buy',{method:'POST',body,headers:{cookie,origin:'https://evil.test'}})).status,403)
  assert.equal((await fetch(base+'/api/shop/configure',{method:'POST',body,headers:{cookie,origin:'http://localhost'}})).status,403)
  assert.equal((await fetch(base+'/api/shop/vouchers',{headers:{cookie}})).status,403)
  fund(s,login.user.id,301000)
  const [first,second]=await Promise.all([1,2].map(()=>fetch(base+'/api/shop/buy',{method:'POST',body,headers:{cookie,origin:'http://localhost'}})))
  assert.deepEqual([first.status,second.status].sort(),[200,409]);assert.equal(s.shop.snapshot(login.user).coins,1000)
  assert.equal((await fetch(base+'/api/shop/equip',{method:'POST',body:JSON.stringify({frame:'frame-leaf'}),headers:{cookie,origin:'http://localhost'}})).status,200)
  assert.equal(s.session(login.sessionToken).avatarFrame,'frame-leaf')
 }finally{await new Promise(resolve=>server.close(resolve));s.close()}
})

test('Plus is closed to new purchases and historical entitlements and receipts stay valid',()=>{
 const s=createStore(':memory:')
 try{
  const signed=sign(s,'plus-buyer'),user=signed.user,admin=sign(s,'plus-admin')
  s.setRole(admin.user.email,'admin')
  fund(s,user.id,2400000)
  const stored=s.db.prepare('SELECT config FROM shop_products WHERE id=?').get('plus-7d')
  s.db.prepare('UPDATE shop_products SET config=? WHERE id=?').run(JSON.stringify({...JSON.parse(stored.config),enabled:true}),'plus-7d')
  const body={productId:'plus-7d',expectedDurationDays:1,expectedPrice:1000000,requestId:crypto.randomUUID()}
  assert.equal(s.shop.snapshot(user).products.find(p=>p.id===body.productId).enabled,false)
  assert.throws(()=>s.shop.buy(user,body),/ngừng bán/)
  assert.throws(()=>s.shop.configure(s.session(admin.sessionToken),{id:body.productId,price:1000000,description:'Plus',enabled:true}),{status:400})
  const now=Date.now(),expiry=now+86400000
  s.db.prepare("UPDATE users SET role='plus',plus_expires_at=? WHERE id=?").run(expiry,user.id)
  s.db.prepare("INSERT INTO shop_membership_orders(id,user_id,request_id,product_id,price,created_at,expires_at,description) VALUES(?,?,?,?,?,?,?,?)").run(crypto.randomUUID(),user.id,body.requestId,body.productId,body.expectedPrice,now,expiry,'Historical purchase')
  const replay=s.shop.buy(user,body)
  assert.deepEqual(replay.membership,{expiresAt:expiry,alreadyPurchased:true})
  assert.equal(s.shop.snapshot(user).orders.length,1)
  assert.equal(s.session(signed.sessionToken).plusExpiresAt,expiry)
  assert.equal(replay.coins,2400000)
  assert.throws(()=>s.shop.buy(user,{...body,requestId:crypto.randomUUID()}),/ngừng bán/)
 }finally{s.close()}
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
  s.db.prepare("DELETE FROM app_migrations WHERE scope='shop' AND id=?").run('20261025-scholarship-frame-prices');s.db.prepare("DELETE FROM app_migrations WHERE scope='shop' AND id=?").run('20261107-dua-value-v2');s.close();s=createStore(file)
  const prices=Object.fromEntries(s.shop.snapshot(null).products.filter(p=>!p.rewardOnly&&p.price!=null).map(p=>[p.id,p.price]))
  assert.deepEqual(prices,{"outfit-data-field":3750000,"outfit-data-studio":4800000,"outfit-data-lab":6500000,"outfit-data-cargo":2200000,"outfit-data-denim":2900000,"outfit-data-cap":20000000,"outfit-data-headphones":9000000,"outfit-data-leaf-wings":50000000,"outfit-data-frost-wings":50000000,"outfit-data-dusk-wings":50000000,"outfit-data-main-aura":5000000000,"outfit-data-hair-chestnut":100000,"outfit-data-hair-lilac":120000,"outfit-data-hair-cloud":140000,"noel-box":10000000,"dreamers-box":5000000,"fallen-box":5000000,"choice-box":7500000,"data-squad-box":2000000,"universe-message": 500000, "mystery-egg": 2000000, "background-meadow": 500000, "background-sunset": 1000000, "background-starlight": 2000000, "plus-7d": 1000000, "scholarship-10": 3000000, "frame-leaf": 300000, "frame-sun": 600000, "frame-sky": 1000000})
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
  fund(s,user.id,1500000)
  const backgrounds=s.shop.snapshot(null).products.filter(p=>p.kind==='background')
  assert.equal(backgrounds.length,3)
  assert.throws(()=>s.shop.equip(user,{background:'background-meadow'}),/chưa sở hữu/)
  assert.throws(()=>s.shop.buy(user,{productId:'background-meadow',expectedPrice:1}),/Giá sản phẩm/)
  const bought=s.shop.buy(user,{productId:'background-meadow',expectedPrice:500000})
  assert.equal(bought.coins,1000000)
  assert.throws(()=>s.shop.buy(user,{productId:'background-meadow',expectedPrice:500000}),/đã sở hữu/)
  s.shop.buy(user,{productId:'frame-leaf',expectedPrice:300000})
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
  assert.equal(s.shop.snapshot(user).coins,700000)
  s.shop.equip(user,{background:'background-meadow'})
  assert.equal(s.session(signed.sessionToken).profileBackground,'background-meadow')
  assert.equal(s.shop.snapshot(user).orders.filter(o=>o.productId==='background-meadow').length,1)
 }finally{s.close()}
})

test('background ownership and selection survive store restart',async()=>{
 const {mkdtempSync,rmSync}=await import('node:fs'),{tmpdir}=await import('node:os'),{join}=await import('node:path')
 const directory=mkdtempSync(join(tmpdir(),'dua-background-')),file=join(directory,'auth.sqlite');let s=createStore(file)
 try{
  const signed=sign(s,'persistent-background');fund(s,signed.user.id,2200000)
  s.shop.buy(signed.user,{productId:'background-starlight',expectedPrice:2000000})
  s.shop.equip(signed.user,{background:'background-starlight'})
  s.close();s=createStore(file)
  assert.equal(s.shop.snapshot(signed.user).background,'background-starlight')
  assert.equal(s.shop.snapshot(signed.user).coins,200000)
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
  s.db.prepare("DELETE FROM app_migrations WHERE scope='shop' AND id=?").run('20261027-plus-one-day');s.close();s=createStore(file)
  const product=s.shop.snapshot(null).products.find(p=>p.id==='plus-7d')
  assert.equal(product.name,'Plus 1 ngày');assert.match(product.description,/trong 1 ngày/);assert.equal(product.price,62000);assert.equal(product.enabled,false)
  assert.equal(s.session(signed.sessionToken).plusExpiresAt,expiry)
 }finally{s.close();rmSync(directory,{recursive:true,force:true})}
})
