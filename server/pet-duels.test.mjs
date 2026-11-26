import {creditGardenCoins} from './garden.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore} from './store.mjs'
import {createPetRoom} from './pet-room.mjs'
import {createPetSocial} from './pet-social.mjs'
import {createAuthServer} from './auth.mjs'
import {petDuelCatalog} from './pet-duel-catalog.mjs'
import {PET_DUEL_COUNTDOWN_MS,PET_DUEL_REVEAL_MS,PET_DUEL_QUESTION_MS,PET_DUEL_INVITE_MS} from '../shared/pet-duels.mjs'
function setup(path=':memory:'){
 const s=createStore(path);let time=1794150000000;const room=createPetRoom(s.db,{now:()=>time}),notices=[],social=createPetSocial(s.db,{resolvePeer:room.resolvePeer,notify:ids=>notices.push(ids),now:()=>time})
 const login=name=>s.signIn({sub:name,name,email:name+'@duels.test',email_verified:true},86400000)
 const a=login('Alice'),b=login('Bob'),c=login('Carol'),visits=new Map()
 for(const u of [a,b,c]){creditGardenCoins(s.db,u.user.id,{event:'arena:duel-test-seed',amount:500000,label:'Test'},time);s.db.prepare('INSERT OR IGNORE INTO learning_companions VALUES(?,?)').run(u.user.id,JSON.stringify({species:'cat',name:'Bé Dứa'}));const visitId=randomUUID();visits.set(u.user.id,visitId);room.join(u.user,{visitId})}
 const peerB=social.meet(a.user,{playerId:room.snapshot(b.user).selfId}).contact,peerA=social.meet(b.user,{playerId:room.snapshot(a.user).selfId}).contact
 const d=social.duels
 const invite=(body={})=>d.create(a.user,peerB.id,{kind:'quiz',topic:'python',requestId:randomUUID(),...body})
 const key=(id,index)=>JSON.parse(s.db.prepare('SELECT payload FROM pet_duel_questions WHERE duel_id=? AND round_index=?').get(id,index).payload).answer
 return {s,room,social,d,a,b,c,peerA,peerB,notices,visits,invite,key,now:()=>time,at:n=>time=n,tick:(ms=1000)=>time+=ms,renew(){for(const u of [a,b,c])room.join(u.user,{visitId:visits.get(u.user.id)})},close(){room.close();s.close()}}
}
function start(f,match){const value=f.d.action(f.b.user,match.id,'accept',{});f.tick(PET_DUEL_COUNTDOWN_MS);return f.d.state(f.a.user,value.id)}
function round(f,id,index,choiceA,choiceB,msA=500,msB=700){const m=f.d.state(f.a.user,id);assert.equal(m.round,index);const opened=m.nextChangeAt-PET_DUEL_QUESTION_MS;let revealed;for(const [user,choice,ms]of [[f.a.user,choiceA,msA],[f.b.user,choiceB,msB]].sort((a,b)=>a[2]-b[2])){f.at(opened+ms);revealed=f.d.action(user,id,'answer',{round:index,choice,elapsedMs:0})}f.at(revealed.nextChangeAt);return f.d.state(f.a.user,id)}
test('four banks have sufficient, unambiguous four-choice questions and valid answer indices',()=>{
 assert.deepEqual(Object.keys(petDuelCatalog).sort(),['data-analyst','python','riddles','sql'])
 for(const bank of Object.values(petDuelCatalog)){assert.ok(bank.length>=5);assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);for(const q of bank){assert.ok(q.text&&q.explanation);assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert.ok(q.answer>=0&&q.answer<4)}}
})
test('inviter chooses the bank; invite and countdown never leak quiz content or answer keys; bystanders cannot read',()=>{
 const f=setup();try{
  const m=f.invite({topic:'sql'});assert.equal(m.topic,'sql');assert.equal(m.question,undefined);assert.equal(m.history.length,0)
  assert.throws(()=>f.d.state(f.c.user,m.id),e=>e.status===404)
  assert.throws(()=>f.d.action(f.a.user,m.id,'accept',{}),e=>e.status===403)
  const count=f.d.action(f.b.user,m.id,'accept',{topic:'python'});assert.equal(count.topic,'sql');assert.equal(count.phase,'countdown');assert.equal(count.question,undefined)
  assert.throws(()=>f.d.action(f.a.user,m.id,'answer',{round:0,choice:0}),e=>e.status===409)
  f.tick(3000);const a=f.d.state(f.a.user,m.id),b=f.d.state(f.b.user,m.id)
  assert.deepEqual(a.question,b.question);assert.equal(a.question.options.length,4);assert.equal(a.correctAnswer,undefined);assert.equal(a.explanation,undefined);assert.equal(a.history.length,0)
  const serialized=JSON.stringify(a);assert.ok(!serialized.includes(f.a.user.id));assert.ok(!serialized.includes(f.b.user.email))
 }finally{f.close()}
})
test('only one pending/active match per player; retries are idempotent and cannot change opponent or topic',()=>{
 const f=setup();try{
  const body={kind:'quiz',topic:'riddles',requestId:randomUUID()},m=f.d.create(f.a.user,f.peerB.id,body),notices=f.notices.length
  assert.equal(f.d.create(f.a.user,f.peerB.id,body).id,m.id);assert.equal(f.notices.length,notices)
  assert.throws(()=>f.d.create(f.a.user,f.peerB.id,{...body,topic:'python'}),e=>e.status===409)
  const peer=f.social.meet(f.c.user,{playerId:f.room.snapshot(f.b.user).selfId}).contact
  assert.throws(()=>f.d.create(f.c.user,peer.id,{kind:'rps',requestId:randomUUID()}),e=>e.status===409)
  assert.equal(f.social.status(f.b.user).duelInvites,1);assert.equal(f.social.status(f.a.user).duelInvites,0)
  f.d.action(f.b.user,m.id,'accept',{});assert.equal(f.social.status(f.a.user).duelInvites,1)
 }finally{f.close()}
})
test('answers lock once, hide the opponent choice until reveal and use server time rather than client time',()=>{
 const f=setup();try{
  const m=start(f,f.invite()),correct=f.key(m.id,0);f.tick(850)
  const first=f.d.action(f.a.user,m.id,'answer',{round:0,choice:correct,elapsedMs:-999999,answeredAt:0})
  assert.equal(first.myChoice,correct);assert.equal(first.correctAnswer,undefined);assert.ok(first.players.every(p=>!('choice'in p)));assert.equal(first.players.find(p=>p.isMe).correct,0)
  const received=f.d.state(f.b.user,m.id);assert.equal(received.myChoice,null);assert.equal(received.players.find(p=>!p.isMe).answered,true)
  const n=f.notices.length;f.d.action(f.a.user,m.id,'answer',{round:0,choice:correct});assert.equal(f.notices.length,n)
  assert.throws(()=>f.d.action(f.a.user,m.id,'answer',{round:0,choice:(correct+1)%4}),e=>e.status===409)
  f.tick(300);const reveal=f.d.action(f.b.user,m.id,'answer',{round:0,choice:correct});assert.equal(reveal.phase,'reveal');assert.equal(reveal.correctAnswer,correct);assert.equal(reveal.players.find(p=>p.isMe).timeMs,1150);assert.equal(reveal.players.find(p=>!p.isMe).timeMs,850)
 }finally{f.close()}
})
test('five shared quiz rounds rank by correct count first, even if the losing player answers faster',()=>{
 const f=setup();try{
  let m=start(f,f.invite({topic:'data-analyst'}))
  for(let i=0;i<5;i++){const correct=f.key(m.id,i);m=round(f,m.id,i,correct,i<3?correct:(correct+1)%4,1800,300)}
  assert.equal(m.status,'finished');assert.equal(m.outcome,'won');assert.equal(m.history.length,5);assert.equal(m.players.find(p=>p.isMe).correct,5);assert.equal(m.players.find(p=>!p.isMe).correct,3)
 }finally{f.close()}
})
test('equal correct counts compare total correct-answer time; wrong-answer speed is not a tiebreaker',()=>{
 const f=setup();try{
  let m=start(f,f.invite())
  for(let i=0;i<5;i++){const correct=f.key(m.id,i);m=round(f,m.id,i,i<2?correct:(correct+1)%4,i<2?correct:(correct+1)%4,i<2?900:1,i<2?1400:2)}
  assert.equal(m.outcome,'won');assert.equal(m.players.find(p=>p.isMe).timeMs,1800);assert.equal(m.players.find(p=>!p.isMe).timeMs,2800)
 }finally{f.close()}
})
test('exact score/time ties draw; unanswered rounds auto-progress and all-timeout games finish',()=>{
 const f=setup();try{
  let m=start(f,f.invite());for(let i=0;i<5;i++){const c=f.key(m.id,i);m=round(f,m.id,i,c,c,800,800)}assert.equal(m.outcome,'draw')
  f.renew();m=start(f,f.invite());f.tick(5*(PET_DUEL_QUESTION_MS+PET_DUEL_REVEAL_MS)+1000);m=f.d.state(f.a.user,m.id);assert.equal(m.status,'finished');assert.equal(m.outcome,'draw');assert.equal(m.history.length,5);assert.equal(m.players[0].correct,0)
 }finally{f.close()}
})
test('late, forged and invalid submissions cannot overwrite choices or answer another player round',()=>{
 const f=setup();try{
  const m=start(f,f.invite());assert.throws(()=>f.d.action(f.c.user,m.id,'answer',{round:0,choice:0}),e=>e.status===404)
  for(const choice of [-1,4,0.5,'1'])assert.throws(()=>f.d.action(f.a.user,m.id,'answer',{round:0,choice}),e=>e.status===400)
  assert.throws(()=>f.d.action(f.a.user,m.id,'answer',{round:4,choice:0}),e=>e.status===409)
  f.tick(20000);assert.throws(()=>f.d.action(f.a.user,m.id,'answer',{round:0,choice:0}),e=>e.status===409)
  const reveal=f.d.state(f.a.user,m.id);assert.equal(reveal.phase,'reveal');assert.equal(reveal.myChoice,null)
 }finally{f.close()}
})
test('RPS keeps hands secret; rock beats scissors, paper beats rock, scissors beats paper and equal hands draw',()=>{
 for(const [a,b,outcome] of [[0,2,'won'],[1,0,'won'],[2,1,'won'],[2,0,'lost'],[1,1,'draw']]){
  const f=setup();try{let m=start(f,f.invite({kind:'rps'}));f.tick(500);m=f.d.action(f.a.user,m.id,'answer',{round:0,choice:a});assert.ok(m.players.every(p=>!('choice'in p)));f.tick(200);m=f.d.action(f.b.user,m.id,'answer',{round:0,choice:b});assert.equal(m.phase,'reveal');assert.equal(m.players.find(p=>p.isMe).choice,b);f.at(m.nextChangeAt);m=f.d.state(f.a.user,m.id);assert.equal(m.outcome,outcome);assert.equal(m.total,1)}finally{f.close()}
 }
})
test('RPS missed choice loses to a chosen hand, while two missed choices draw',()=>{
 for(const answered of [true,false]){const f=setup();try{let m=start(f,f.invite({kind:'rps'}));if(answered)f.d.action(f.a.user,m.id,'answer',{round:0,choice:0});f.tick(20000);m=f.d.state(f.a.user,m.id);assert.equal(m.outcome,answered?'won':'draw')}finally{f.close()}}
})
test('recipient can decline, inviter can cancel, invitation expires and presence is checked at acceptance',()=>{
 const f=setup();try{
  let m=f.invite();assert.throws(()=>f.d.action(f.a.user,m.id,'decline',{}),e=>e.status===403);assert.equal(f.d.action(f.b.user,m.id,'decline',{}).status,'declined')
  m=f.invite();assert.throws(()=>f.d.action(f.b.user,m.id,'cancel',{}),e=>e.status===403);assert.equal(f.d.action(f.a.user,m.id,'cancel',{}).status,'cancelled')
  m=f.invite();f.tick(PET_DUEL_INVITE_MS);assert.equal(f.d.state(f.b.user,m.id).status,'expired');assert.throws(()=>f.d.action(f.b.user,m.id,'accept',{}),e=>e.status===409)
  f.renew();m=f.invite();f.room.leave(f.a.user,{visitId:f.visits.get(f.a.user.id)});assert.throws(()=>f.d.action(f.b.user,m.id,'accept',{}),e=>[404,409].includes(e.status))
 }finally{f.close()}
})
test('forfeit finishes immediately; blocking cancels a game and never rewards or debits a wallet',()=>{
 const f=setup();try{
  const before=f.s.db.prepare('SELECT * FROM gardens ORDER BY user_id').all()
  let m=start(f,f.invite());m=f.d.action(f.a.user,m.id,'forfeit',{});assert.equal(m.outcome,'lost');assert.equal(f.d.state(f.b.user,m.id).outcome,'won')
  f.renew();m=start(f,f.invite());f.social.block(f.b.user,f.peerA.id,{blocked:true});assert.equal(f.d.state(f.a.user,m.id).status,'cancelled');assert.throws(()=>f.invite(),e=>e.status===403)
  assert.deepEqual(f.s.db.prepare('SELECT * FROM gardens ORDER BY user_id').all(),before)
 }finally{f.close()}
})
test('persisted matches/questions/answers survive server recreation with original deadlines',()=>{
 const dir=mkdtempSync(join(tmpdir(),'pet-duels-')),file=join(dir,'auth.sqlite'),f=setup(file);let s
 try{
  let m=start(f,f.invite({topic:'sql'}));f.tick(400);m=f.d.action(f.a.user,m.id,'answer',{round:0,choice:f.key(m.id,0)});const {id}=m,user=f.a.user,time=f.now(),question=m.question
  f.close();s=createStore(file);const social=createPetSocial(s.db,{resolvePeer:()=>{throw Error('Only continuing persisted game')},now:()=>time})
  const restored=social.duels.state(user,id);assert.deepEqual(restored.question,question);assert.equal(restored.myChoice,m.myChoice);assert.equal(restored.nextChangeAt,m.nextChangeAt)
 }finally{s?.close();rmSync(dir,{recursive:true,force:true})}
})
test('HTTP challenge routes enforce authentication/origin and return only participant-specific state',async()=>{
 const f=setup(),origin='http://localhost',server=createAuthServer({store:f.s,origin,provider:{}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`
 const call=(path,u,body,site=origin)=>fetch(base+'/api/pet-social'+path,{method:body===undefined?'GET':'POST',headers:{...(u?{Cookie:`datalab_session=${u.sessionToken}`}:{ }),...(body===undefined?{}:{Origin:site,'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)})})
 try{
  assert.equal((await call('/challenges')).status,401)
  assert.equal((await call(`/${f.peerB.id}/challenges`,f.a,{kind:'rps',requestId:randomUUID()},'https://evil.test')).status,403)
  const join=async u=>{const r=await fetch(base+'/api/pet-room/join',{method:'POST',headers:{Origin:origin,Cookie:`datalab_session=${u.sessionToken}`,'Content-Type':'application/json'},body:JSON.stringify({visitId:randomUUID()})});assert.equal(r.status,200)};await Promise.all([f.a,f.b].map(join))
  const res=await call(`/${f.peerB.id}/challenges`,f.a,{kind:'quiz',topic:'sql',requestId:randomUUID()});assert.equal(res.status,200);const m=await res.json();assert.equal(m.question,undefined)
  assert.equal((await call(`/challenges/${m.id}`,f.c)).status,404);assert.equal((await call(`/challenges/${m.id}/accept`,f.a,{})).status,403)
  const accept=await call(`/challenges/${m.id}/accept`,f.b,{});assert.equal(accept.status,200);assert.equal((await accept.json()).phase,'countdown')
  assert.equal((await call('/challenges',f.c)).status,200);assert.equal((await(await call('/challenges',f.c)).json()).matches.length,0)
 }finally{await new Promise(r=>server.close(r));f.close()}
})

test('RPS stakes are atomic, retries pay once, winner receives pot, draws refund',()=>{
 const f=setup();try{
 const balance=u=>JSON.parse(f.s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(u.user.id).state).coins
 const m=f.invite({kind:'rps'});assert.equal(m.stakeDua,5000);assert.equal(balance(f.a),500000)
 start(f,m);assert.equal(balance(f.a),450000);assert.equal(balance(f.b),450000)
 f.d.action(f.b.user,m.id,'accept',{});assert.equal(balance(f.b),450000)
 f.d.action(f.a.user,m.id,'answer',{round:0,choice:0});f.d.action(f.b.user,m.id,'answer',{round:0,choice:2});f.tick(PET_DUEL_REVEAL_MS);f.d.state(f.a.user,m.id)
 assert.equal(balance(f.a),550000);assert.equal(balance(f.b),450000);f.d.state(f.b.user,m.id);assert.equal(balance(f.a),550000)
 const n=f.invite({kind:'rps'});start(f,n);f.d.action(f.a.user,n.id,'answer',{round:0,choice:1});f.d.action(f.b.user,n.id,'answer',{round:0,choice:1});f.tick(PET_DUEL_REVEAL_MS);f.d.state(f.a.user,n.id);assert.equal(balance(f.a),550000);assert.equal(balance(f.b),450000)
 }finally{f.close()}
})
test('insufficient second wallet rolls back both stakes and leaves invitation pending',()=>{
 const f=setup();try{
 const row=JSON.parse(f.s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(f.b.user.id).state);row.coins=0;f.s.db.prepare('UPDATE gardens SET state=? WHERE user_id=?').run(JSON.stringify(row),f.b.user.id)
 const m=f.invite({kind:'rps'});assert.throws(()=>f.d.action(f.b.user,m.id,'accept',{}),e=>e.status===409)
 assert.equal(JSON.parse(f.s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(f.a.user.id).state).coins,500000);assert.equal(f.d.state(f.a.user,m.id).status,'pending')
 }finally{f.close()}
})
test('funded RPS forfeit pays opponent; cancellation refunds both exactly once',()=>{
 const f=setup();try{
 const balance=u=>JSON.parse(f.s.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(u.user.id).state).coins
 const m=f.invite({kind:'rps'});start(f,m);f.d.action(f.a.user,m.id,'forfeit',{});assert.equal(balance(f.a),450000);assert.equal(balance(f.b),550000);f.d.action(f.a.user,m.id,'forfeit',{});assert.equal(balance(f.b),550000)
 const n=f.invite({kind:'rps'});start(f,n);f.s.db.prepare('INSERT INTO pet_social_blocks(blocker_id,blocked_id) VALUES(?,?)').run(f.a.user.id,f.b.user.id);assert.equal(f.d.state(f.a.user,n.id).status,'cancelled');assert.equal(balance(f.a),450000);assert.equal(balance(f.b),550000);f.d.state(f.b.user,n.id);assert.equal(balance(f.b),550000)
 }finally{f.close()}
})
