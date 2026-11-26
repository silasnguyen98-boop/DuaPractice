import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createAuthServer} from './auth.mjs'
import {createStore} from './store.mjs'

const start=Date.parse('2026-11-19T00:00:00+07:00')
const end=Date.parse('2026-11-21T00:00:00+07:00')
const frame='frame-hoc-gioi'

test('Vietnamese Teachers’ Day gives one free permanent frame and one private notification',()=>{
 const store=createStore(':memory:')
 try{
  const sign=(sub,now)=>store.signIn({sub,email:`${sub}@school.example`,email_verified:true},86_400_000,undefined,now).user
  const returning=sign('returning',start-1),later=sign('later',end)
  const orders=user=>store.shop.snapshot(user).orders.filter(order=>order.productId===frame)
  assert.equal(orders(returning).length,0)
  assert.equal(orders(later).length,0)
  store.attendance(returning.id,start)
  store.attendance(returning.id,start+1)
  sign('returning',start+2)
  assert.equal(orders(returning).length,1)
  assert.equal(orders(returning)[0].price,0)
  assert.equal(orders(returning)[0].expiresAt,null)
  assert.equal(store.shop.equip(returning,{frame},end+86_400_000).frame,frame)
  assert.throws(()=>store.shop.equip(later,{frame},end),/chưa sở hữu/)
  const previousVisitor=sign('previous',start-1)
  store.db.prepare('INSERT INTO daily_attendance(user_id,day) VALUES(?,?)').run(previousVisitor.id,'2026-11-19')
  assert.equal(store.shop.backfillSchoolFrames(start+86_400_000),1)
  assert.equal(store.shop.backfillSchoolFrames(start+86_400_001),0)
  assert.equal(orders(previousVisitor).length,1)
  const newUser=sign('new',end-1)
  assert.equal(orders(newUser).length,1)
  const messages=store.db.prepare('SELECT recipient_user_id AS recipient,link FROM notifications WHERE id LIKE ?').all('teacher-day-2026:%')
  assert.deepEqual(messages.map(message=>message.recipient).sort(),[returning.id,newUser.id,previousVisitor.id].sort())
  assert.ok(messages.every(message=>message.link==='/shop?tab=owned#frame-hoc-gioi'))
  assert.throws(()=>store.shop.buy(later,{productId:frame,expectedPrice:0}),/chưa mở bán/)
 }finally{store.close()}
})

test('the recipient can mark the encoded school-frame notification as read',async()=>{
 const store=createStore(':memory:')
 const sign=sub=>store.signIn({sub,email:`${sub}@school.example`,email_verified:true},86_400_000)
 const owner=sign('notification-owner'),other=sign('notification-other')
 store.shop.grantSchoolFrame(owner.user.id,start)
 const origin='http://localhost'
 const server=createAuthServer({origin,store,provider:{},configured:false})
 try{
  await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',resolve).on('error',reject))
  const base=`http://127.0.0.1:${server.address().port}`
  const id=`teacher-day-2026:${owner.user.id}`
  const call=(identity,path,method='GET')=>fetch(base+path,{method,headers:{origin,cookie:`datalab_session=${identity.sessionToken}`}})
  const feed=async path=>(await call(owner,path)).json()
  const view=`/api/notifications/${encodeURIComponent(id)}/view`
  assert.ok((await feed('/api/notifications?filter=unread')).items.some(item=>item.id===id))
  assert.equal((await call(other,view,'POST')).status,404)
  assert.equal((await call(owner,view,'POST')).status,200)
  assert.equal((await call(owner,view,'POST')).status,200)
  assert.equal((await feed('/api/notifications')).items.find(item=>item.id===id).read,true)
  assert.ok(!(await feed('/api/notifications?filter=unread')).items.some(item=>item.id===id))
 }finally{
  if(server.listening){server.closeAllConnections();await new Promise(resolve=>server.close(resolve))}
  store.close()
 }
})
