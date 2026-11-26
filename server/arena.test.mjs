import {formatDua} from '../src/duaCurrency.mjs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createStore } from './store.mjs'
import { createArena } from './arena.mjs'
import { createAuthServer } from './auth.mjs'
const start = 3000000
const fixture = () => {
  const store = createStore(':memory:')
  const login = name => store.signIn({sub:name,email:`${name}@example.test`,name,email_verified:true},86400000)
  return { store, arena:createArena(store.db,{firstStartsAt:start}), a:login('alice'), b:login('bob'), c:login('carol') }
}

function present(store,id,time){store.db.prepare('UPDATE arena_presence SET last_seen_at=? WHERE room_id=?').run(time,id)}
function startHosted(store,arena,id,owner,guest,time=start){
 present(store,id,time-1)
 arena.join(id,owner.user,time-1);arena.join(id,guest.user,time-1)
 return arena.start(id,owner.user,{matchId:arena.view(id,owner.user.id,time).matchId},time)
}

function correct(store,room='sql',index=0) {
  let row=store.db.prepare('SELECT answer FROM arena_match_questions WHERE room_id=? AND match_id=? AND question_index=?').get(room,String(start),index)
  if (!row) {createArena(store.db).view(room,null,start);row=store.db.prepare('SELECT answer FROM arena_match_questions WHERE room_id=? AND match_id=? AND question_index=?').get(room,String(start),index)}
  return row.answer
}

