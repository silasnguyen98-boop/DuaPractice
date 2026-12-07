import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore} from './store.mjs'
import {rankingPeriod} from './ranking-period.mjs'
import {createAuthServer} from './auth.mjs'
const day=86400000,week=7*day
const signIn=(s,name)=>s.signIn({sub:name,name,email:`${name}@reward.test`,email_verified:true},365*day)
function period(s,now=Date.now()){
 const p=rankingPeriod('previous-week',now)
 s.db.prepare("UPDATE app_clocks SET value=? WHERE name='ranking-reward'").run(p.start)
 return {...p,now}
}
function xp(s,u,time,lesson='sql-basic-select-01'){
 s.saveProgress(u.id,{course:'practice/sql',lesson,completed:true})
 s.db.prepare('UPDATE learning_progress SET completed_at=? WHERE user_id=? AND lesson=?').run(time,u.id,lesson)
}
const coin=(s,u,time,amount,event='earned')=>s.db.prepare('INSERT INTO garden_coin_events VALUES(?,?,?,?)').run(u.id,event,amount,time)
const rewards=s=>s.db.prepare('SELECT * FROM ranking_rewards ORDER BY board').all()

test('weekly settlement freezes two champions, private claimable notices and retries do not duplicate',()=>{
 const s=createStore(':memory:')
 try{
  const learner=signIn(s,'Learner').user,rich=signIn(s,'Rich').user,other=signIn(s,'Other').user,p=period(s)
  xp(s,learner,p.start);coin(s,rich,p.end-1,500);coin(s,rich,p.start+1,-499,'spend')
  coin(s,other,p.end,9999);xp(s,other,p.end)
  s.rankingRewards.settle(p.end-1);assert.equal(rewards(s).length,0)
  s.rankingRewards.settle(p.end);assert.equal(rewards(s).length,2)
  assert.deepEqual(rewards(s).map(r=>r.user_id),[learner.id,rich.id])
  assert.equal(rewards(s)[1].points,500)
  for(const u of [learner,rich]){
   const notes=s.listNotifications({userId:u.id}).items.filter(n=>n.reward)
   assert.equal(notes.length,1);assert.equal(notes[0].reward.claimedAt,null)
   assert.equal(s.shop.snapshot(u).orders.filter(o=>o.productId.startsWith('frame-champion')).length,0)
  }
  assert.equal(s.listNotifications({userId:other.id}).items.filter(n=>n.reward).length,0)
  assert.equal(s.listNotifications().items.filter(n=>n.reward).length,0)
  coin(s,other,p.start+1,50000,'late')
  s.rankingRewards.settle(p.end+1);assert.equal(rewards(s).length,2)
  assert.equal(rewards(s)[1].user_id,rich.id)
 }finally{s.close()}
})

test('claim starts thirty days, replay cannot extend, ownership is enforced and expired frames disappear from session',()=>{
 const s=createStore(':memory:')
 try{
  const account=signIn(s,'Winner'),u=account.user,other=signIn(s,'Intruder').user,p=period(s)
  xp(s,u,p.start);coin(s,u,p.start,500);s.rankingRewards.settle(p.end)
  const [level,wealth]=rewards(s),now=p.now+day
  assert.throws(()=>s.shop.equip(u,{frame:level.product_id}),/chưa sở hữu/)
  assert.throws(()=>s.shop.claimRankingReward(other,{rewardId:level.id}),e=>e.status===404)
  assert.throws(()=>s.shop.buy(u,{productId:level.product_id,expectedPrice:0}),e=>e.status===400)
  const first=s.shop.claimRankingReward(u,{rewardId:level.id},now)
  assert.equal(first.reward.expiresAt,now+30*day)
  assert.equal(s.shop.claimRankingReward(u,{rewardId:level.id},now+day).reward.expiresAt,first.reward.expiresAt)
  assert.equal(s.shop.snapshot(u).orders.filter(o=>o.productId===level.product_id).length,1)
  s.shop.equip(u,{frame:level.product_id},now)
  assert.equal(s.shop.frame(u.id,now+30*day-1),level.product_id)
  assert.equal(s.shop.frame(u.id,now+30*day),null)
  s.streakGoals.start(u.id,{target:7},now)
  s.attendance(u.id,now)
  assert.equal(s.streakGoals.leaderboard(u.id,now).entries[0].avatarFrame,level.product_id)
  s.attendance(u.id,now+30*day)
  assert.equal(s.streakGoals.leaderboard(u.id,now+30*day).entries[0].avatarFrame,null)
  assert.equal(s.session(account.sessionToken,now+30*day).avatarFrame,null)
  assert.throws(()=>s.shop.equip(u,{frame:level.product_id},now+30*day),/hết hạn/)
  const second=s.shop.claimRankingReward(u,{rewardId:wealth.id},now+day)
  assert.equal(second.reward.expiresAt,now+31*day)
  assert.equal(s.shop.snapshot(u).orders.filter(o=>o.productId.startsWith('frame-champion')).length,2)
 }finally{s.close()}
})

