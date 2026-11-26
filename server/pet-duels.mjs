import {creditGardenCoins,initialGardenState} from './garden.mjs'
import {randomInt,randomUUID,createHash} from 'node:crypto'
import {petDuelCatalog} from './pet-duel-catalog.mjs'
import {PET_DUEL_TOPICS,PET_DUEL_QUIZ_COUNT,PET_DUEL_QUESTION_MS,PET_DUEL_RPS_MS,PET_DUEL_INVITE_MS,PET_DUEL_COUNTDOWN_MS,PET_DUEL_REVEAL_MS,PET_DUEL_RPS_OPTIONS} from '../shared/pet-duels.mjs'
const fail=(status,message)=>{throw Object.assign(Error(message),{status})}
const memberId=id=>createHash('sha256').update(`member:${id}`).digest('hex').slice(0,32)
const shuffle=items=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
export function createPetDuels(db,{resolveContact,canPlay,notify=()=>{},now=()=>Date.now()}){
 db.exec(`CREATE TABLE IF NOT EXISTS pet_duels(id TEXT PRIMARY KEY,inviter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,target_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,request_id TEXT NOT NULL,kind TEXT NOT NULL CHECK(kind IN ('quiz','rps')),topic TEXT,status TEXT NOT NULL CHECK(status IN ('pending','active','finished','declined','cancelled','expired')),created_at INTEGER NOT NULL,expires_at INTEGER NOT NULL,accepted_at INTEGER,round_index INTEGER NOT NULL DEFAULT 0,round_started_at INTEGER,reveal_until INTEGER,winner_id TEXT,finished_at INTEGER,end_reason TEXT,UNIQUE(inviter_id,request_id),CHECK(inviter_id<>target_id));
 CREATE INDEX IF NOT EXISTS pet_duel_inviter ON pet_duels(inviter_id,status,created_at);
 CREATE INDEX IF NOT EXISTS pet_duel_target ON pet_duels(target_id,status,created_at);
 CREATE TABLE IF NOT EXISTS pet_duel_questions(duel_id TEXT NOT NULL REFERENCES pet_duels(id) ON DELETE CASCADE,round_index INTEGER NOT NULL,payload TEXT NOT NULL,PRIMARY KEY(duel_id,round_index));
 CREATE TABLE IF NOT EXISTS pet_duel_answers(duel_id TEXT NOT NULL REFERENCES pet_duels(id) ON DELETE CASCADE,round_index INTEGER NOT NULL,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,choice INTEGER NOT NULL,elapsed_ms INTEGER NOT NULL,answered_at INTEGER NOT NULL,PRIMARY KEY(duel_id,round_index,user_id));`)
 for(const [name,type] of [['stake','INTEGER NOT NULL DEFAULT 0'],['payout_at','INTEGER']])if(!db.prepare('PRAGMA table_info(pet_duels)').all().some(c=>c.name===name))db.exec(`ALTER TABLE pet_duels ADD COLUMN ${name} ${type}`)
 const changes=db.prepare('SELECT total_changes() AS n')
 const raw=id=>db.prepare('SELECT * FROM pet_duels WHERE id=?').get(id)
 const account=id=>db.prepare('SELECT id,COALESCE(display_name,name) AS name,image,disabled FROM users WHERE id=?').get(id)
 const blocked=m=>!!db.prepare('SELECT 1 FROM pet_social_blocks WHERE (blocker_id=? AND blocked_id=?) OR (blocker_id=? AND blocked_id=?)').get(m.inviter_id,m.target_id,m.target_id,m.inviter_id)
 const tx=fn=>{db.exec('BEGIN IMMEDIATE');try{const value=fn();db.exec('COMMIT');return value}catch(e){db.exec('ROLLBACK');throw e}}
 const ping=m=>{try{notify([m.inviter_id,m.target_id])}catch{}}
 const own=(user,id)=>{const m=raw(id);if(!m||![m.inviter_id,m.target_id].includes(user.id))fail(404,'Không tìm thấy ván đấu của bạn.');return m}
 const questions=m=>db.prepare('SELECT payload FROM pet_duel_questions WHERE duel_id=? ORDER BY round_index').all(m.id).map(r=>JSON.parse(r.payload))
 const answers=m=>db.prepare('SELECT * FROM pet_duel_answers WHERE duel_id=? ORDER BY round_index,user_id').all(m.id)
 const limit=m=>m.kind==='quiz'?PET_DUEL_QUESTION_MS:PET_DUEL_RPS_MS
 const count=m=>m.kind==='quiz'?PET_DUEL_QUIZ_COUNT:1
 function scores(m,through=count(m)-1){const qs=m.kind==='quiz'?questions(m):[];return [m.inviter_id,m.target_id].map(id=>{const correct=answers(m).filter(a=>a.user_id===id&&a.round_index<=through&&m.kind==='quiz'&&a.choice===qs[a.round_index].answer);return {id,correct:correct.length,timeMs:correct.reduce((n,a)=>n+a.elapsed_ms,0)}})}
 function fund(m,at){
  if(!m.stake)return
  for(const id of [m.inviter_id,m.target_id]){
   const row=db.prepare('SELECT state FROM gardens WHERE user_id=?').get(id),state=row?JSON.parse(row.state):initialGardenState()
   if(state.coins<m.stake)fail(409,id===m.inviter_id?'Người mời chưa đủ 5.000 DUA.':'Bạn cần đủ 5.000 DUA để chơi ván này.')
   db.prepare('INSERT OR IGNORE INTO garden_coin_events(user_id,event,amount,created_at) VALUES(?,?,?,0)').run(id,'opening',state.coins)
   db.prepare('INSERT INTO garden_coin_events(user_id,event,amount,created_at) VALUES(?,?,?,?)').run(id,`pet-duel:${m.id}:stake`,-m.stake,at)
   state.coins-=m.stake;state.version++;state.history.unshift({event:`pet-duel:${m.id}:stake`,label:'Góp 5.000 DUA · Oẳn tù tì',at});state.history=state.history.slice(0,20)
   db.prepare('INSERT INTO gardens(user_id,state) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET state=excluded.state').run(id,JSON.stringify(state))
  }
 }
 function pay(m,winner,at){
  if(!m.stake||m.accepted_at==null||m.payout_at!=null)return
  for(const id of winner?[winner]:[m.inviter_id,m.target_id])creditGardenCoins(db,id,{event:`arena:pet-duel:${m.id}:payout`,amount:winner?m.stake*2:m.stake,label:winner?'Thắng oẳn tù tì · +10.000 DUA':'Hoàn góp oẳn tù tì · +5.000 DUA'},at)
  db.prepare('UPDATE pet_duels SET payout_at=? WHERE id=?').run(at,m.id)
 }
 function finish(m,at){
  let winner=null
  if(m.kind==='quiz'){const [a,b]=scores(m),difference=a.correct-b.correct||b.timeMs-a.timeMs;winner=difference>0?a.id:difference<0?b.id:null}
  else{const rows=answers(m),a=rows.find(r=>r.user_id===m.inviter_id),b=rows.find(r=>r.user_id===m.target_id);if(a&&!b)winner=m.inviter_id;else if(b&&!a)winner=m.target_id;else if(a&&b&&a.choice!==b.choice)winner=(a.choice-b.choice+3)%3===1?m.inviter_id:m.target_id}
  pay(m,winner,at)
  db.prepare("UPDATE pet_duels SET status='finished',winner_id=?,finished_at=?,end_reason='completed' WHERE id=?").run(winner,at,m.id)
 }
 function advance(input,at){
  let m=raw(input.id)
  if(!['pending','active'].includes(m.status))return m
  if(account(m.inviter_id)?.disabled!==0||account(m.target_id)?.disabled!==0||blocked(m)){pay(m,null,at);db.prepare("UPDATE pet_duels SET status='cancelled',finished_at=?,end_reason='unavailable' WHERE id=?").run(at,m.id);return raw(m.id)}
  if(m.status==='pending'){if(at>=m.expires_at)db.prepare("UPDATE pet_duels SET status='expired',finished_at=? WHERE id=?").run(m.expires_at,m.id);return raw(m.id)}
  for(let n=0;n<=PET_DUEL_QUIZ_COUNT;n++){
   if(at<m.round_started_at)return m
   const deadline=m.round_started_at+limit(m),rows=answers(m).filter(a=>a.round_index===m.round_index)
   if(!m.reveal_until){if(rows.length<2&&at<deadline)return m;const revealedAt=rows.length===2?Math.max(...rows.map(a=>a.answered_at)):deadline;db.prepare('UPDATE pet_duels SET reveal_until=? WHERE id=?').run(revealedAt+PET_DUEL_REVEAL_MS,m.id);m=raw(m.id)}
   if(at<m.reveal_until)return m
   if(m.round_index===count(m)-1){finish(m,m.reveal_until);return raw(m.id)}
   db.prepare('UPDATE pet_duels SET round_index=round_index+1,round_started_at=reveal_until,reveal_until=NULL WHERE id=?').run(m.id);m=raw(m.id)
  }
  return m
 }
 function present(user,m,at){
  const a=account(m.inviter_id),b=account(m.target_id),rows=answers(m),qs=m.kind==='quiz'?questions(m):[],active=m.status==='active'
  const phase=!active?m.status:at<m.round_started_at?'countdown':m.reveal_until?'reveal':'question',revealed=phase==='reveal'||m.status==='finished',through=m.status==='finished'?count(m)-1:revealed?m.round_index:m.round_index-1
  const points=scores(m,through)
  const people=[a,b].map(p=>({id:memberId(p.id),name:p.name,image:p.image?.startsWith('https://')?p.image:null,isMe:p.id===user.id,answered:rows.some(r=>r.user_id===p.id&&r.round_index===m.round_index),correct:points.find(s=>s.id===p.id).correct,timeMs:points.find(s=>s.id===p.id).timeMs,...(revealed?{choice:rows.find(r=>r.user_id===p.id&&r.round_index===m.round_index)?.choice??null}:{})}))
  const current=qs[m.round_index],my=rows.find(r=>r.user_id===user.id&&r.round_index===m.round_index)
  return {id:m.id,stakeDua:m.stake/10,potDua:m.stake/5,kind:m.kind,topic:m.topic,topicName:PET_DUEL_TOPICS.find(t=>t.id===m.topic)?.name??null,status:m.status,phase,serverNow:at,createdAt:m.created_at,expiresAt:m.expires_at,isInviter:user.id===m.inviter_id,players:people,opponent:people.find(p=>!p.isMe),round:m.round_index,total:count(m),myChoice:my?.choice??null,nextChangeAt:phase==='pending'?m.expires_at:phase==='countdown'?m.round_started_at:phase==='question'?m.round_started_at+limit(m):phase==='reveal'?m.reveal_until:null,
   ...(['question','reveal','finished'].includes(phase)?{question:m.kind==='quiz'?{text:current.text,options:current.options,index:m.round_index}: {text:'Chọn kín một tay. Cả hai chốt xong mới mở!',options:PET_DUEL_RPS_OPTIONS,index:0}}:{}),
   ...(revealed&&m.kind==='quiz'?{correctAnswer:current.answer,explanation:current.explanation}:{}),
   outcome:m.status==='finished'?(m.winner_id===null?'draw':m.winner_id===user.id?'won':'lost'):null,endReason:m.end_reason,
   history:m.kind==='quiz'?qs.slice(0,Math.max(0,through+1)).map((q,index)=>({index,text:q.text,options:q.options,answer:q.answer,explanation:q.explanation,myChoice:rows.find(r=>r.user_id===user.id&&r.round_index===index)?.choice??null})):[]}
 }
 const api={
  create(user,peerId,body){
   const target=resolveContact(user,peerId),at=now(),kind=body?.kind,topic=kind==='quiz'?body?.topic:null,requestId=body?.requestId
   if(!['quiz','rps'].includes(kind)||kind==='quiz'&&!PET_DUEL_TOPICS.some(t=>t.id===topic))fail(400,'Chọn kiểu chơi và bộ câu hỏi hợp lệ.')
   if(typeof requestId!=='string'||!/^[A-Za-z0-9_-]{16,80}$/.test(requestId))fail(400,'Mã lời mời không hợp lệ.')
   const before=changes.get().n,match=tx(()=>{
    const old=db.prepare('SELECT * FROM pet_duels WHERE inviter_id=? AND request_id=?').get(user.id,requestId)
    if(old){if(old.target_id!==target.id||old.kind!==kind||old.topic!==topic)fail(409,'Mã lời mời đã dùng cho ván khác.');return advance(old,at)}
    canPlay(user,target)
    if(blocked({inviter_id:user.id,target_id:target.id}))fail(403,'Không thể mời tài khoản này.')
    const pending=db.prepare("SELECT * FROM pet_duels WHERE status IN ('pending','active') AND (inviter_id IN (?,?) OR target_id IN (?,?))").all(user.id,target.id,user.id,target.id)
    for(const m of pending)if(['pending','active'].includes(advance(m,at).status))fail(409,'Một trong hai bạn đang có lời mời hoặc ván đấu. Hãy xử lý ván đó trước nhé.')
    if(db.prepare('SELECT COUNT(*) AS n FROM pet_duels WHERE inviter_id=? AND created_at>?').get(user.id,at-60000).n>=5)fail(429,'Bạn đã mời nhiều ván. Chờ một chút nhé.')
    const id=randomUUID();db.prepare("INSERT INTO pet_duels(id,inviter_id,target_id,request_id,kind,topic,status,created_at,expires_at) VALUES(?,?,?,?,?,?,'pending',?,?)").run(id,user.id,target.id,requestId,kind,topic,at,at+PET_DUEL_INVITE_MS)
    if(kind==='rps')db.prepare('UPDATE pet_duels SET stake=50000 WHERE id=?').run(id)
    if(kind==='quiz')for(const [index,q] of shuffle(petDuelCatalog[topic]).slice(0,PET_DUEL_QUIZ_COUNT).entries()){
     const order=shuffle(q.options.map((_,i)=>i)),payload={text:q.text,options:order.map(i=>q.options[i]),answer:order.indexOf(q.answer),explanation:q.explanation}
     db.prepare('INSERT INTO pet_duel_questions VALUES(?,?,?)').run(id,index,JSON.stringify(payload))
    }
    return raw(id)
   });if(changes.get().n!==before)ping(match);return present(user,match,at)
  },
  state(user,id){const at=now();const m=tx(()=>advance(own(user,id),at));return present(user,m,at)},
  list(user){const at=now();return tx(()=>({matches:db.prepare('SELECT * FROM pet_duels WHERE inviter_id=? OR target_id=? ORDER BY created_at DESC,id DESC LIMIT 12').all(user.id,user.id).map(m=>present(user,advance(m,at),at))}))},
  notifications(user){const at=now();return tx(()=>db.prepare("SELECT * FROM pet_duels WHERE status IN ('pending','active') AND (inviter_id=? OR target_id=?)").all(user.id,user.id).map(m=>advance(m,at)).filter(m=>m.status==='active'||m.status==='pending'&&m.target_id===user.id).length)},
  action(user,id,action,body){
   const at=now(),before=changes.get().n,m=tx(()=>{
    let m=advance(own(user,id),at)
    if(action==='answer'){
     const old=db.prepare('SELECT * FROM pet_duel_answers WHERE duel_id=? AND round_index=? AND user_id=?').get(id,Number.isInteger(body?.round)?body.round:-1,user.id)
     if(old){if(old.choice!==body.choice)fail(409,'Bạn đã chốt đáp án cho câu này.');return m}
     if(m.status!=='active'||at<m.round_started_at||m.reveal_until||at>=m.round_started_at+limit(m)||body?.round!==m.round_index)fail(409,'Câu này chưa mở hoặc đã hết giờ. Tải lại ván nhé.')
     const max=m.kind==='rps'?3:4;if(!Number.isInteger(body?.choice)||body.choice<0||body.choice>=max)fail(400,'Chọn một đáp án hợp lệ.')
     db.prepare('INSERT INTO pet_duel_answers VALUES(?,?,?,?,?,?)').run(id,m.round_index,user.id,body.choice,Math.max(0,at-m.round_started_at),at)
     return advance(m,at)
    }
    if(action==='accept'){
     if(user.id!==m.target_id)fail(403,'Chỉ người nhận được đồng ý lời mời.')
     if(m.status==='active'||m.status==='finished')return m
     if(m.status!=='pending')fail(409,'Lời mời đã hết hạn hoặc kết thúc.')
     canPlay(user,account(m.inviter_id))
     fund(m,at)
     db.prepare("UPDATE pet_duels SET status='active',accepted_at=?,round_started_at=? WHERE id=?").run(at,at+PET_DUEL_COUNTDOWN_MS,id)
    }else if(action==='decline'||action==='cancel'){
     if(action==='decline'&&user.id!==m.target_id||action==='cancel'&&user.id!==m.inviter_id)fail(403,'Bạn không có quyền xử lý lời mời này.')
     if(['declined','cancelled','expired'].includes(m.status))return m
     if(m.status!=='pending')fail(409,'Ván đã bắt đầu; chọn Bỏ cuộc nếu muốn dừng.')
     db.prepare('UPDATE pet_duels SET status=?,finished_at=? WHERE id=?').run(action==='decline'?'declined':'cancelled',at,id)
    }else if(action==='forfeit'){
     if(m.status==='finished')return m
     if(m.status!=='active')fail(409,'Ván chưa bắt đầu.')
     pay(m,user.id===m.inviter_id?m.target_id:m.inviter_id,at)
     db.prepare("UPDATE pet_duels SET status='finished',winner_id=?,finished_at=?,end_reason='forfeit' WHERE id=?").run(user.id===m.inviter_id?m.target_id:m.inviter_id,at,id)
    }else fail(404,'Thao tác không hợp lệ.')
    return raw(id)
   });if(changes.get().n!==before)ping(m);return present(user,m,at)
  },
 }
 return api
}