test('hundred-second wait starts when the match finishes and survives restart', () => {
  const {store,arena}=fixture()
  try {
    for (const [time,phase,index] of [[start-1,'waiting',0],[start,'question',0],[start+14999,'question',0],[start+15000,'reveal',0],[start+24999,'reveal',0],[start+25000,'question',1],[start+124999,'reveal',4],[start+125000,'results',4],[start+144999,'results',4],[start+145000,'waiting',0]]) {
      const clock=arena.view('sql',null,time);assert.equal(clock.phase,phase);assert.equal(clock.index,index)
    }
    assert.equal(arena.view('sql',null,start+145000).startsAt,start+225000)
    assert.equal(createArena(store.db).view('sql',null,start+224999).phase,'waiting')
    assert.equal(createArena(store.db).view('sql',null,start+225000).phase,'question')
  } finally {store.close()}
})
test('reveals as soon as all registered players answer, then automatically advances after ten seconds', () => {
  const {store,arena,a,b}=fixture()
  try {
    arena.join('sql',a.user,start-1000);arena.join('sql',b.user,start-500)
    assert.equal(arena.lobby(start-1).rooms.find(r=>r.id==='sql').count,2)
    const before=arena.view('sql',a.user.id,start)
    assert.equal(before.question.answer,undefined);assert.equal(before.question.explanation,undefined)
    const submitted=arena.answer('sql',a.user,{matchId:String(start),index:0,choice:correct(store)},start+2000)
    assert.equal(submitted.phase,'question');assert.equal(submitted.index,0);assert.equal(submitted.me.score,0)
    assert.equal(submitted.question.answer,undefined)
    assert.throws(()=>arena.answer('sql',a.user,{matchId:String(start),index:0,choice:(correct(store)+1)%4},start+3000),/đã chốt/)
    arena.answer('sql',b.user,{matchId:String(start),index:0,choice:(correct(store)+1)%4},start+3000)
    const reveal=arena.view('sql',a.user.id,start+3000)
    assert.equal(reveal.question.answer,correct(store));assert.equal(reveal.me.score,1)
    assert.equal(arena.view('sql',b.user.id,start+3000).me.score,0)
    assert.equal(reveal.everyoneAnswered,true)
    assert.equal(reveal.endsAt,start+13000)
    assert.equal(arena.view('sql',b.user.id,start+12999).phase,'reveal')
    assert.equal(arena.view('sql',b.user.id,start+13000).index,1)
    assert.equal(arena.view('sql',a.user.id,start+17000).index,1)
    assert.equal(arena.view('sql',a.user.id,start+17000).choice,null)
  } finally {store.close()}
})
test('late arrivals play the current question, but cannot submit past, forged or repeated answers', () => {
  const {store,arena,a,b}=fixture()
  try {
    arena.join('python',a.user,start-1)
    const late=arena.join('python',b.user,start+7000)
    assert.equal(late.eligible,true);assert.equal(late.index,0);assert.equal(late.me.score,0)
    const valid={matchId:String(start),index:0,choice:correct(store,'python')}
    assert.equal(arena.answer('python',b.user,valid,start+8000).choice,correct(store,'python'))
    assert.throws(()=>arena.answer('python',b.user,valid,start+9000),/đã chốt/)
    assert.throws(()=>arena.answer('python',a.user,{...valid,index:1},start+9000),/kết thúc/)
    assert.throws(()=>arena.answer('python',a.user,{...valid,matchId:'spoofed'},start+9000),/kết thúc/)
    assert.throws(()=>arena.answer('python',a.user,{...valid,choice:4},start+9000),/không hợp lệ/)
    assert.throws(()=>arena.answer('python',a.user,valid,start+15000),/kết thúc/)
    assert.equal(arena.view('python',b.user.id,start+25000).index,1)
    assert.throws(()=>arena.answer('python',b.user,valid,start+25000),/kết thúc/)
  } finally {store.close()}
})
test('joining during a reveal never reopens it or shifts the next question', () => {
  const {store,arena,a,b,c}=fixture()
  try {
    arena.join('sql',a.user,start-1)
    const reveal=arena.answer('sql',a.user,{matchId:String(start),index:0,choice:correct(store)},start+1000)
    assert.equal(reveal.phase,'reveal');assert.equal(reveal.endsAt,start+11000)
    assert.equal(arena.join('sql',b.user,start+2000).phase,'reveal')
    assert.equal(arena.view('sql',a.user.id,start+3000).endsAt,start+11000)
    assert.equal(arena.view('sql',b.user.id,start+11000).index,1)
    assert.equal(arena.join('sql',c.user,start+14000).index,1)
    assert.equal(arena.view('sql',c.user.id,start+14000).me.score,0)
    arena.answer('sql',a.user,{matchId:String(start),index:1,choice:correct(store,'sql',1)},start+15000)
    arena.answer('sql',b.user,{matchId:String(start),index:1,choice:correct(store,'sql',1)},start+16000)
    assert.equal(arena.view('sql',a.user.id,start+16000).phase,'question')
    const done=arena.answer('sql',c.user,{matchId:String(start),index:1,choice:correct(store,'sql',1)},start+17000)
    assert.equal(done.phase,'reveal');assert.equal(done.endsAt,start+27000)
    assert.equal(createArena(store.db).view('sql',c.user.id,start+28000).index,2)
  } finally {store.close()}
})
test('reconnects and server recreation preserve choices and ranks without leaking user identifiers', () => {
  const {store,arena,a,b}=fixture()
  try {
    for(const u of [a,b]) arena.join('sql',u.user,start-1)
    for(const u of [a,b]) arena.answer('sql',u.user,{matchId:String(start),index:0,choice:correct(store)},start+10)
    const restarted=createArena(store.db),restored=restarted.join('sql',a.user,start+2000)
    assert.equal(restored.choice,correct(store));assert.equal(restored.eligible,true);assert.equal(restored.room.count,2)
    const result=restarted.view('sql',a.user.id,start+90000)
    assert.equal(result.me.rank,1);assert.equal(result.me.score,1)
    assert.deepEqual(result.leaderboard.map(p=>p.rank),[1,1])
    assert.ok(!JSON.stringify(result).includes(a.user.id));assert.ok(!JSON.stringify(result).includes(a.user.email))
    assert.equal(restarted.view('math',a.user.id,start).eligible,false)
    assert.throws(()=>restarted.view('bogus',a.user.id,start),/Không tìm thấy/)
  } finally {store.close()}
})
test('unanswered players hold the round until timeout; empty rooms never skip questions', () => {
  const {store,arena,a,b}=fixture()
  try {
    arena.join('sql',a.user,start-1);arena.join('sql',b.user,start-1)
    arena.answer('sql',a.user,{matchId:String(start),index:0,choice:correct(store)},start+1)
    assert.equal(arena.view('sql',a.user.id,start+14999).phase,'question')
    assert.equal(arena.view('sql',a.user.id,start+15000).phase,'reveal')
    assert.equal(arena.view('sql',a.user.id,start+25000).index,1)
    assert.equal(arena.view('math',null,start+1).phase,'question')
    assert.equal(arena.view('math',null,start+15000).phase,'reveal')
  } finally {store.close()}
})
test('solo player can finish early; all five reveal deadlines survive a server restart', () => {
  const {store,arena,a}=fixture()
  try {
    arena.join('sql',a.user,start-1)
    let now=start
    for(let index=0;index<5;index++) {
      const view=arena.answer('sql',a.user,{matchId:String(start),index,choice:correct(store)},now+100)
      assert.equal(view.phase,'reveal');assert.equal(view.index,index)
      assert.equal(createArena(store.db).view('sql',a.user.id,now+200).endsAt,now+10100)
      now+=10100
    }
    const result=arena.view('sql',a.user.id,now)
    assert.equal(result.phase,'results');assert.equal(result.nextStartsAt,now+100000)
    assert.equal(arena.view('sql',a.user.id,now+20000).phase,'waiting')
    assert.equal(arena.view('sql',a.user.id,now+99999).phase,'waiting')
    assert.equal(arena.view('sql',a.user.id,now+100000).phase,'question')
  } finally {store.close()}
})
test('API protects writes and streams, and SSE sends shared server-clock state',async()=>{
  const {store,a}=fixture()
  store.setRole(a.user.email,'admin')
  const server=createAuthServer({origin:'http://localhost',store,provider:{},log:{error:console.error}})
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const base=`http://127.0.0.1:${server.address().port}`
  const headers={origin:'http://localhost',cookie:`datalab_session=${a.sessionToken}`,'content-type':'application/json'}
  const controller=new AbortController()
  try {
    assert.equal((await fetch(base+'/api/arena')).status,401)
    assert.equal((await fetch(base+'/api/arena',{headers})).status,200)
    assert.equal((await fetch(base+'/api/arena/sql/join',{method:'POST'})).status,401)
    assert.equal((await fetch(base+'/api/arena/sql/stream')).status,401)
    assert.equal((await fetch(base+'/api/arena/sql/state')).status,401)
    assert.equal((await fetch(base+'/api/arena/sql/state',{headers})).status,200)
    assert.equal((await fetch(base+'/api/arena/sql/join',{method:'POST',headers:{...headers,origin:'https://evil.test'},body:'{}'})).status,403)
    assert.equal((await fetch(base+'/api/arena/sql/join',{method:'POST',headers,body:'{'})).status,400)
    assert.equal((await fetch(base+'/api/arena/sql/join',{method:'POST',headers,body:'{}'})).status,200)
    const friendResponse=await fetch(base+'/api/arena/friends/join',{method:'POST',headers,body:JSON.stringify({topicId:'sql'})})
    assert.equal(friendResponse.status,200)
    const friend=await friendResponse.json()
    assert.equal(friend.room.private,true)
    assert.equal((await fetch(base+`/api/arena/${friend.room.id}/state`,{headers})).status,200)
    assert.equal((await fetch(base+'/api/arena/friends/join',{method:'POST',headers,body:'null'})).status,400)
    const stream=await fetch(base+'/api/arena/sql/stream',{headers,signal:controller.signal})
    assert.equal(stream.headers.get('content-type'),'text/event-stream; charset=utf-8')
    const reader=stream.body.getReader(),chunk=await reader.read(),data=JSON.parse(new TextDecoder().decode(chunk.value).trim().slice(6))
    assert.equal(data.joined,true);assert.equal(data.matchId,(await (await fetch(base+'/api/arena',{headers})).json()).rooms.find(r=>r.id==='sql').matchId)
    assert.equal(data.serverTime<=Date.now(),true)
    store.setRole(a.user.email,'guest')
    assert.equal((await fetch(base+'/api/arena',{headers})).status,200)
    store.db.prepare('DELETE FROM sessions WHERE user_id=?').run(a.user.id)
    assert.equal((await fetch(base+'/api/arena',{headers})).status,401)
    let ended=false
    const timeout=setTimeout(()=>controller.abort(),3000)
    try { while(!ended) ended=(await reader.read()).done } finally {clearTimeout(timeout)}
    assert.equal(ended,true)
    controller.abort()
  }finally{controller.abort();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));store.close()}
})

test('new rooms start after exactly one hundred seconds and idle rooms catch up without losing the schedule', () => {
  const {store}=fixture()
  try {
    const arena=createArena(store.db,{now:()=>start})
    const first=arena.view('math',null,start)
    assert.equal(first.startsAt,start+100000)
    const later=arena.view('math',null,start+30*86400000)
    assert.ok(later.endsAt>later.serverTime)
    assert.ok(later.endsAt-later.serverTime<=100000)
  } finally {store.close()}
})

