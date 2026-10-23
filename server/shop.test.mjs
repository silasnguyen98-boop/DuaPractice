import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore,publicMemberId} from './store.mjs'
import {createAuthServer} from './auth.mjs'
const sign=(s,id)=>s.signIn({sub:id,email:`${id}@test.local`,name:id,email_verified:true},86400000)
function fund(s,id,amount){s.garden(id);const state=JSON.parse(s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(id).state);state.coins=amount;s.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(state),id)}
test('shop debits the shared wallet once, preserves earned rankings, and persists ownership and frames',()=>{
 const s=createStore(':memory:')
 try{
  const user=sign(s,'buyer').user,other=sign(s,'other').user;fund(s,user.id,500)
  const earned=s.wealthLeaderboard(user.id).entries.find(e=>e.memberId===publicMemberId(user.id))?.points
  assert.throws(()=>s.shop.equip(user,{frame:'frame-leaf'}),/chưa sở hữu/)
  assert.throws(()=>s.shop.buy(user,{productId:'frame-leaf',expectedPrice:1}),/Giá sản phẩm/);assert.equal(s.shop.snapshot(user).coins,500)
  const bought=s.shop.buy(user,{expectedPrice:150,productId:'frame-leaf',price:0})
  assert.equal(bought.coins,350);assert.equal(bought.orders.length,1)
  assert.equal(s.garden(user.id).coins,350)
  assert.throws(()=>s.shop.buy(user,{expectedPrice:150,productId:'frame-leaf'}),/đã sở hữu/)
  assert.equal(s.shop.snapshot(user).coins,350)
  assert.equal(s.shop.snapshot(other).orders.length,0)
  assert.equal(s.wealthLeaderboard(user.id).entries.find(e=>e.memberId===publicMemberId(user.id))?.points,earned)
  assert.equal(s.shop.equip(user,{frame:'frame-leaf'}).frame,'frame-leaf')
  assert.equal(s.memberProfile(publicMemberId(user.id)).member.avatarFrame,'frame-leaf')
  assert.equal(s.shop.equip(user,{frame:null}).frame,null)
  s.shop.buy(user,{expectedPrice:250,productId:'frame-sky'})
  assert.throws(()=>s.shop.buy(user,{expectedPrice:250,productId:'frame-sun'}),/chưa đủ/)
  assert.equal(s.shop.snapshot(user).coins,100)
  assert.equal(s.db.prepare("SELECT SUM(amount) AS amount FROM garden_coin_events WHERE user_id=? AND event LIKE 'shop:%'").get(user.id).amount,-400)
 }finally{s.close()}
})
test('voucher opens only after admin configuration; codes are private, single-use, and cannot be redeemed by buyers',()=>{
 const s=createStore(':memory:')
 try{
  const user=sign(s,'buyer').user,admin=sign(s,'admin').user,other=sign(s,'other').user
  admin.role='admin';fund(s,user.id,1500)
  assert.throws(()=>s.shop.buy(user,{expectedPrice:1000,productId:'scholarship-10'}),/chưa mở bán/)
  assert.throws(()=>s.shop.configure(user,{id:'scholarship-10',price:1000,description:'10%',enabled:true}),/quản trị viên/)
  s.shop.configure(admin,{id:'scholarship-10',price:1000,description:'Học bổng 10% lớp Bình dân học Data. Liên hệ DUA Edu để áp dụng.',enabled:true})
  const result=s.shop.buy(user,{expectedPrice:1000,productId:'scholarship-10'}),code=result.orders[0].code
  assert.match(code,/^DUA10-[A-F0-9]{32}$/);assert.equal(result.coins,500)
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
 const body=JSON.stringify({expectedPrice:150,productId:'frame-leaf'}),cookie=`datalab_session=${login.sessionToken}`
 try{
  assert.equal((await fetch(base+'/api/shop')).status,200)
  assert.equal((await fetch(base+'/api/shop/buy',{method:'POST',body,headers:{origin:'http://localhost'}})).status,401)
  assert.equal((await fetch(base+'/api/shop/buy',{method:'POST',body,headers:{cookie,origin:'https://evil.test'}})).status,403)
  assert.equal((await fetch(base+'/api/shop/configure',{method:'POST',body,headers:{cookie,origin:'http://localhost'}})).status,403)
  assert.equal((await fetch(base+'/api/shop/vouchers',{headers:{cookie}})).status,403)
  fund(s,login.user.id,500)
  const [first,second]=await Promise.all([1,2].map(()=>fetch(base+'/api/shop/buy',{method:'POST',body,headers:{cookie,origin:'http://localhost'}})))
  assert.deepEqual([first.status,second.status].sort(),[200,409]);assert.equal(s.shop.snapshot(login.user).coins,350)
  assert.equal((await fetch(base+'/api/shop/equip',{method:'POST',body:JSON.stringify({frame:'frame-leaf'}),headers:{cookie,origin:'http://localhost'}})).status,200)
  assert.equal(s.session(login.sessionToken).avatarFrame,'frame-leaf')
 }finally{await new Promise(resolve=>server.close(resolve));s.close()}
})
