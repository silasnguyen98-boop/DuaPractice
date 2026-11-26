import {formatDua} from '../src/duaCurrency.mjs'
import {randomUUID} from 'node:crypto'
import {rankingPeriod} from './ranking-period.mjs'
import {experienceRules} from './experience.mjs'

export const rankingRewardProducts=[
 {id:'frame-champion-level',kind:'frame',name:'Quán quân học tập',description:'Khung vinh danh Top 1 Top chăm học tuần. Có hiệu lực 30 ngày kể từ khi nhận quà.',price:null,enabled:false,rewardOnly:true},
 {id:'frame-champion-wealth',kind:'frame',name:'Quán quân Tài Phiệt',description:'Khung vinh danh Top 1 Top Tài Phiệt tuần. Có hiệu lực 30 ngày kể từ khi nhận quà.',price:null,enabled:false,rewardOnly:true},
]
const weekMs=7*86400000
const fail=(status,message)=>{throw Object.assign(new Error(message),{status})}
export function createRankingRewards(db,rankingLessons,now=Date.now()){
 db.exec(`CREATE TABLE IF NOT EXISTS ranking_reward_clock(id INTEGER PRIMARY KEY CHECK(id=1),next_start INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS ranking_reward_weeks(start INTEGER PRIMARY KEY,end INTEGER NOT NULL,settled_at INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS ranking_rewards(
  id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  board TEXT NOT NULL CHECK(board IN ('level','wealth')),period_start INTEGER NOT NULL,period_end INTEGER NOT NULL,
  points INTEGER NOT NULL,product_id TEXT NOT NULL,notification_id TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL,claimed_at INTEGER,expires_at INTEGER,
  UNIQUE(board,period_start));
 CREATE INDEX IF NOT EXISTS ranking_rewards_owner ON ranking_rewards(user_id,product_id,expires_at);`)
 // Launch with the most recently completed week; later restarts catch up every missed week.
 db.prepare('INSERT OR IGNORE INTO ranking_reward_clock(id,next_start) VALUES(1,?)').run(rankingPeriod('previous-week',now).start)
 const levelWinner=db.prepare(`SELECT u.id,u.name,SUM(CASE WHEN p.course LIKE 'practice/%' THEN ? ELSE ? END) AS points
  FROM users u JOIN learning_progress p ON p.user_id=u.id
  WHERE u.disabled=0 AND u.role<>'admin' AND p.completed=1 AND p.completed_at>=? AND p.completed_at<?
  AND p.course||':'||p.lesson IN (SELECT value FROM json_each(?)) GROUP BY u.id
  HAVING points>0 ORDER BY learning_level(points) DESC,points DESC,u.name,u.id LIMIT 1`)
 const wealthWinner=db.prepare(`SELECT u.id,u.name,SUM(e.amount) AS points FROM users u JOIN garden_coin_events e ON e.user_id=u.id
  WHERE u.disabled=0 AND u.role<>'admin' AND e.amount>0 AND e.event NOT LIKE 'pet-bank:return:%' AND e.created_at>=? AND e.created_at<? GROUP BY u.id
  HAVING points>0 ORDER BY points DESC,u.name,u.id LIMIT 1`)
 const present=row=>row?{id:row.id,board:row.board,productId:row.product_id,claimedAt:row.claimed_at,expiresAt:row.expires_at,periodStart:row.period_start,periodEnd:row.period_end,points:row.points}:null
 return {
  products:rankingRewardProducts,
  settle(now=Date.now()){
   const currentStart=rankingPeriod('week',now).start
   if(db.prepare('SELECT next_start FROM ranking_reward_clock WHERE id=1').get().next_start>=currentStart)return
   db.exec('BEGIN IMMEDIATE')
   try{
    let start=db.prepare('SELECT next_start FROM ranking_reward_clock WHERE id=1').get().next_start
    for(;start<currentStart;start+=weekMs){
     const end=start+weekMs
     if(!db.prepare('INSERT OR IGNORE INTO ranking_reward_weeks(start,end,settled_at) VALUES(?,?,?)').run(start,end,now).changes)continue
     const winners={level:levelWinner.get(experienceRules.practice,experienceRules.knowledge,start,end,JSON.stringify(rankingLessons)),wealth:wealthWinner.get(start,end)}
     for(const [board,winner] of Object.entries(winners)){
      if(!winner)continue
      const product=rankingRewardProducts[board==='level'?0:1],id=randomUUID(),notificationId=randomUUID()
      db.prepare('INSERT INTO ranking_rewards(id,user_id,board,period_start,period_end,points,product_id,notification_id,created_at) VALUES(?,?,?,?,?,?,?,?,?)').run(id,winner.id,board,start,end,winner.points,product.id,notificationId,now)
      const publishedAt=db.prepare('UPDATE notification_clock SET value=MAX(value+1,?) WHERE id=1 RETURNING value').get(now).value
      const format=value=>new Date(value).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})
      db.prepare(`INSERT INTO notifications(id,title,body,link,cta_label,audience,recipient_user_id,published_at,created_at,updated_at)
       VALUES(?,?,?,?,?,'all',?,?,?,?)`).run(notificationId,`Quà Top 1 ${board==='level'?'Top chăm học':'Top Tài Phiệt'}`,`Chúc mừng bạn dẫn đầu tuần ${format(start)} – ${format(end-1)} với ${board==='wealth'?formatDua(winner.points):winner.points.toLocaleString('vi-VN')} ${board==='level'?'XP':'DUA'}! Nhấn Nhận quà để mở khung “${product.name}”. Khung dùng được 30 ngày từ khi nhận và sẽ nằm trong Đồ của tôi.`,'/shop','Nhận quà',winner.id,publishedAt,now,now)
     }
    }
    db.prepare('UPDATE ranking_reward_clock SET next_start=? WHERE id=1').run(start)
    db.exec('COMMIT')
   }catch(error){db.exec('ROLLBACK');throw error}
  },
  forNotification(id,userId){return present(db.prepare('SELECT * FROM ranking_rewards WHERE notification_id=? AND user_id=?').get(id,userId))},
  claim(user,id,now=Date.now()){
   if(typeof id!=='string')fail(400,'Quà không hợp lệ.')
   db.exec('BEGIN IMMEDIATE')
   try{
    const reward=db.prepare('SELECT * FROM ranking_rewards WHERE id=? AND user_id=?').get(id,user.id)
    if(!reward)fail(404,'Không tìm thấy phần thưởng của bạn.')
    if(!db.prepare('SELECT id FROM users WHERE id=? AND disabled=0').get(user.id))fail(403,'Tài khoản không khả dụng.')
    if(reward.claimed_at===null){
     // A repeat win extends the same frame; retries never grant extra days.
     const until=db.prepare('SELECT MAX(expires_at) AS n FROM ranking_rewards WHERE user_id=? AND product_id=? AND claimed_at IS NOT NULL').get(user.id,reward.product_id).n??0
     db.prepare('UPDATE ranking_rewards SET claimed_at=?,expires_at=? WHERE id=? AND claimed_at IS NULL').run(now,Math.max(now,until)+30*86400000,id)
     db.prepare('INSERT OR IGNORE INTO notification_views(notification_id,user_id,viewed_at) SELECT id,?,? FROM notifications WHERE id=?').run(user.id,now,reward.notification_id)
    }
    const result=present(db.prepare('SELECT * FROM ranking_rewards WHERE id=?').get(id))
    db.exec('COMMIT');return result
   }catch(error){db.exec('ROLLBACK');throw error}
  },
  expiry(userId,productId){return db.prepare('SELECT MAX(expires_at) AS n FROM ranking_rewards WHERE user_id=? AND product_id=? AND claimed_at IS NOT NULL').get(userId,productId).n??0},
  orders(userId){return db.prepare(`SELECT id,product_id AS productId,0 AS price,NULL AS code,claimed_at AS createdAt,claimed_at AS redeemedAt,expires_at AS expiresAt FROM ranking_rewards WHERE user_id=? AND claimed_at IS NOT NULL ORDER BY expires_at DESC,claimed_at DESC,id DESC`).all(userId)},
 }
}