test('daily lobby leaderboard freezes revealed scores, personalizes snapshots and expires the seven-day window', () => {
  const {store,arena,a,b}=fixture()
  try {
    for(const u of [a,b]) arena.join('sql',u.user,start-1)
    arena.answer('sql',a.user,{matchId:String(start),index:0,choice:correct(store)},start+1000)
    assert.equal(arena.lobby(start+1000,a.user.id).leaderboard.entries.length,0)
    // The first capture remains unchanged through the rest of this Vietnam day.
    arena.answer('sql',b.user,{matchId:String(start),index:0,choice:(correct(store)+1)%4},start+2000)
    let board=arena.lobby(start+2000,a.user.id).leaderboard
    assert.equal(board.entries.length,0)
    const midnight=board.nextUpdateAt
    board=arena.lobby(midnight,a.user.id).leaderboard
    assert.deepEqual(board.entries.map(p=>[p.name,p.score,p.matches,p.rank,p.isYou]),[['alice',1,1,1,true],['bob',0,1,2,false]])
    assert.equal(board.currentUser.score,1)
    assert.ok(!JSON.stringify(board).includes(a.user.id));assert.ok(!JSON.stringify(board).includes(a.user.email))
    assert.equal(createArena(store.db).lobby(midnight+100,b.user.id).leaderboard.currentUser.name,'bob')
    store.setRole(a.user.email,'admin')
    const adminBoard=arena.lobby(midnight+200,a.user.id).leaderboard
    assert.equal(adminBoard.total,1);assert.equal(adminBoard.currentUser,null)
    // Safety filtering does not silently rerank the immutable daily capture.
    assert.deepEqual(adminBoard.entries.map(p=>[p.name,p.rank]),[['bob',2]])
    // The seven-day window expires and never includes old persisted answers.
    assert.equal(arena.lobby(start+8*86400000).leaderboard.entries.length,0)
  } finally {store.close()}
})

