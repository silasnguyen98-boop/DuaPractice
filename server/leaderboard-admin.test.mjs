import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createStore,publicMemberId} from './store.mjs'
import {rankingPeriod} from './ranking-period.mjs'
const login=(s,name,role)=>{const {user}=s.signIn({sub:name,name,email:`${name}@rank-admin.test`,email_verified:true},60000);s.setRole(user.email,role);return user}
test('admins are excluded before ranking, totals and personal positions across every learning board and period',()=>{
 const s=createStore(':memory:')
 try{
  const admin=login(s,'Admin','admin'),learner=login(s,'Learner','student'),now=Date.parse('2026-10-26T12:00:00+07:00')
  for(const u of [admin,learner])s.saveProgress(u.id,{course:'practice/sql',lesson:'sql-basic-select-01',completed:true})
  s.saveProgress(admin.id,{course:'practice/sql',lesson:'sql-basic-order-02',completed:true})
  for(const period of ['all','week','previous-week']){
   const p=rankingPeriod(period,now),at=period==='all'?now:p.start+1000
   s.db.prepare('UPDATE learning_progress SET completed_at=?').run(at)
   s.db.prepare('DELETE FROM garden_coin_events').run()
   for(const [u,points] of [[admin,99999],[learner,50]])s.db.prepare('INSERT INTO garden_coin_events VALUES(?,?,?,?)').run(u.id,'test',points,at)
   for(const board of [s.leaderboard(admin.id,'all',period,now),s.wealthLeaderboard(admin.id,period,now),s.practiceLeaderboard(admin.id,'practice/sql')]){
    assert.equal(board.total,1);assert.equal(board.currentUser,null)
    assert.deepEqual(board.entries.map(e=>[e.memberId,e.rank]),[[publicMemberId(learner.id),1]])
   }
  }
  for(const [u,n] of [[admin,10],[learner,2]])for(let i=0;i<n;i++)s.db.prepare('INSERT INTO daily_attendance(user_id,day) VALUES(?,?)').run(u.id,new Date(now-i*86400000).toISOString().slice(0,10))
  const streak=s.streakGoals.leaderboard(admin.id,now)
  assert.equal(streak.total,1);assert.equal(streak.currentUser,null);assert.equal(streak.entries[0].rank,1);assert.equal(streak.entries[0].memberId,publicMemberId(learner.id))
  s.setRole(learner.email,'admin')
  assert.equal(s.leaderboard(learner.id).total,0);assert.equal(s.wealthLeaderboard(learner.id).total,0);assert.equal(s.practiceLeaderboard(learner.id,'practice/sql').total,0);assert.equal(s.streakGoals.leaderboard(learner.id,now).total,0)
  s.setRole(learner.email,'student')
  assert.equal(s.leaderboard(learner.id).currentUser.points,20)
 }finally{s.close()}
})
test('weekly champions and reward notices skip admins even when their scores are highest',()=>{
 const s=createStore(':memory:')
 try{
  const admin=login(s,'Admin','admin'),learner=login(s,'Learner','student'),now=Date.now(),p=rankingPeriod('previous-week',now)
  s.db.prepare("UPDATE app_clocks SET value=? WHERE name='ranking-reward'").run(p.start)
  for(const u of [admin,learner]){
   s.saveProgress(u.id,{course:'practice/sql',lesson:'sql-basic-select-01',completed:true})
   s.db.prepare('INSERT INTO garden_coin_events VALUES(?,?,?,?)').run(u.id,'test',u===admin?99999:20,p.start+1)
  }
  s.saveProgress(admin.id,{course:'practice/sql',lesson:'sql-basic-order-02',completed:true})
  s.db.prepare('UPDATE learning_progress SET completed_at=?').run(p.start+1)
  s.rankingRewards.settle(now)
  const winners=s.db.prepare('SELECT user_id,board FROM ranking_rewards WHERE period_start=? ORDER BY board').all(p.start)
  assert.deepEqual(winners.map(r=>[r.user_id,r.board]),[[learner.id,'level'],[learner.id,'wealth']])
  assert.equal(s.listNotifications({userId:admin.id}).items.filter(n=>n.reward).length,0)
 }finally{s.close()}
})
