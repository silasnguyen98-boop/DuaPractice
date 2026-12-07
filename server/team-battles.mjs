import {rankingSlot} from '../shared/ranking-schedule.mjs'
import {createDailySnapshots,dailyMovement,createRankingAudience} from './daily-rankings.mjs'
import {formatDua} from '../src/duaCurrency.mjs'
import {tieredPayouts,rewardTiers,compareContributors,tierAt} from './team-battle-payouts.mjs'
import {randomUUID,createHash} from 'node:crypto'
import {experienceRules} from './experience.mjs'
import {creditGardenCoins} from './garden.mjs'

export const defaultTeamPrizePool=10000000
export const maxTeamMemberDifference=20
const validatePrize=value=>{if(!Number.isSafeInteger(value)||value<10||value>10000000000||value%10!==0)fail(400,'Quỹ thưởng phải là số DUA nguyên từ 1 đến 1.000.000.000.');return value}
const validateCapacity=value=>{if(!Number.isSafeInteger(value)||value<0||value>1000)fail(400,'Chọn không giới hạn hoặc từ 1–1.000 người mỗi đội.');return value}
const fail=(status,message)=>{throw Object.assign(new Error(message),{status})}
export function compareTeamAverage(a,b){const left=BigInt(a.xp)*BigInt(b.activeMembers||1),right=BigInt(b.xp)*BigInt(a.activeMembers||1);return left===right?0:left>right?1:-1}
const teamDisplayName=name=>name==='Dưa'?'Dưa thiên thần':name==='Dừa'?'Dừa ác quỷ':name
function visibleTeamScore(team,status,hasPrivateAccess){
 const finished=status==='finished'
 return {
  averageXp:finished?team.averageXp:Math.round(team.averageXp),
  ...(finished||hasPrivateAccess?{xp:team.xp}:{})
 }
}
export function createTeamBattles(db,catalog){
 const lessons=JSON.stringify(Object.entries(catalog).flatMap(([course,ids])=>ids.map(id=>`${course}:${id}`)))
 db.exec(`CREATE TABLE IF NOT EXISTS team_battles(
  id TEXT PRIMARY KEY,title TEXT NOT NULL,team_a TEXT NOT NULL,team_b TEXT NOT NULL,
  starts_at INTEGER NOT NULL,ends_at INTEGER NOT NULL,capacity INTEGER NOT NULL,min_xp INTEGER NOT NULL,
  created_by TEXT NOT NULL REFERENCES users(id),created_at INTEGER NOT NULL,settled_at INTEGER,
  winner TEXT CHECK(winner IN ('a','b','tie')),score_a INTEGER,score_b INTEGER);
 CREATE TABLE IF NOT EXISTS team_battle_members(
  battle_id TEXT NOT NULL REFERENCES team_battles(id),user_id TEXT NOT NULL REFERENCES users(id),
  team TEXT NOT NULL CHECK(team IN ('a','b')),joined_at INTEGER NOT NULL,result_xp INTEGER,reward INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(battle_id,user_id));
 CREATE TABLE IF NOT EXISTS team_battle_notices(
  battle_id TEXT NOT NULL REFERENCES team_battles(id),user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK(kind IN ('selection','result')),seen_at INTEGER NOT NULL,PRIMARY KEY(battle_id,user_id,kind));
 CREATE INDEX IF NOT EXISTS team_battles_end ON team_battles(settled_at,ends_at);`)
 for(const name of ['active_a','active_b'])if(!db.prepare('PRAGMA table_info(team_battles)').all().some(c=>c.name===name))db.exec(`ALTER TABLE team_battles ADD COLUMN ${name} INTEGER`)
 for(const [name,type] of [['result_rank','INTEGER'],['reward_tier','TEXT']])if(!db.prepare('PRAGMA table_info(team_battle_members)').all().some(c=>c.name===name))db.exec(`ALTER TABLE team_battle_members ADD COLUMN ${name} ${type}`)
 if(!db.prepare('PRAGMA table_info(team_battles)').all().some(c=>c.name==='prize_pool')){
  db.exec('BEGIN IMMEDIATE')
  try{
   db.exec('ALTER TABLE team_battles ADD COLUMN prize_pool INTEGER NOT NULL DEFAULT 1000000')
   db.prepare('UPDATE team_battles SET prize_pool=? WHERE settled_at IS NULL').run(defaultTeamPrizePool)
   db.exec('COMMIT')
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 const account=id=>db.prepare('SELECT id,role,disabled FROM users WHERE id=?').get(id)
 const admin=id=>{const u=account(id);if(!u||u.disabled||u.role!=='admin')fail(403,'Chỉ quản trị viên được quản lý trận đấu.')}
 const get=id=>{const b=db.prepare('SELECT * FROM team_battles WHERE id=?').get(id);if(!b)fail(404,'Không tìm thấy trận đấu.');return b}
 const members=b=>db.prepare(`SELECT m.user_id AS userId,m.team,m.joined_at AS joinedAt,m.result_xp AS resultXp,m.result_rank AS resultRank,m.reward_tier AS rewardTier,m.reward,
  COALESCE(u.display_name,u.name) AS name,u.disabled,u.role,
  CASE WHEN u.disabled=1 OR u.role='admin' THEN 0 ELSE COALESCE((SELECT SUM(CASE WHEN p.course LIKE 'practice/%' THEN ? ELSE ? END)
   FROM learning_progress p WHERE p.user_id=m.user_id AND p.completed=1
   AND p.completed_at>=MAX(?,m.joined_at) AND p.completed_at<?
   AND p.course||':'||p.lesson IN (SELECT value FROM json_each(?))),0) END AS xp
  FROM team_battle_members m JOIN users u ON u.id=m.user_id WHERE m.battle_id=? ORDER BY m.joined_at,m.user_id`).all(experienceRules.practice,experienceRules.knowledge,b.starts_at,b.ends_at,lessons,b.id)
 const eligible=(m,b)=>!m.disabled&&m.role!=='admin'&&m.xp>=b.min_xp
 const summary=b=>({id:b.id,title:b.title,teamA:teamDisplayName(b.team_a),teamB:teamDisplayName(b.team_b),startsAt:b.starts_at,endsAt:b.ends_at,capacity:b.capacity,minXp:b.min_xp,prizePool:b.prize_pool,settledAt:b.settled_at,winner:b.winner})
 const dailySnapshots=createDailySnapshots(db),memberKey=id=>createHash('sha256').update(`team-member:${id}`).digest('hex'),rankingAudience=createRankingAudience(db,memberKey)
 let rankingRounds=null
 const rankingRoundList=now=>{
  const slot=rankingSlot(now)
  if(!rankingRounds||rankingRounds.slot!==slot)rankingRounds={slot,rows:db.prepare('SELECT * FROM team_battles ORDER BY starts_at DESC LIMIT 50').all()}
  return rankingRounds.rows
 }
 const service={
  create(actorId,body,now=Date.now()){
   admin(actorId)
   const text=key=>typeof body?.[key]==='string'?body[key].trim():''
   const title=text('title'),a=text('teamA'),b=text('teamB')
   if(!title||title.length>80||!a||a.length>30||!b||b.length>30||a.toLowerCase()===b.toLowerCase())fail(400,'Nhập tên trận và hai tên đội khác nhau (tối đa 30 ký tự mỗi đội).')
   const {startsAt,endsAt,capacity,minXp}=body
   const prizePool=validatePrize(body.prizePool??defaultTeamPrizePool)
   if(!Number.isSafeInteger(startsAt)||startsAt<now+60000||!Number.isSafeInteger(endsAt)||endsAt<=startsAt||endsAt-startsAt>31*86400000)fail(400,'Mở đăng ký ít nhất 1 phút trước giờ đấu. Trận kéo dài tối đa 31 ngày.')
   validateCapacity(capacity)
   if(!Number.isSafeInteger(minXp)||minXp<10||minXp>100000)fail(400,'Mức tham gia từ 10–100.000 XP.')
   const id=randomUUID()
   db.exec('BEGIN IMMEDIATE')
   try{
    if(db.prepare('SELECT id FROM team_battles WHERE ends_at>? AND starts_at<?').get(startsAt,endsAt))fail(409,'Lịch đấu trùng với một trận khác. Vui lòng chọn khung giờ khác.')
    db.prepare('INSERT INTO team_battles(id,title,team_a,team_b,starts_at,ends_at,capacity,min_xp,created_by,created_at,prize_pool) VALUES(?,?,?,?,?,?,?,?,?,?,?)').run(id,title,a,b,startsAt,endsAt,capacity,minXp,actorId,now,prizePool)
    db.prepare('INSERT INTO admin_events(actor_id,action,target,detail,created_at) VALUES(?,?,?,?,?)').run(actorId,'team-battle.create',id,JSON.stringify({title,startsAt,endsAt,capacity,minXp,prizePool}),now)
    db.exec('COMMIT')
   }catch(e){db.exec('ROLLBACK');throw e}
   rankingRounds=null;return summary(get(id))
  },
  updateCapacity(actorId,id,value,expected,now=Date.now()){
   admin(actorId);const capacity=validateCapacity(value)
   db.exec('BEGIN IMMEDIATE')
   try{
    const b=get(id)
    if(b.settled_at!=null||now>=b.ends_at)fail(409,'Trận đã kết thúc, không thể sửa giới hạn thành viên.')
    if(expected!==b.capacity)fail(409,'Giới hạn vừa thay đổi. Hãy tải lại rồi thử lại.')
    const largest=db.prepare('SELECT MAX(n) n FROM (SELECT COUNT(*) n FROM team_battle_members WHERE battle_id=? GROUP BY team)').get(id).n??0
    if(capacity>0&&capacity<largest)fail(409,'Giới hạn mới không được nhỏ hơn số thành viên đang có.')
    db.prepare('UPDATE team_battles SET capacity=? WHERE id=?').run(capacity,id)
    db.prepare('INSERT INTO admin_events(actor_id,action,target,detail,created_at) VALUES(?,?,?,?,?)').run(actorId,'team-battle.capacity',id,JSON.stringify({before:b.capacity,after:capacity}),now)
    db.exec('COMMIT');rankingRounds=null;return summary(get(id))
   }catch(error){db.exec('ROLLBACK');throw error}
  },
  updatePrizePool(actorId,id,value,expected,now=Date.now()){
   admin(actorId);const prizePool=validatePrize(value)
   db.exec('BEGIN IMMEDIATE')
   try{
    const b=get(id)
    if(b.settled_at!=null||now>=b.ends_at)fail(409,'Trận đã kết thúc, không thể sửa quỹ thưởng.')
    if(expected!==b.prize_pool)fail(409,'Quỹ thưởng vừa thay đổi. Hãy tải lại rồi thử lại.')
    db.prepare('UPDATE team_battles SET prize_pool=? WHERE id=?').run(prizePool,id)
    db.prepare('INSERT INTO admin_events(actor_id,action,target,detail,created_at) VALUES(?,?,?,?,?)').run(actorId,'team-battle.prize-pool',id,JSON.stringify({before:b.prize_pool,after:prizePool}),now)
    db.exec('COMMIT');rankingRounds=null;return summary(get(id))
   }catch(e){db.exec('ROLLBACK');throw e}
  },
  join(userId,id,team,now=Date.now()){
   if(!['a','b'].includes(team))fail(400,'Chọn một trong hai đội.')
   db.exec('BEGIN IMMEDIATE')
   try{
    const user=account(userId)
    if(!user||user.disabled)fail(403,'Tài khoản không khả dụng.')
    if(user.role==='admin')fail(403,'Quản trị viên theo dõi trận đấu, không tham gia nhận thưởng.')
    const b=get(id),old=db.prepare('SELECT team FROM team_battle_members WHERE battle_id=? AND user_id=?').get(id,userId)
    if(old){if(old.team!==team)fail(409,'Bạn đã chọn đội và không thể đổi đội trong trận này.');db.exec('COMMIT');return {team,alreadyJoined:true}}
    if(now>=b.ends_at||b.settled_at!=null)fail(409,'Đã khóa chọn đội. Hẹn bạn ở trận tiếp theo!')
    const counts=Object.fromEntries(db.prepare('SELECT team,COUNT(*) AS n FROM team_battle_members WHERE battle_id=? GROUP BY team').all(id).map(r=>[r.team,r.n]))
    if(b.capacity>0&&(counts[team]??0)>=b.capacity)fail(409,'Đội đã đủ thành viên.')
    if((counts[team]??0)-(counts[team==='a'?'b':'a']??0)>=maxTeamMemberDifference)fail(409,'Đội này đã đông hơn đội còn lại 20 người. Hãy chọn đội còn lại để cân bằng quân số.')
    db.prepare('INSERT INTO team_battle_members(battle_id,user_id,team,joined_at) VALUES(?,?,?,?)').run(id,userId,team,now)
    db.exec('COMMIT');return {team,alreadyJoined:false}
   }catch(e){db.exec('ROLLBACK');throw e}
  },
  settle(now=Date.now()){
   const due=db.prepare('SELECT id FROM team_battles WHERE settled_at IS NULL AND ends_at<=? ORDER BY ends_at').all(now)
   for(const {id} of due){
    db.exec('BEGIN IMMEDIATE')
    try{
     const b=get(id)
     if(b.settled_at!=null){db.exec('COMMIT');continue}
     const rows=members(b),scores={a:0,b:0}
     for(const m of rows)scores[m.team]+=m.xp
     const activeCounts={a:rows.filter(m=>m.team==='a'&&m.xp>0).length,b:rows.filter(m=>m.team==='b'&&m.xp>0).length}
     const comparison=compareTeamAverage({xp:scores.a,activeMembers:activeCounts.a},{xp:scores.b,activeMembers:activeCounts.b}),winner=comparison===0?'tie':comparison>0?'a':'b'
     const payouts={a:new Map(),b:new Map()},ranks=new Map()
     for(const team of ['a','b']){
      rows.filter(m=>m.team===team&&m.xp>0).sort(compareContributors).forEach((m,i)=>ranks.set(m.userId,i+1))
      if(winner==='tie'||winner===team)payouts[team]=tieredPayouts(rows.filter(m=>m.team===team&&eligible(m,b)),winner==='tie'?b.prize_pool/2:b.prize_pool)
     }
     for(const m of rows){
      const reward=payouts[m.team].get(m.userId)??0,rank=ranks.get(m.userId)??null
      db.prepare('UPDATE team_battle_members SET result_xp=?,result_rank=?,reward_tier=?,reward=? WHERE battle_id=? AND user_id=?').run(m.xp,rank,rank&&eligible(m,b)?tierAt(rank):null,reward,id,m.userId)
      if(reward)creditGardenCoins(db,m.userId,{event:`arena:team-battle:${id}`,amount:reward,label:`Thưởng ${b.title} · +${formatDua(reward)} DUA`},now)
      if(!m.disabled){
       const published=db.prepare("UPDATE app_clocks SET value=MAX(value+1,?) WHERE name='notification' RETURNING value").get(now).value
       const body=reward?`Đội ${teamDisplayName(m.team==='a'?b.team_a:b.team_b)} ${winner==='tie'?'hòa điểm':'chiến thắng'}! Bạn đóng góp ${m.xp.toLocaleString('vi-VN')} XP và nhận ${formatDua(reward)} DUA. Thưởng đã được cộng vào ví.`:`Trận ${b.title} đã kết thúc. Bạn đóng góp ${m.xp.toLocaleString('vi-VN')} XP.${m.xp<b.min_xp?` Cần ít nhất ${b.min_xp} XP để được chia thưởng.`:' Cảm ơn bạn đã cùng đồng đội thi đấu!'}`
       db.prepare(`INSERT INTO notifications(id,title,body,link,cta_label,audience,recipient_user_id,published_at,created_at,updated_at) VALUES(?,?,?,?,?,'all',?,?,?,?)`).run(randomUUID(),reward?'Đã nhận thưởng đấu đội':'Kết quả đấu đội',body,`/leaderboard?board=teams&round=${encodeURIComponent(id)}`,'Xem kết quả',m.userId,published,now,now)
      }
     }
     db.prepare('UPDATE team_battles SET settled_at=?,winner=?,score_a=?,score_b=?,active_a=?,active_b=? WHERE id=?').run(now,winner,scores.a,scores.b,activeCounts.a,activeCounts.b,id)
     db.exec('COMMIT')
     rankingRounds=null
    }catch(e){db.exec('ROLLBACK');throw e}
   }
  },
  standings(userId,id,now=Date.now()){
   const result=service.view(userId,id,now)
   if(!result.battle)return result
   const viewer=userId?account(userId):null,isAdmin=viewer?.role==='admin'&&!viewer.disabled
   const b=result.battle,sorted=[...b.teams].sort((a,b)=>compareTeamAverage(b,a))
   return {...result,battle:{...b,teams:sorted.map(t=>({key:t.key,name:teamDisplayName(t.name),...visibleTeamScore(t,b.status,isAdmin||b.me?.team===t.key),distributed:t.distributed,canJoin:t.canJoin,rank:b.status==='registration'?null:1+sorted.filter(other=>compareTeamAverage(other,t)>0).length,...(isAdmin||b.me?.team===t.key?{...(isAdmin?{roster:t.roster}:{}),activeMembers:t.activeMembers,members:t.members,eligible:t.eligible,contributors:t.contributors,leaders:t.leaders.filter(m=>m.xp>0).slice(0,5)}:{})}))}}
  },
  refreshDailyRankings(now=Date.now()){
   for(const {id} of rankingRoundList(now))service.dailyStandings(null,id,now)
  },
  dailyStandings(userId,id,now=Date.now()){
   const rounds=rankingRoundList(now)
   const selected=id?(rounds.find(r=>r.id===id)??get(id)):rounds.find(b=>b.starts_at<=now&&b.ends_at>now)||rounds.filter(b=>b.starts_at>now).at(-1)||rounds[0]
   if(!selected)return {rounds:[],battle:null,serverTime:now}
   const {value,previous,...timing}=dailySnapshots.capture(`teams:${selected.id}`,()=>service.view(null,selected.id,now),now)
   const viewer=userId?account(userId):null,isAdmin=viewer?.role==='admin'&&!viewer.disabled
   const membership=userId?db.prepare('SELECT team FROM team_battle_members WHERE battle_id=? AND user_id=?').get(selected.id,userId):null
   const b=selected.settled_at!=null&&value.battle.status!=='finished'?service.view(null,selected.id,now).battle:value.battle
   const sorted=[...b.teams].sort((a,b)=>compareTeamAverage(b,a))
   const ranks=teams=>[...teams].sort((a,b)=>compareTeamAverage(b,a)).map(t=>({...t,rank:b.status==='registration'?null:1+teams.filter(o=>compareTeamAverage(o,t)>0).length}))
   const moved=dailyMovement(ranks(sorted),previous?ranks(previous.battle.teams):null,t=>t.key)
   const present=m=>({...m,isMe:!!userId&&m.memberId===memberKey(userId)})
   const own=b.teams.flatMap(t=>t.roster).find(m=>userId&&m.memberId===memberKey(userId))
   const active=rankingAudience()
   return {...value,...timing,rounds:rounds.map(summary),serverTime:now,battle:{...b,teamA:teamDisplayName(b.teamA),teamB:teamDisplayName(b.teamB),me:membership?{team:membership.team,xp:own?.xp??0,eligible:own?.eligible??false,reward:own?.reward??0}:null,teams:moved.map(t=>{
    const old=previous?.battle.teams.find(p=>p.key===t.key),contributors=dailyMovement(t.contributors,old?.contributors).filter(m=>active.has(m.memberId)).map(present)
    return {key:t.key,name:teamDisplayName(t.name),...visibleTeamScore(t,b.status,isAdmin||membership?.team===t.key),distributed:t.distributed,rank:t.rank,rankChange:t.rankChange,isNew:t.isNew,canJoin:false,...(isAdmin||membership?.team===t.key?{...(isAdmin?{roster:[...contributors,...t.roster.filter(m=>m.rank===null&&active.has(m.memberId)).map(present)]}:{}),activeMembers:t.activeMembers,members:t.members,eligible:t.eligible,contributors,leaders:contributors.slice(0,5)}:{})}
   })}}
  },

  engagement(userId,now=Date.now()){
   const user=account(userId)
   if(!user||user.disabled||user.role==='admin')return {battle:null,prompt:null,serverTime:now}
   service.settle(now)
   const unseen=(id,kind)=>!db.prepare('SELECT 1 FROM team_battle_notices WHERE battle_id=? AND user_id=? AND kind=?').get(id,userId,kind)
   const rows=db.prepare('SELECT * FROM team_battles ORDER BY starts_at DESC LIMIT 50').all()
   const registration=rows.find(b=>b.ends_at>now&&b.settled_at==null&&(b.capacity===0||db.prepare('SELECT COUNT(*) AS n FROM team_battle_members WHERE battle_id=?').get(b.id).n<b.capacity*2)&&!db.prepare('SELECT 1 FROM team_battle_members WHERE battle_id=? AND user_id=?').get(b.id,userId)&&unseen(b.id,'selection'))
   const result=rows.find(b=>b.settled_at!=null&&db.prepare('SELECT 1 FROM team_battle_members WHERE battle_id=? AND user_id=?').get(b.id,userId)&&unseen(b.id,'result'))
   const active=rows.find(b=>b.starts_at<=now&&b.ends_at>now)
   const selected=registration||result||active||rows.find(b=>b.starts_at>now)||rows[0]
   if(!selected)return {battle:null,prompt:null,serverTime:now}
   const view=service.view(userId,selected.id,now),b=view.battle
   return {serverTime:now,prompt:registration?'selection':result?'result':null,battle:{...b,teams:b.teams.map(t=>({key:t.key,name:t.name,canJoin:t.canJoin,...visibleTeamScore(t,b.status,b.me?.team===t.key),...(b.me?.team===t.key?{activeMembers:t.activeMembers,leaders:t.leaders.filter(m=>m.xp>0).slice(0,5)}:{})}))}}
  },
  acknowledge(userId,id,kind,now=Date.now()){
   const user=account(userId)
   if(!user||user.disabled||user.role==='admin')fail(403,'Tài khoản không khả dụng.')
   const b=get(id)
   if(!['selection','result'].includes(kind))fail(400,'Thông báo không hợp lệ.')
   if(kind==='result'&&(b.settled_at==null||!db.prepare('SELECT 1 FROM team_battle_members WHERE battle_id=? AND user_id=?').get(id,userId)))fail(403,'Bạn không có kết quả trong trận này.')
   if(kind==='selection'&&(now>=b.ends_at||b.settled_at!=null))fail(409,'Đã khóa chọn đội.')
   db.prepare('INSERT OR IGNORE INTO team_battle_notices(battle_id,user_id,kind,seen_at) VALUES(?,?,?,?)').run(id,userId,kind,now)
   return {ok:true}
  },
  view(userId,id,now=Date.now()){
   service.settle(now)
   const rounds=db.prepare('SELECT * FROM team_battles ORDER BY starts_at DESC LIMIT 50').all()
   const selected=id?get(id):rounds.find(b=>b.starts_at<=now&&b.ends_at>now)||rounds.filter(b=>b.starts_at>now).at(-1)||rounds[0]
   if(!selected)return {rounds:[],battle:null,serverTime:now}
   const b=selected,rows=members(b).map(m=>({...m,xp:b.settled_at!=null?m.resultXp:m.xp})),me=rows.find(m=>m.userId===userId)
   const status=b.settled_at!=null?'finished':now<b.starts_at?'registration':'live'
   const teams=['a','b'].map(key=>{
    const group=rows.filter(m=>m.team===key),active=group.filter(m=>eligible(m,b))
    const activeMembers=b.settled_at!=null?(key==='a'?b.active_a:b.active_b)??group.filter(m=>m.xp>0).length:group.filter(m=>m.xp>0).length
    const totalXp=b.settled_at!=null?(key==='a'?b.score_a:b.score_b):group.reduce((sum,m)=>sum+m.xp,0)
    const contributors=group.filter(m=>m.xp>0).sort((a,c)=>b.settled_at!=null&&a.resultRank!=null&&c.resultRank!=null?a.resultRank-c.resultRank:compareContributors(a,c)).map((m,i)=>({memberId:memberKey(m.userId),rank:b.settled_at!=null?m.resultRank??i+1:i+1,name:m.name,xp:m.xp,isMe:m.userId===userId,reward:m.reward,eligible:b.settled_at!=null?(m.resultRank==null?m.resultXp>=b.min_xp:Boolean(m.rewardTier)):eligible(m,b),tier:b.settled_at!=null?m.rewardTier:eligible(m,b)?tierAt(i+1):null}))
    const roster=[...contributors,...group.filter(m=>m.xp===0).sort(compareContributors).map(m=>({memberId:memberKey(m.userId),rank:null,name:m.name,xp:0,isMe:m.userId===userId,reward:m.reward,eligible:false,tier:null}))]
    return {key,roster,contributors,activeMembers,averageXp:activeMembers?totalXp/activeMembers:0,name:teamDisplayName(key==='a'?b.team_a:b.team_b),members:group.length,eligible:active.length,xp:b.settled_at!=null?(key==='a'?b.score_a:b.score_b):group.reduce((sum,m)=>sum+m.xp,0),distributed:group.reduce((sum,m)=>sum+m.reward,0),canJoin:now<b.ends_at&&status!=='finished'&&!me&&(b.capacity===0||group.length<b.capacity)&&group.length-rows.filter(m=>m.team!==key).length<maxTeamMemberDifference,
     leaders:contributors.slice(0,10)}
   })
   return {serverTime:now,rounds:rounds.map(summary),battle:{...summary(b),rewardTiers,status,teams,me:me?{team:me.team,xp:me.xp,eligible:b.settled_at!=null?me.resultXp>=b.min_xp&&!me.disabled&&me.role!=='admin':eligible(me,b),reward:me.reward}:null,distributed:rows.reduce((sum,m)=>sum+m.reward,0)}}
  },
 }
 return service
}

export async function handleTeamBattles({request,response,url,user,store,origin,json,readJson}){
 const engagement=url.pathname==='/api/team-battles/engagement',notice=url.pathname.match(/^\/api\/team-battles\/([a-zA-Z0-9-]+)\/seen$/)
 const edit=url.pathname.match(/^\/api\/admin\/team-battles\/([a-zA-Z0-9-]+)$/)
 const adminPath=url.pathname==='/api/admin/team-battles'||Boolean(edit),join=url.pathname.match(/^\/api\/team-battles\/([a-zA-Z0-9-]+)\/join$/)
 const reply=(code,body)=>json(response,code,body)
 const visible=result=>{
  if(!result.battle||adminPath)return result
  const b=result.battle
  return {...result,battle:{...b,teams:b.teams.map(team=>({key:team.key,name:team.name,canJoin:team.canJoin})),me:b.me?{team:b.me.team,eligible:b.me.eligible,reward:b.me.reward}:null}}
 }
 if(adminPath&&(!user||user.role!=='admin'))return reply(user?403:401,{error:'Vui lòng đăng nhập bằng tài khoản quản trị.'})
 if(url.pathname==='/api/team-battles/standings'&&request.method==='GET'){try{return reply(200,store.teamBattles.dailyStandings(user?.id,url.searchParams.get('round')))}catch(e){if(e.status)return reply(e.status,{error:e.message});throw e}}
 if(engagement&&request.method==='GET'){if(!user)return reply(401,{error:'Vui lòng đăng nhập.'});return reply(200,store.teamBattles.engagement(user.id))}
 if(request.method==='GET'&&!edit&&!join&&!notice){try{return reply(200,visible(store.teamBattles.view(user?.id,url.searchParams.get('round'))))}catch(e){if(e.status)return reply(e.status,{error:e.message});throw e}}
 if((edit?request.method!=='PATCH':request.method!=='POST')||(!adminPath&&!join&&!notice))return reply(405,{error:'Phương thức không hợp lệ.'})
 if(!user)return reply(401,{error:'Vui lòng đăng nhập để chọn đội.'})
 if(request.headers.origin!==origin||!['same-origin','none',undefined].includes(request.headers['sec-fetch-site']))return reply(403,{error:'Yêu cầu không hợp lệ.'})
 let body;try{body=await readJson(request,4000)}catch{return reply(400,{error:'Dữ liệu không hợp lệ.'})}
 try{
  if(edit){
   if(Object.hasOwn(body??{},'capacity')){
    if(Object.hasOwn(body??{},'prizePool'))fail(400,'Chỉ cập nhật một thiết lập mỗi lần.')
    return reply(200,{battle:store.teamBattles.updateCapacity(user.id,edit[1],body.capacity,body.expectedCapacity)})
   }
   return reply(200,{battle:store.teamBattles.updatePrizePool(user.id,edit[1],body?.prizePool,body?.expectedPrizePool)})
  }
  if(notice)return reply(200,store.teamBattles.acknowledge(user.id,notice[1],body?.kind))
  if(adminPath)return reply(201,{battle:store.teamBattles.create(user.id,body)})
  store.teamBattles.join(user.id,join[1],body?.team)
  return reply(200,visible(store.teamBattles.view(user.id,join[1])))
 }catch(e){if(e.status)return reply(e.status,{error:e.message});throw e}
}