test('Arena admits all signed-in roles and requires a session', async () => {
 const {store}=fixture(),server=createAuthServer({origin:'http://localhost',store,provider:{},log:{error:console.error}})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}`
 try{
  assert.equal((await fetch(base+'/api/arena')).status,401)
  for(const role of ['guest','plus','student','admin']){
   const account=store.signIn({sub:role,email:`${role}@test.example`,name:role,email_verified:true},86400000)
   store.setRole(account.user.email,role)
   const headers={origin:'http://localhost',cookie:`datalab_session=${account.sessionToken}`,'content-type':'application/json'}
   for(const path of ['/api/arena','/api/arena/sql/state','/api/arena/question-sets'])assert.equal((await fetch(base+path,{headers})).status,200)
   assert.equal((await fetch(base+'/api/arena/sql/join',{method:'POST',headers,body:'{}'})).status,200)
   const stream=await fetch(base+'/api/arena/sql/stream',{headers});assert.equal(stream.status,200);await stream.body.cancel()
   const created=await fetch(base+'/api/arena/friends/join',{method:'POST',headers,body:JSON.stringify({topicId:'sql',name:`Phòng ${role}`,visibility:'public'})})
   assert.equal(created.status,200)
   const room=await created.json()
   assert.equal((await fetch(base+`/api/arena/${room.room.id}/configure`,{method:'POST',headers,body:JSON.stringify({matchId:room.matchId,topicId:'python'})})).status,200)
  }
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));store.close()}
})

test('friend invitations isolate players and answers, persist, and stay out of community rankings', () => {
  const {store,arena,a,b,c}=fixture()
  try {
    const created=arena.createFriend('sql',a.user,start-100000)
    const id=created.room.id
    assert.match(id,/^friend-[a-f0-9]{24}$/)
    assert.equal(created.room.private,true)
    assert.equal(created.room.topicId,'sql')
    assert.equal(created.startsAt,start)
    present(store,id,start-1001)
    arena.join(id,b.user,start-1000)
    arena.join('sql',c.user,start-1000)
    const separate=arena.createFriend('sql',c.user,start-100000)
    assert.notEqual(separate.room.id,id)
    present(store,separate.room.id,start-1)
    assert.equal(arena.view(id,a.user.id,start-1).room.count,2)
    assert.equal(arena.view(separate.room.id,c.user.id,start-1).room.count,1)
    assert.equal(createArena(store.db).view(id,b.user.id,start-1).room.count,2)
    assert.equal(arena.lobby(start-1).rooms.length,8)
    const question=startHosted(store,arena,id,a,b)
    assert.equal(question.question.answer,undefined)
    const body={matchId:question.matchId,index:0,choice:correct(store,id)}
    assert.throws(()=>arena.answer(id,c.user,body,start+1000),/Vui lòng vào phòng/)
    arena.answer(id,a.user,body,start+1000)
    const revealed=arena.answer(id,b.user,body,start+2000)
    assert.equal(revealed.phase,'reveal')
    assert.equal(revealed.me.score,1)
    assert.equal(arena.view('sql',c.user.id,start+2000).phase,'question')
    assert.equal(arena.lobby(start+2000,a.user.id).leaderboard.entries.length,0)
    assert.throws(()=>arena.createFriend('invalid',a.user,start),/Chủ đề không hợp lệ/)
    assert.throws(()=>arena.join('friend-000000000000000000000000',a.user,start),/Không tìm thấy phòng/)
  } finally {store.close()}
})

test('teacher celebrates the fastest correct answer only after reveal, using real round timing', () => {
  const {store,arena,a,b,c}=fixture()
  try {
    for(const player of [a,b,c]) arena.join('sql',player.user,start-1000)
    const body={matchId:String(start),index:0,choice:correct(store)}
    arena.answer('sql',c.user,{...body,choice:(correct(store)+1)%4},start+500)
    arena.answer('sql',b.user,body,start+1200)
    const hidden=arena.view('sql',a.user.id,start+1300)
    assert.equal(hidden.roundHighlights,undefined)
    assert.equal(hidden.question.answer,undefined)
    const revealed=arena.answer('sql',a.user,body,start+1700)
    assert.equal(revealed.phase,'reveal')
    assert.deepEqual(revealed.roundHighlights,{correctCount:2,fastestCorrect:{name:b.user.name,elapsedMs:1200}})
    const next=arena.view('sql',a.user.id,start+11700)
    assert.equal(next.index,1)
    assert.equal(next.roundHighlights,undefined)
    const noCorrect=arena.view('sql',a.user.id,start+26700)
    assert.equal(noCorrect.phase,'reveal')
    assert.deepEqual(noCorrect.roundHighlights,{correctCount:0,fastestCorrect:null})
    const privateRoom=arena.createFriend('sql',a.user,start-100000)
    startHosted(store,arena,privateRoom.room.id,a,b)
    arena.answer(privateRoom.room.id,b.user,{...body,choice:(correct(store,privateRoom.room.id)+1)%4},start+1500)
    const privateReveal=arena.answer(privateRoom.room.id,a.user,{...body,choice:correct(store,privateRoom.room.id)},start+2000)
    assert.deepEqual(privateReveal.roundHighlights,{correctCount:1,fastestCorrect:{name:a.user.name,elapsedMs:2000}})
    assert.equal(createArena(store.db).view('sql',a.user.id,start+2000).roundHighlights.fastestCorrect.name,b.user.name)
  } finally {store.close()}
})

test('eight banks contain fifty valid questions and each room advertises five per match without exposing the bank', async () => {
  const catalog=JSON.parse(await (await import('node:fs/promises')).readFile(new URL('./arena-catalog.json',import.meta.url),'utf8'))
  assert.equal(catalog.length,8)
  for(const room of catalog) {
    assert.equal(room.questions.length,50)
    assert.equal(new Set(room.questions.map(q=>q.id)).size,50)
    assert.equal(new Set(room.questions.map(q=>q.text)).size,50)
    for(const q of room.questions) {
      assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4)
      assert.ok(Number.isInteger(q.answer) && q.answer>=0 && q.answer<4)
      assert.ok(q.topic && q.explanation)
    }
  }
  const {store,arena}=fixture()
  try {
    const rooms=arena.lobby(start-1).rooms
    assert.equal(rooms.length,8)
    for(const room of rooms) {assert.equal(room.questionCount,5);assert.equal(room.bankSize,50);assert.ok(room.description);assert.equal(room.questions,undefined)}
  } finally {store.close()}
})

test('question draws use all fifty before repeating and remain identical for players and server restarts', () => {
  const {store,arena,a,b}=fixture()
  try {
    const used=new Set()
    for(let match=0;match<11;match++) {
      const time=start+match*225000
      arena.join('sql',a.user,time-1);arena.join('sql',b.user,time-1)
      const first=arena.view('sql',a.user.id,time)
      const rows=store.db.prepare('SELECT catalog_index,question_json FROM arena_match_questions WHERE room_id=? AND match_id=? ORDER BY question_index').all('sql',String(time))
      assert.equal(rows.length,5);assert.equal(new Set(rows.map(row=>row.catalog_index)).size,5)
      if(match<10) for(const row of rows) {assert.ok(!used.has(row.catalog_index));used.add(row.catalog_index)}
      assert.deepEqual(createArena(store.db).view('sql',b.user.id,time).question,first.question)
      assert.equal(first.question.answer,undefined);assert.equal(first.question.explanation,undefined)
    }
    assert.equal(used.size,50)
    const usage=store.db.prepare('SELECT COUNT(*) AS n FROM arena_match_questions WHERE topic_id=? GROUP BY catalog_index').all('sql').map(row=>row.n)
    assert.equal(Math.max(...usage)-Math.min(...usage),1)
  } finally {store.close()}
})

test('friend draws share topic history and all five shuffled answers score from the persisted key', () => {
  const {store,arena,a,b}=fixture()
  try {
    arena.join('sql',a.user,start-1)
    arena.view('sql',a.user.id,start)
    const publicIds=new Set(store.db.prepare('SELECT catalog_index FROM arena_match_questions WHERE room_id=?').all('sql').map(row=>row.catalog_index))
    const friend=arena.createFriend('sql',a.user,start-100000)
    const id=friend.room.id
    startHosted(store,arena,id,a,b)
    const privateIds=store.db.prepare('SELECT catalog_index FROM arena_match_questions WHERE room_id=?').all(id)
    assert.ok(privateIds.every(row=>!publicIds.has(row.catalog_index)))
    let time=start
    for(let index=0;index<5;index++) {
      const key=correct(store,id,index)
      arena.answer(id,b.user,{matchId:String(start),index,choice:(key+1)%4},time+100)
      if(index===3)present(store,id,time)
      const reveal=arena.answer(id,a.user,{matchId:String(start),index,choice:key},time+100)
      assert.equal(reveal.question.answer,key);assert.equal(reveal.me.score,index+1)
      time+=10100
    }
    const result=createArena(store.db).view(id,a.user.id,time)
    assert.equal(result.phase,'results');assert.equal(result.index,4);assert.equal(result.me.score,5)
    assert.equal(result.question,null)
    assert.equal(arena.lobby(time,a.user.id).leaderboard.entries.length,0)
  } finally {store.close()}
})

test('participant avatars and count reflect distinct currently present players and expire offline presence', () => {
  const {store,arena,a,b}=fixture()
  try {
    assert.deepEqual(arena.lobby(start-1).participants,{count:0,previews:[]})
    arena.join('sql',a.user,start-1);arena.join('python',a.user,start-1)
    arena.createFriend('excel',b.user,start-1)
    const participants=arena.lobby(start-1).participants
    assert.equal(participants.count,2);assert.deepEqual(new Set(participants.previews.map(p=>p.name)),new Set(['alice','bob']))
    assert.ok(!JSON.stringify(participants).includes(a.user.email));assert.ok(!JSON.stringify(participants).includes(a.user.id))
    arena.view('sql',a.user.id,start+5000)
    assert.equal(arena.lobby(start+5000).participants.count,2)
    store.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(b.user.id)
    assert.equal(arena.lobby(start+5000).participants.count,1)
    arena.leave('sql',a.user);arena.leave('python',a.user)
    assert.equal(arena.lobby(start+5000).participants.count,0)
    assert.equal(createArena(store.db).lobby(start+8*86400000).participants.count,0)
  } finally {store.close()}
})

test('persisting a draw is atomic if a write fails halfway through', () => {
  const {store,arena}=fixture()
  try {
    store.db.exec("CREATE TRIGGER fail_draw BEFORE INSERT ON arena_match_questions WHEN NEW.question_index=3 BEGIN SELECT RAISE(ABORT,'simulated write failure'); END")
    assert.throws(()=>arena.view('sql',null,start),/simulated write failure/)
    assert.equal(store.db.prepare('SELECT COUNT(*) AS n FROM arena_match_questions').get().n,0)
    store.db.exec('DROP TRIGGER fail_draw')
    assert.equal(createArena(store.db).view('sql',null,start).phase,'question')
    assert.equal(store.db.prepare('SELECT COUNT(*) AS n FROM arena_match_questions').get().n,5)
  } finally {store.close()}
})

test('empty lobby cycles do not consume the unseen-question history', () => {
  const {store,arena,a}=fixture()
  try {
    arena.lobby(start)
    arena.lobby(start+225000)
    assert.equal(store.db.prepare('SELECT COUNT(*) AS n FROM arena_match_questions WHERE counted=1').get().n,0)
    arena.join('sql',a.user,start+225001)
    assert.equal(store.db.prepare('SELECT COUNT(*) AS n FROM arena_match_questions WHERE counted=1').get().n,5)
  } finally {store.close()}
})

test('correct answers credit 0.3 DUA only after reveal, once across reloads and restarts', () => {
  const {store,arena,a,b,c}=fixture()
  const wallet=user=>JSON.parse(store.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(user.id)?.state??'{"coins":0}').coins
  try {
    for(const player of [a,b])arena.join('sql',player.user,start-1)
    const beforeA=wallet(a.user),beforeB=wallet(b.user)
    const key=correct(store),body={matchId:String(start),index:0,choice:key}
    const pending=arena.answer('sql',a.user,body,start+1000)
    assert.equal(pending.phase,'question');assert.equal(wallet(a.user),beforeA);assert.equal(pending.reward.earned,0)
    assert.throws(()=>arena.answer('sql',a.user,body,start+1100),/đã chốt/)
    assert.throws(()=>arena.answer('sql',c.user,body,start+1200),/Vui lòng vào phòng/)
    const wrong=arena.answer('sql',b.user,{...body,choice:(key+1)%4},start+2000)
    assert.equal(wrong.reward.roundEarned,0);assert.equal(wallet(b.user),beforeB)
    const reveal=arena.view('sql',a.user.id,start+2001)
    assert.deepEqual(reveal.reward,{perCorrect:3,earned:3,roundEarned:3})
    assert.equal(wallet(a.user),beforeA+3)
    const event=`arena:sql:${start}:0`
    assert.equal(store.db.prepare('SELECT amount FROM garden_coin_events WHERE user_id=? AND event=?').get(a.user.id,event).amount,3)
    assert.ok(JSON.parse(store.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(a.user.id).state).history.some(entry=>entry.event===event&&entry.label.includes(`+${formatDua(3)} DUA`)))
    for(let i=0;i<3;i++){arena.join('sql',a.user,start+2002);createArena(store.db).view('sql',a.user.id,start+2002)}
    assert.equal(wallet(a.user),beforeA+3)
    assert.equal(arena.view('sql',a.user.id,start+90000).reward.earned,3)
    assert.equal(wallet(a.user),beforeA+3)
  } finally {store.close()}
})

test('a wallet write failure rolls back every payout and the reveal, and the next snapshot retries safely', () => {
  const {store,arena,a,b}=fixture()
  const balance=user=>JSON.parse(store.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(user.id).state).coins
  try {
    for(const player of [a,b]){store.garden(player.user.id);arena.join('sql',player.user,start-1)}
    const beforeA=balance(a.user),beforeB=balance(b.user)
    const body={matchId:String(start),index:0,choice:correct(store)}
    arena.answer('sql',a.user,body,start+1000)
    store.db.exec("CREATE TRIGGER fail_arena_credit BEFORE INSERT ON garden_coin_events WHEN NEW.event LIKE 'arena:%' AND NEW.user_id=(SELECT id FROM users WHERE email='bob@example.test') BEGIN SELECT RAISE(ABORT,'simulated credit failure'); END")
    assert.throws(()=>arena.answer('sql',b.user,body,start+2000),/simulated credit failure/)
    assert.equal(balance(a.user),beforeA);assert.equal(balance(b.user),beforeB)
    assert.equal(store.db.prepare('SELECT reveal_at FROM arena_rounds WHERE room_id=? AND match_id=? AND question_index=0').get('sql',String(start)).reveal_at,null)
    assert.equal(store.db.prepare("SELECT COUNT(*) AS n FROM garden_rewards WHERE event LIKE 'arena:%'").get().n,0)
    store.db.exec('DROP TRIGGER fail_arena_credit')
    const recovered=createArena(store.db).view('sql',a.user.id,start+2001)
    assert.equal(recovered.phase,'reveal');assert.equal(recovered.reward.earned,3)
    assert.equal(balance(a.user),beforeA+3);assert.equal(balance(b.user),beforeB+3)
    arena.view('sql',b.user.id,start+2002)
    assert.equal(balance(b.user),beforeB+3)
  } finally {store.close()}
})

test('a perfect five-question private match credits fifteen DUA and durable receipts survive Arena cleanup', async () => {
  const {store,arena,a,b}=fixture()
  try {
    const before=store.garden(a.user.id)
    const friend=arena.createFriend('python',a.user,start-100000),id=friend.room.id
    startHosted(store,arena,id,a,b)
    let time=start
    for(let index=0;index<5;index++){
      arena.answer(id,b.user,{matchId:String(start),index,choice:(correct(store,id,index)+1)%4},time+100)
      if(index===3)present(store,id,time)
      const reveal=arena.answer(id,a.user,{matchId:String(start),index,choice:correct(store,id,index)},time+100)
      assert.equal(reveal.reward.earned,(index+1)*3);time+=10100
    }
    const result=arena.view(id,a.user.id,time)
    assert.equal(result.phase,'results');assert.equal(result.room.questionCount,5);assert.equal(result.reward.earned,15)
    assert.equal(result.nextStartsAt,0)
    const after=JSON.parse(store.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(a.user.id).state)
    assert.equal(after.coins,before.coins+15);assert.equal(after.xp,before.xp)
    assert.deepEqual(after.plots,before.plots);assert.deepEqual(after.seeds,before.seeds)
    arena.lobby(start+8*86400000)
    const {creditGardenCoins}=await import('./garden.mjs')
    assert.equal(creditGardenCoins(store.db,a.user.id,{event:`arena:${id}:${start}:0`,amount:3,label:'retry'},time),false)
    assert.equal(JSON.parse(store.db.prepare('SELECT state FROM gardens WHERE user_id=?').get(a.user.id).state).coins,after.coins)
    assert.equal(store.db.prepare("SELECT SUM(amount) AS n FROM garden_coin_events WHERE user_id=? AND event LIKE 'arena:%'").get(a.user.id).n,15)
  } finally {store.close()}
})

test('random rooms require another present player and never choose private, stale, left or disabled users',()=>{
 const {store,arena,a,b,c}=fixture(),none=/Hiện không có phòng nào phù hợp với bạn!/
 try{
  assert.throws(()=>arena.joinRandom(a.user,start-1000),none)
  arena.join('math',a.user,start-1000)
  assert.throws(()=>arena.joinRandom(a.user,start-900),none)
  arena.createFriend('python',b.user,start-1000)
  assert.throws(()=>arena.joinRandom(a.user,start-800),none)
  arena.join('sql',b.user,start-1000)
  assert.equal(arena.joinRandom(a.user,start-700).room.id,'sql')
  arena.leave('sql',b.user)
  assert.throws(()=>arena.joinRandom(a.user,start-600),none)
  arena.join('excel',c.user,start-500)
  store.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(c.user.id)
  assert.throws(()=>arena.joinRandom(a.user,start-400),none)
  store.db.prepare('UPDATE users SET disabled=0 WHERE id=?').run(c.user.id)
  assert.throws(()=>arena.joinRandom(a.user,start+31000),none)
  arena.view('excel',c.user.id,start+31001)
  assert.equal(arena.joinRandom(a.user,start+31002).room.id,'excel')
 }finally{store.close()}
})
test('random room selection excludes full rooms and rooms displaying results',()=>{
 const {store,arena,a,b}=fixture(),none=/Hiện không có phòng nào phù hợp với bạn!/
 try{
  arena.join('sql',b.user,start-1000)
  for(let i=0;i<199;i++){
   const u=store.signIn({sub:`full-${i}`,email:`full-${i}@example.test`,email_verified:true},86400000).user
   store.db.prepare('INSERT INTO arena_members VALUES(?,?,?,1)').run(String(start),'sql',u.id)
  }
  assert.throws(()=>arena.joinRandom(a.user,start-999),none)
  arena.join('python',b.user,start-900)
  assert.equal(arena.joinRandom(a.user,start-899).room.id,'python')
  arena.view('python',b.user.id,start+125000)
  assert.throws(()=>arena.joinRandom(a.user,start+125000),none)
 }finally{store.close()}
})

test('random join API enforces session and origin, and returns the exact empty-room message',async()=>{
 const {store,a,b,c}=fixture(),arena=createArena(store.db,{now:()=>start-1000,firstStartsAt:start})
 store.setRole(a.user.email,'admin');store.setRole(b.user.email,'admin')
 const server=createAuthServer({origin:'http://localhost',store,provider:{},arena})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base=`http://127.0.0.1:${server.address().port}`,headers={origin:'http://localhost',cookie:`datalab_session=${a.sessionToken}`,'content-type':'application/json'}
 const post=(path,custom=headers)=>fetch(base+'/api/arena/'+path,{method:'POST',headers:custom,body:'{}'})
 try{
  assert.equal((await post('random/join',{})).status,401)
  assert.equal((await post('random/join',{...headers,cookie:`datalab_session=${c.sessionToken}`})).status,404)
  assert.equal((await post('random/join',{...headers,origin:'https://example.invalid'})).status,403)
  const empty=await post('random/join');assert.equal(empty.status,404);assert.equal((await empty.json()).error,'Hiện không có phòng nào phù hợp với bạn!')
  const time=start-1000;arena.join('sql',b.user,time)
  const joined=await post('random/join');assert.equal(joined.status,200);assert.equal((await joined.json()).room.id,'sql')
  assert.equal((await post('sql/leave')).status,200)
  assert.equal(store.db.prepare('SELECT COUNT(*) AS n FROM arena_presence WHERE user_id=?').get(a.user.id).n,0)
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));store.close()}
})