test('repeat wins extend same frame and catch-up skips empty weeks with deterministic tied winners',()=>{
 const s=createStore(':memory:')
 try{
  const a=signIn(s,'An').user,b=signIn(s,'Binh').user,p=period(s)
  coin(s,a,p.start,50);coin(s,b,p.start,50)
  s.rankingRewards.settle(p.end)
  assert.equal(rewards(s).length,1);assert.equal(rewards(s)[0].user_id,a.id)
  const first=s.shop.claimRankingReward(a,{rewardId:rewards(s)[0].id},p.end).reward
  coin(s,a,p.end,70,'next')
  s.rankingRewards.settle(p.end+3*week)
  assert.equal(rewards(s).length,2)
  const next=rewards(s).find(r=>r.id!==first.id)
  const second=s.shop.claimRankingReward(a,{rewardId:next.id},p.end+3*week).reward
  assert.equal(second.expiresAt,first.expiresAt+30*day)
  assert.equal(s.shop.snapshot(a).orders.find(o=>o.productId===next.product_id).expiresAt,second.expiresAt)
  assert.equal(s.db.prepare('SELECT COUNT(*) AS n FROM ranking_reward_weeks').get().n,4)
  s.rankingRewards.settle(p.end+3*week);assert.equal(rewards(s).length,2)
 }finally{s.close()}
})

test('disabled, zero earning and invalid lessons do not win rewards',()=>{
 const s=createStore(':memory:')
 try{
  const bad=signIn(s,'Bad').user,zero=signIn(s,'Zero').user,p=period(s)
  xp(s,bad,p.start);coin(s,bad,p.start,100)
  s.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(bad.id)
  xp(s,zero,p.start,'invalid-lesson');coin(s,zero,p.start,-50)
  s.rankingRewards.settle(p.end);assert.equal(rewards(s).length,0)
  assert.equal(s.leaderboard(zero.id,'all','previous-week',p.end).entries.some(e=>e.name===bad.name),false)
 }finally{s.close()}
})

test('settlements and claimed inventory survive restart without duplicate rewards or notifications',()=>{
 const dir=mkdtempSync(join(tmpdir(),'ranking-reward-')),file=join(dir,'store.sqlite')
 let s=createStore(file)
 try{
  const u=signIn(s,'Persistent').user,p=period(s)
  coin(s,u,p.start,100);s.rankingRewards.settle(p.end)
  const reward=s.shop.claimRankingReward(u,{rewardId:rewards(s)[0].id}).reward
  s.shop.equip(u,{frame:reward.productId});s.close();s=createStore(file)
  s.rankingRewards.settle(p.end)
  assert.equal(rewards(s).length,1)
  assert.equal(s.shop.frame(u.id),reward.productId)
  assert.equal(s.shop.claimRankingReward(u,{rewardId:reward.id}).reward.expiresAt,reward.expiresAt)
  assert.equal(s.listNotifications({userId:u.id}).items.filter(n=>n.reward).length,1)
 }finally{s.close();rmSync(dir,{recursive:true,force:true})}
})

test('claim API requires owner session and same origin, and returns inventory plus a replay-safe reward',async()=>{
 const s=createStore(':memory:'),owner=signIn(s,'APIWinner'),other=signIn(s,'APIOther'),p=period(s)
 coin(s,owner.user,p.start,100);s.rankingRewards.settle(p.end)
 const id=rewards(s)[0].id,origin='http://localhost:5173',server=createAuthServer({store:s,origin,provider:{},advancedRunner:null})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}`
 const call=(account,requestOrigin=origin)=>fetch(base+'/api/shop/claim-ranking-reward',{method:'POST',headers:{Origin:requestOrigin,'Content-Type':'application/json',...(account?{Cookie:`datalab_session=${account.sessionToken}`}:{})},body:JSON.stringify({rewardId:id})})
 try{
  assert.equal((await call(null)).status,401)
  assert.equal((await call(other)).status,404)
  assert.equal((await call(owner,'https://elsewhere.test')).status,403)
  const response=await call(owner);assert.equal(response.status,200)
  const first=await response.json();assert.equal(first.orders.length,1)
  const again=await (await call(owner)).json();assert.equal(again.reward.expiresAt,first.reward.expiresAt)
  assert.equal(again.orders.length,1)
  const concurrent=await Promise.all(Array.from({length:5},()=>call(owner).then(r=>r.json())))
  assert.ok(concurrent.every(value=>value.reward.expiresAt===first.reward.expiresAt&&value.orders.length===1))
 }finally{await new Promise(resolve=>server.close(resolve));s.close()}
})