test('room chat survives match transitions, stays out of SQLite and resets on server restart',()=>{
 const {store,arena,a,b}=fixture()
 try{
  const before=store.db.prepare('SELECT total_changes() AS n').get().n
  const sent=arena.chat('sql',a.user,{text:'Chào cả phòng'},start-1000)
  assert.equal(sent.messages[0].name,a.user.name)
  assert.equal(store.db.prepare('SELECT total_changes() AS n').get().n,before)
  assert.equal(arena.view('sql',b.user.id,start).chat[0].text,'Chào cả phòng')
  assert.equal(arena.view('sql',b.user.id,start+145000).chat.length,1)
  assert.equal(arena.view('python',b.user.id,start).chat.length,0)
  assert.throws(()=>arena.chat('missing',a.user,{text:'oops'},start),{status:404})
  assert.deepEqual(createArena(store.db).view('sql',a.user.id,start+145000).chat,[])
 }finally{store.close()}
})

test('chat API checks session, Arena access, origin and input and uses the authenticated sender',async()=>{
 const {store,arena,a}=fixture()
 store.setRole(a.user.email,'admin')
 const server=createAuthServer({origin:'http://localhost',store,provider:{},arena})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const endpoint=`http://127.0.0.1:${server.address().port}/api/arena/sql/chat`
 const headers={origin:'http://localhost',cookie:`datalab_session=${a.sessionToken}`,'content-type':'application/json'}
 try{
  assert.equal((await fetch(endpoint,{method:'POST',headers:{origin:'http://localhost'},body:'{}'})).status,401)
  assert.equal((await fetch(endpoint,{method:'POST',headers:{...headers,origin:'http://wrong.test'},body:'{}'})).status,403)
  assert.equal((await fetch(endpoint,{method:'POST',headers,body:JSON.stringify({text:' '.repeat(5)})})).status,400)
  const response=await fetch(endpoint,{method:'POST',headers,body:JSON.stringify({text:'Xin chào',name:'Forged',userId:'someone-else'})})
  assert.equal(response.status,200)
  const data=await response.json();assert.equal(data.messages[0].name,a.user.name);assert.equal(data.messages[0].isYou,true)
  assert.equal((await fetch(endpoint,{method:'POST',headers,body:JSON.stringify({text:'spam'})})).status,429)
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));store.close()}
})

test('lobby room activity counts present users independently of historical match registration',()=>{
 const {store,arena,a,b}=fixture()
 try{
  arena.join('sql',a.user,start-1);arena.join('sql',b.user,start-1)
  arena.join('strategy',a.user,start-1)
  const room=(id,time)=>arena.lobby(time).rooms.find(room=>room.id===id)
  assert.equal(room('sql',start).activeCount,2)
  assert.equal(room('strategy',start).activeCount,1)
  arena.leave('sql',b.user)
  assert.equal(room('sql',start).activeCount,1)
  assert.equal(room('sql',start).count,2)
  store.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(a.user.id)
  assert.equal(room('sql',start).activeCount,0)
  assert.equal(room('strategy',start+31000).activeCount,0)
 }finally{store.close()}
})

test('waiting review includes only own answers from a completed previous match in the same room',()=>{
 const {store,arena,a,b,c}=fixture()
 try{
  for(const user of [a,b])arena.join('sql',user.user,start-1)
  let time=start
  for(let index=0;index<5;index++){
   arena.view('sql',a.user.id,time)
   const answer=correct(store,'sql',index)
   if(index===0||index===2)arena.answer('sql',a.user,{matchId:String(start),index,choice:index===2?(answer+1)%4:answer},time+1000)
   const next=arena.answer('sql',b.user,{matchId:String(start),index,choice:answer},time+2000)
   assert.equal(next.previousReview,undefined)
   time=next.phase==='reveal'?next.endsAt:time+25000
  }
  assert.equal(arena.view('sql',a.user.id,time).phase,'results')
  const waiting=arena.view('sql',a.user.id,time+20000)
  assert.equal(waiting.phase,'waiting')
  assert.deepEqual(waiting.previousReview.questions.map(q=>q.questionIndex),[0,2])
  assert.equal(waiting.previousReview.questions[0].choice,waiting.previousReview.questions[0].answer)
  assert.notEqual(waiting.previousReview.questions[1].choice,waiting.previousReview.questions[1].answer)
  assert.ok(waiting.previousReview.questions.every(q=>q.text&&q.options.length===4&&q.explanation))
  assert.equal(arena.view('sql',b.user.id,time+20000).previousReview.questions.length,5)
  assert.equal(arena.view('sql',c.user.id,time+20000).previousReview,null)
  assert.equal(arena.view('python',a.user.id,time+20000).previousReview??null,null)
  assert.deepEqual(createArena(store.db).view('sql',a.user.id,time+20000).previousReview,waiting.previousReview)
  const playing=arena.view('sql',a.user.id,waiting.startsAt)
  assert.equal(playing.previousReview,undefined)
  assert.equal(playing.question.answer,undefined)
 }finally{store.close()}
})

test('private question sets persist, validate ownership and power public or invite-only rooms without rewards',()=>{
 const {store,arena,a,b}=fixture()
 try{
  const body={title:'Bộ riêng',questions:Array.from({length:6},(_,i)=>({text:`Câu riêng ${i}`,options:['A','B','C','D'],answer:i%4,explanation:'Giải thích riêng'}))}
  assert.throws(()=>arena.saveQuestionSet(a.user,{...body,questions:body.questions.slice(0,4)},start),/5 đến 50/)
  assert.throws(()=>arena.saveQuestionSet(a.user,{...body,questions:body.questions.map(q=>({...q,answer:4}))},start),/đáp án đúng/)
  const set=arena.saveQuestionSet(a.user,body,start)
  assert.equal(arena.questionSets(a.user).sets[0].id,set.id)
  assert.equal(arena.questionSets(b.user).sets.length,0)
  assert.throws(()=>arena.createCustom({setId:set.id},b.user,start),/Không tìm thấy/)
  const privateRoom=arena.createCustom({setId:set.id},a.user,start)
  assert.equal(privateRoom.room.private,true)
  assert.equal(arena.lobby(start,b.user.id).communityRooms.length,0)
  const state=arena.createCustom({setId:set.id,visibility:'public'},a.user,start)
  assert.equal(state.room.private,false)
  assert.equal(state.room.custom,true)
  assert.equal(state.reward.perCorrect,0)
  assert.equal(arena.lobby(start,b.user.id).communityRooms.length,1)
  assert.equal(JSON.stringify(arena.lobby(start,b.user.id).communityRooms).includes('options'),false)
  assert.equal(arena.joinRandom(b.user,start).room.id,state.room.id)
  const rebuilt=createArena(store.db),playing=rebuilt.start(state.room.id,a.user,{matchId:state.matchId},start+1)
  assert.match(playing.question.text,/Câu riêng/)
  assert.equal(playing.question.answer,undefined)
  const answer=store.db.prepare('SELECT answer FROM arena_match_questions WHERE room_id=? AND match_id=? AND question_index=0').get(state.room.id,playing.matchId).answer
  rebuilt.answer(state.room.id,a.user,{matchId:playing.matchId,index:0,choice:answer},playing.startsAt+100)
  const revealed=rebuilt.answer(state.room.id,b.user,{matchId:playing.matchId,index:0,choice:answer},playing.startsAt+200)
  assert.equal(revealed.phase,'reveal')
  assert.equal(revealed.reward.earned,0)
  assert.equal(revealed.me.score,1)
  assert.equal(arena.lobby(playing.startsAt+300,a.user.id).leaderboard.entries.length,0)
  assert.equal(store.db.prepare('SELECT COUNT(*) AS n FROM garden_coin_events WHERE event LIKE ?').get(`arena:${state.room.id}:%`).n,0)
 }finally{store.close()}
})

test('hosted system-source rooms expose public rooms, hide private rooms and wait indefinitely for their host',()=>{
 const {store,arena,a,b}=fixture()
 try{
  const privateRoom=arena.createFriend('sql',a.user,start,'private'),publicRoom=arena.createFriend('python',a.user,start,'public')
  assert.equal(privateRoom.room.private,true);assert.equal(publicRoom.room.private,false)
  assert.equal(privateRoom.room.isOwner,true);assert.equal(privateRoom.room.canStart,false)
  assert.deepEqual(arena.lobby(start,b.user.id).communityRooms.map(r=>r.id),[publicRoom.room.id])
  assert.equal(arena.joinRandom(b.user,start).room.id,publicRoom.room.id)
  for(const room of [privateRoom,publicRoom])present(store,room.room.id,start+3600000)
  for(const room of [privateRoom,publicRoom]){
   const waiting=createArena(store.db).view(room.room.id,a.user.id,start+3600000)
   assert.equal(waiting.phase,'waiting');assert.equal(waiting.manualStart,true);assert.equal(waiting.question,null)
  }
  assert.equal(arena.view('sql',a.user.id,start+1).phase,'question')
 }finally{store.close()}
})

test('only host configures and starts with two present players, including after a complete match',()=>{
 const {store,arena,a,b,c}=fixture()
 try{
  const room=arena.createFriend('sql',a.user,start),id=room.room.id,body={matchId:room.matchId}
  assert.throws(()=>arena.start(id,a.user,body,start+1),/tối thiểu 2/)
  arena.join(id,b.user,start+1)
  assert.throws(()=>arena.start(id,b.user,body,start+2),/Chỉ chủ phòng/)
  assert.throws(()=>arena.configure(id,b.user,{...body,topicId:'python'},start+2),/Chỉ chủ phòng/)
  const bank=arena.saveQuestionSet(c.user,{title:'Không thuộc chủ phòng',questions:Array.from({length:5},()=>({text:'Q',options:['A','B','C','D'],answer:0}))},start)
  assert.throws(()=>arena.configure(id,a.user,{...body,setId:bank.id},start+2),/Không tìm thấy/)
  store.db.prepare('UPDATE arena_presence SET last_seen_at=? WHERE room_id=? AND user_id=?').run(start+30000,id,a.user.id)
  assert.equal(arena.view(id,a.user.id,start+31002).room.canStart,false)
  assert.throws(()=>arena.start(id,a.user,body,start+31002),/tối thiểu 2/)
  arena.join(id,b.user,start+31003)
  arena.leave(id,b.user,start+31003)
  assert.throws(()=>arena.start(id,a.user,body,start+31004),/tối thiểu 2/)
  arena.join(id,b.user,start+31005)
  const configured=arena.configure(id,a.user,{...body,topicId:'python'},start+31006)
  assert.equal(configured.room.selectedSource,'python');assert.equal(arena.view(id,b.user.id,start+31006).room.topicId,'python')
  const at=start+31007,playing=createArena(store.db).start(id,a.user,body,at)
  assert.equal(playing.phase,'question');assert.equal(playing.room.count,2)
  assert.throws(()=>arena.start(id,a.user,body,at+1),/chưa sẵn sàng/)
  assert.throws(()=>arena.configure(id,a.user,{matchId:playing.matchId,topicId:'sql'},at+1),/đang chờ/)
  present(store,id,at+125000)
  const results=arena.view(id,a.user.id,at+125000)
  assert.equal(results.phase,'results')
  const waiting=createArena(store.db).view(id,a.user.id,at+145000)
  assert.equal(waiting.phase,'waiting');assert.equal(waiting.manualStart,true);assert.equal(waiting.room.canStart,false)
  assert.throws(()=>arena.start(id,a.user,{matchId:waiting.matchId},at+145001),/Vui lòng vào phòng/)
  arena.join(id,a.user,at+145002);arena.join(id,b.user,at+145002)
  const next=arena.start(id,a.user,{matchId:waiting.matchId},at+145003)
  assert.equal(next.phase,'question');assert.notEqual(next.matchId,playing.matchId)
 }finally{store.close()}
})

test('upgrading legacy hosted rooms pauses scheduled waits and preserves matches already in progress',()=>{
 const {store,arena,a,b}=fixture()
 try{
  const waiting=arena.createFriend('sql',a.user,start),active=arena.createFriend('python',a.user,start)
  startHosted(store,arena,active.room.id,a,b,start+1)
  store.db.prepare('DELETE FROM arena_room_controls WHERE room_id IN (?,?)').run(waiting.room.id,active.room.id)
  const upgraded=createArena(store.db,{now:()=>start+2})
  assert.equal(upgraded.view(active.room.id,a.user.id,start+3).phase,'question')
  present(store,active.room.id,start+145001);present(store,waiting.room.id,start+145001)
  assert.equal(upgraded.view(active.room.id,a.user.id,start+145001).phase,'waiting')
  assert.equal(upgraded.view(active.room.id,a.user.id,start+145001).manualStart,true)
  present(store,active.room.id,start+200000);present(store,waiting.room.id,start+200000)
  assert.equal(upgraded.view(waiting.room.id,a.user.id,start+200000).phase,'waiting')
 }finally{store.close()}
})

test('room names persist independently from question sets and empty hosted rooms are deleted',()=>{
 const {store,arena,a,b}=fixture()
 try{
  for(const visibility of ['public','private']){
   const room=arena.createFriend('sql',a.user,start,visibility,'  Tối học cùng Dứa  '),id=room.room.id
   assert.equal(room.room.title,'Tối học cùng Dứa');assert.notEqual(room.room.questionSetTitle,room.room.title)
   const changed=arena.configure(id,a.user,{matchId:room.matchId,topicId:'python'},start+1)
   assert.equal(changed.room.title,room.room.title);assert.equal(changed.room.questionSetTitle,'Python')
   arena.join(id,b.user,start+2)
   assert.equal(createArena(store.db).view(id,b.user.id,start+3).room.title,room.room.title)
   assert.equal(arena.leave(id,a.user,start+4).deleted,false)
   arena.view(id,a.user.id,start+5)
   assert.equal(store.db.prepare('SELECT COUNT(*) AS n FROM arena_presence WHERE room_id=?').get(id).n,1)
   assert.equal(arena.leave(id,b.user,start+6).deleted,true)
   for(const table of ['arena_presence','arena_answers','arena_rounds','arena_members','arena_match_questions','arena_matches','arena_room_controls'])assert.equal(store.db.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE room_id=?`).get(id).n,0)
   assert.throws(()=>arena.join(id,a.user,start+7),/Không tìm thấy phòng/)
   assert.equal(arena.leave(id,a.user,start+8).deleted,true)
  }
  assert.throws(()=>arena.createFriend('sql',a.user,start,'public','  '),/Tên phòng/)
  assert.throws(()=>arena.createFriend('sql',a.user,start,'public','A'.repeat(81)),/Tên phòng/)
  arena.join('sql',a.user,start+9);arena.leave('sql',a.user,start+10)
  assert.equal(arena.lobby(start+11).rooms.length,8)
 }finally{store.close()}
})

test('refresh reconnects before expiry, offline empty rooms expire, saved question sets remain reusable',()=>{
 const {store,arena,a}=fixture()
 try{
  const set=arena.saveQuestionSet(a.user,{title:'Ngân hàng riêng',questions:Array.from({length:5},()=>({text:'Q',options:['A','B','C','D'],answer:0}))},start)
  const room=arena.createCustom({setId:set.id,visibility:'public',name:'Phòng ôn thi'},a.user,start),id=room.room.id
  const refreshed=arena.join(id,a.user,start+29000)
  assert.equal(refreshed.room.title,'Phòng ôn thi')
  assert.equal(arena.cleanupRooms(start+58000).deleted,0)
  assert.equal(arena.cleanupRooms(start+59001).deleted,1)
  assert.equal(store.db.prepare('SELECT COUNT(*) AS n FROM arena_custom_rooms WHERE id=?').get(id).n,0)
  assert.equal(arena.questionSets(a.user).sets[0].id,set.id)
  assert.throws(()=>arena.view(id,a.user.id,start+59002),/Không tìm thấy phòng/)
  assert.equal(arena.lobby(start+59002,a.user.id).communityRooms.length,0)
  const next=arena.createCustom({setId:set.id,name:'Lần ôn tiếp theo'},a.user,start+59003)
  assert.notEqual(next.room.id,id);assert.equal(next.room.title,'Lần ôn tiếp theo')
 }finally{store.close()}
})

test('background cleanup deletes disconnected rooms without a lobby request',async()=>{
 const {store,a}=fixture();let now=Date.now()
 const arena=createArena(store.db,{now:()=>now}),server=createAuthServer({origin:'http://localhost',store,provider:{},arena})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 try{
  const room=arena.createFriend('sql',a.user,now,'private','Phòng tạm')
  now+=31001
  await new Promise(resolve=>setTimeout(resolve,5500))
  assert.equal(store.db.prepare('SELECT COUNT(*) AS n FROM arena_friend_rooms WHERE id=?').get(room.room.id).n,0)
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));store.close()}
})
