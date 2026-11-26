import {createDailySnapshots,dailyMovement,createRankingAudience} from './daily-rankings.mjs'
import {formatDua} from '../src/duaCurrency.mjs'
import {createHostedRooms} from './arena-hosted-rooms.mjs'
import {createArenaQuestionSets} from './arena-question-sets.mjs'
import {createArenaChat} from './arena-chat.mjs'
import { randomBytes, randomInt } from 'node:crypto'
import { readFileSync } from 'node:fs'
import {creditGardenCoins} from './garden.mjs'
const catalog = JSON.parse(readFileSync(new URL('./arena-catalog.json', import.meta.url), 'utf8'))
const timing = JSON.parse(readFileSync(new URL('./arena-timing.json',import.meta.url),'utf8'))
const {waitingMs:waiting,answerMs:answerTime,revealMs:revealTime,resultsMs:resultsTime,questionCount,coinsPerCorrect}=timing
const roundTime=answerTime+revealTime, idleCycle=questionCount*roundTime+waiting
const answerKeySql = `CASE a.room_id ${catalog.map(room => `WHEN '${room.id}' THEN CASE a.question_index ${room.questions.map((q,index) => `WHEN ${index} THEN ${q.answer}`).join(' ')} END`).join(' ')} END`
const fail = (code, message) => { throw Object.assign(new Error(message), { status: code }) }

export function createArena(db, { now: currentTime = Date.now, firstStartsAt } = {}) {
  const chat=createArenaChat()
  db.exec(`CREATE TABLE IF NOT EXISTS arena_members (
    match_id TEXT NOT NULL, room_id TEXT NOT NULL, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    eligible INTEGER NOT NULL, PRIMARY KEY(match_id,room_id,user_id)
  );
  CREATE TABLE IF NOT EXISTS arena_answers (
    match_id TEXT NOT NULL, room_id TEXT NOT NULL, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    question_index INTEGER NOT NULL, choice INTEGER NOT NULL, answered_at INTEGER NOT NULL,
    PRIMARY KEY(match_id,room_id,user_id,question_index)
  );`)
  db.exec(`CREATE TABLE IF NOT EXISTS arena_matches (
    room_id TEXT PRIMARY KEY, starts_at INTEGER NOT NULL, finished_at INTEGER
  );
  CREATE TABLE IF NOT EXISTS arena_rounds (
    match_id TEXT NOT NULL, room_id TEXT NOT NULL, question_index INTEGER NOT NULL,
    starts_at INTEGER NOT NULL, reveal_at INTEGER, everyone_answered INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY(match_id,room_id,question_index)
  );`)
  db.exec('CREATE INDEX IF NOT EXISTS arena_rounds_revealed ON arena_rounds(reveal_at); CREATE INDEX IF NOT EXISTS arena_answers_player_room ON arena_answers(user_id,room_id,match_id)')
  db.exec(`CREATE TABLE IF NOT EXISTS arena_friend_rooms (id TEXT PRIMARY KEY, topic_id TEXT NOT NULL, owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, created_at INTEGER NOT NULL)` )
  db.exec(`CREATE TABLE IF NOT EXISTS arena_match_questions (
    match_id TEXT NOT NULL, room_id TEXT NOT NULL, question_index INTEGER NOT NULL,
    topic_id TEXT NOT NULL, catalog_index INTEGER NOT NULL, answer INTEGER NOT NULL, question_json TEXT NOT NULL, counted INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY(match_id,room_id,question_index)
  );`)
  if (!db.prepare('PRAGMA table_info(arena_match_questions)').all().some(column=>column.name==='counted')) db.exec('ALTER TABLE arena_match_questions ADD COLUMN counted INTEGER NOT NULL DEFAULT 0')
  db.exec(`CREATE INDEX IF NOT EXISTS arena_question_usage ON arena_match_questions(topic_id,catalog_index);
    CREATE TABLE IF NOT EXISTS arena_participants (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,last_joined_at INTEGER NOT NULL);
    INSERT OR IGNORE INTO arena_participants SELECT user_id,MAX(CAST(match_id AS INTEGER)) FROM arena_members GROUP BY user_id;`)
  const questionSets=createArenaQuestionSets(db),hosted=createHostedRooms(db,currentTime())
  function questionsFor(room, matchId) {
    let saved = db.prepare('SELECT question_json FROM arena_match_questions WHERE match_id=? AND room_id=? ORDER BY question_index').all(matchId,room.id)
    if (!saved.length) {
      const topicId=room.topicId ?? room.id
      const usage = new Map(db.prepare('SELECT catalog_index,COUNT(*) AS n,MAX(CAST(match_id AS INTEGER)) AS last FROM arena_match_questions WHERE topic_id=? AND counted=1 GROUP BY catalog_index').all(topicId).map(row=>[row.catalog_index,row]))
      const candidates=room.questions.map((question,index)=>({question,index,used:usage.get(index)?.n ?? 0,last:usage.get(index)?.last ?? 0}))
      // Shuffle first to randomize ties without an inconsistent sort comparator.
      for(let i=candidates.length-1;i>0;i--) {const j=randomInt(i+1);[candidates[i],candidates[j]]=[candidates[j],candidates[i]]}
      candidates.sort((a,b)=>a.used-b.used || a.last-b.last)
      const selected=candidates.slice(0,questionCount)
      const insert=db.prepare('INSERT INTO arena_match_questions(match_id,room_id,question_index,topic_id,catalog_index,answer,question_json) VALUES(?,?,?,?,?,?,?)')
      db.exec('SAVEPOINT arena_draw')
      try {
        for(const [index,item] of selected.entries()) insert.run(matchId,room.id,index,topicId,item.index,item.question.answer,JSON.stringify(item.question))
        db.exec('RELEASE arena_draw')
      } catch (error) {
        db.exec('ROLLBACK TO arena_draw'); db.exec('RELEASE arena_draw'); throw error
      }
      saved=selected.map(item=>({question_json:JSON.stringify(item.question)}))
    }
    // Idle lobby clocks reserve a draw but do not consume unseen questions.
    db.prepare(`UPDATE arena_match_questions SET counted=1 WHERE match_id=? AND room_id=? AND counted=0
      AND EXISTS (SELECT 1 FROM arena_members m WHERE m.match_id=? AND m.room_id=? AND m.eligible=1)`).run(matchId,room.id,matchId,room.id)
    return saved.map(row=>JSON.parse(row.question_json))
  }
  function rewardRound(roomId,matchId,index,at) {
    if(questionSets.room(roomId))return
    const correct=db.prepare(`SELECT a.user_id AS userId FROM arena_answers a
      JOIN arena_match_questions q ON q.match_id=a.match_id AND q.room_id=a.room_id AND q.question_index=a.question_index
      JOIN arena_members m ON m.match_id=a.match_id AND m.room_id=a.room_id AND m.user_id=a.user_id
      JOIN users u ON u.id=a.user_id
      WHERE a.room_id=? AND a.match_id=? AND a.question_index=? AND a.choice=q.answer AND m.eligible=1 AND u.disabled=0`).all(roomId,matchId,index)
    for(const player of correct)creditGardenCoins(db,player.userId,{event:`arena:${roomId}:${matchId}:${index}`,amount:coinsPerCorrect,label:`Arena · Trả lời đúng câu ${index+1} · +${formatDua(coinsPerCorrect)} DUA`},at)
  }
  db.exec(`CREATE TABLE IF NOT EXISTS arena_presence (room_id TEXT NOT NULL,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,last_seen_at INTEGER NOT NULL,PRIMARY KEY(room_id,user_id))`)
  function touch(roomId,userId,now){if(userId)db.prepare('UPDATE arena_presence SET last_seen_at=? WHERE room_id=? AND user_id=? AND last_seen_at<?').run(now,roomId,userId,now-5000)}
  function hasPeople(roomId,now){return db.prepare('SELECT 1 FROM arena_presence p JOIN users u ON u.id=p.user_id WHERE p.room_id=? AND p.last_seen_at>=? AND u.disabled=0 LIMIT 1').get(roomId,now-30000)}
  function removeRoom(roomId){
    if(!hosted.get(roomId))return false
    db.exec('SAVEPOINT arena_remove_room')
    try{
      for(const table of ['arena_presence','arena_answers','arena_rounds','arena_members','arena_match_questions','arena_matches'])db.prepare(`DELETE FROM ${table} WHERE room_id=?`).run(roomId)
      db.prepare('DELETE FROM arena_friend_rooms WHERE id=?').run(roomId)
      db.exec('RELEASE arena_remove_room')
    }catch(error){db.exec('ROLLBACK TO arena_remove_room');db.exec('RELEASE arena_remove_room');throw error}
    chat.forget(roomId);return true
  }
  function sweepRooms(now){
    const empty=db.prepare(`SELECT f.id FROM arena_friend_rooms f WHERE f.created_at<=? AND NOT EXISTS(SELECT 1 FROM arena_presence p JOIN users u ON u.id=p.user_id WHERE p.room_id=f.id AND p.last_seen_at>=? AND u.disabled=0)`).all(now-30000,now-30000)
    for(const {id}of empty)removeRoom(id)
    return empty.length
  }
  const dailySnapshots=createDailySnapshots(db),rankingAudience=createRankingAudience(db)
  let cleanedAt = 0
  function clean(now) {
    if (now - cleanedAt < 3600000) return
    cleanedAt = now
    const cutoff = String(now - 7 * 86400000)
    db.prepare('DELETE FROM arena_answers WHERE CAST(match_id AS INTEGER) < CAST(? AS INTEGER)').run(cutoff)
    db.prepare('DELETE FROM arena_rounds WHERE CAST(match_id AS INTEGER) < CAST(? AS INTEGER)').run(cutoff)
    db.prepare('DELETE FROM arena_members WHERE CAST(match_id AS INTEGER) < CAST(? AS INTEGER)').run(cutoff)
  }
  function roomFor(id) {
    const topic = catalog.find(room => room.id === id)
    if (topic) return topic
    const friend = db.prepare('SELECT f.topic_id,u.name AS ownerName FROM arena_friend_rooms f JOIN users u ON u.id=f.owner_id WHERE f.id=?').get(id)
    const control=hosted.get(id),details=friend?{hosted:true,private:!control?.public,ownerName:friend.ownerName,...(control?.name?{title:control.name}:{})}:{}
    const custom=questionSets.room(id)
    if(custom)return {...custom,questionSetTitle:custom.title,...details}
    const source = friend && catalog.find(room => room.id === friend.topic_id)
    return source ? {...source,id,topicId:source.id,questionSetTitle:source.title,...details} : fail(404, 'Không tìm thấy phòng. Vui lòng kiểm tra lại liên kết mời.')
  }
  function previousReview(roomId,userId,clock){
    if(!userId||clock.phase!=='waiting')return null
    // Only a completed earlier match in this room, and only this player's submitted answers.
    const previous=db.prepare(`SELECT a.match_id AS matchId FROM arena_answers a
      JOIN arena_rounds last ON last.room_id=a.room_id AND last.match_id=a.match_id AND last.question_index=?
      JOIN arena_members m ON m.room_id=a.room_id AND m.match_id=a.match_id AND m.user_id=a.user_id
      WHERE a.room_id=? AND a.user_id=? AND m.eligible=1 AND CAST(a.match_id AS INTEGER)<?
      AND CAST(a.match_id AS INTEGER)>=? AND last.reveal_at IS NOT NULL AND last.reveal_at+?<=?
      ORDER BY CAST(a.match_id AS INTEGER) DESC LIMIT 1`).get(questionCount-1,roomId,userId,clock.startsAt,clock.serverTime-7*86400000,revealTime,clock.serverTime)
    if(!previous)return null
    const questions=db.prepare(`SELECT a.question_index AS questionIndex,a.choice,q.answer,q.question_json AS content
      FROM arena_answers a JOIN arena_match_questions q ON q.room_id=a.room_id AND q.match_id=a.match_id AND q.question_index=a.question_index
      WHERE a.room_id=? AND a.match_id=? AND a.user_id=? ORDER BY a.question_index`).all(roomId,previous.matchId,userId).map(({content,...answer})=>{
        const question=JSON.parse(content)
        return {...answer,text:question.text,options:question.options,explanation:question.explanation}
      })
    return {matchId:previous.matchId,questions}
  }
  function member(roomId, userId, matchId) {
    return userId ? db.prepare('SELECT eligible FROM arena_members WHERE match_id=? AND room_id=? AND user_id=?').get(matchId, roomId, userId) : null
  }
  function clockFor(roomId, now) {
    let match = db.prepare('SELECT starts_at AS startsAt,finished_at AS finishedAt FROM arena_matches WHERE room_id=?').get(roomId)
    if (!match) {
      // Preserve an existing scheduled match when upgrading from the original scheduler.
      const old = db.prepare('SELECT MAX(CAST(match_id AS INTEGER)) AS startsAt FROM arena_members WHERE room_id=?').get(roomId).startsAt
      const startsAt = firstStartsAt ?? (old != null && old >= now - questionCount*roundTime-resultsTime && old <= now + waiting ? old : now + waiting)
      db.prepare('INSERT INTO arena_matches(room_id,starts_at) VALUES(?,?)').run(roomId,startsAt)
      match = {startsAt,finishedAt:null}
    }
    const control=hosted.get(roomId)
    if(control&&!control.started)return {matchId:String(match.startsAt),startsAt:match.startsAt,serverTime:now,index:0,nextStartsAt:0,endsAt:0,phase:'waiting',manualStart:true}
    for (;;) {
      const startsAt = match.startsAt, matchId = String(startsAt)
      const base = {matchId,startsAt,serverTime:now,index:0,nextStartsAt:startsAt,...(control?{manualStart:true}:{})}
      if (now < startsAt) return {...base,phase:'waiting',endsAt:startsAt}
      if (match.finishedAt != null) {
        const nextStartsAt = match.finishedAt + waiting
        if (now < match.finishedAt + resultsTime) return {...base,phase:'results',index:questionCount-1,endsAt:match.finishedAt+resultsTime,nextStartsAt:control?0:nextStartsAt}
        if(control){
          const next=match.finishedAt+resultsTime
          db.prepare('UPDATE arena_matches SET starts_at=?,finished_at=NULL WHERE room_id=?').run(next,roomId)
          db.prepare('UPDATE arena_room_controls SET started=0 WHERE room_id=?').run(roomId)
          return clockFor(roomId,now)
        }
        let next = nextStartsAt
        // Empty rooms use the maximum match duration; skip idle historical cycles.
        const registered = db.prepare('SELECT count(*) AS n FROM arena_members WHERE match_id=? AND room_id=? AND eligible=1').get(String(next),roomId).n
        if (!registered && now >= next + idleCycle) next += Math.floor((now-next)/idleCycle)*idleCycle
        db.prepare('UPDATE arena_matches SET starts_at=?,finished_at=NULL WHERE room_id=?').run(next,roomId)
        match = {startsAt:next,finishedAt:null}
        continue
      }
      questionsFor(roomFor(roomId),matchId)
      const totalPlayers = db.prepare('SELECT count(*) AS n FROM arena_members WHERE match_id=? AND room_id=? AND eligible=1').get(matchId,roomId).n
      let questionStartsAt = startsAt
      for (let index=0; index<questionCount; index++) {
        db.prepare('INSERT OR IGNORE INTO arena_rounds(match_id,room_id,question_index,starts_at) VALUES(?,?,?,?)').run(matchId,roomId,index,questionStartsAt)
        const round = db.prepare('SELECT starts_at AS startsAt,reveal_at AS revealAt,everyone_answered AS everyoneAnswered FROM arena_rounds WHERE match_id=? AND room_id=? AND question_index=?').get(matchId,roomId,index)
        questionStartsAt=round.startsAt
        const answers = db.prepare(`SELECT count(*) AS n,MAX(a.answered_at) AS lastAnswerAt FROM arena_answers a JOIN arena_members m ON m.match_id=a.match_id AND m.room_id=a.room_id AND m.user_id=a.user_id WHERE a.match_id=? AND a.room_id=? AND a.question_index=? AND m.eligible=1`).get(matchId,roomId,index)
        if (round.revealAt == null) {
          const everyoneAnswered = totalPlayers > 0 && answers.n === totalPlayers
          const deadline = questionStartsAt + answerTime
          if (everyoneAnswered || now >= deadline) {
            round.revealAt = everyoneAnswered ? Math.min(deadline,answers.lastAnswerAt) : deadline
            round.everyoneAnswered = everyoneAnswered ? 1 : 0
            db.exec('SAVEPOINT arena_reveal')
            try {
              db.prepare('UPDATE arena_rounds SET reveal_at=?,everyone_answered=? WHERE match_id=? AND room_id=? AND question_index=?').run(round.revealAt,round.everyoneAnswered,matchId,roomId,index)
              rewardRound(roomId,matchId,index,round.revealAt)
              db.exec('RELEASE arena_reveal')
            } catch(error) {db.exec('ROLLBACK TO arena_reveal');db.exec('RELEASE arena_reveal');throw error}
          }
        }
        const nextStartsAt = (round.revealAt ?? questionStartsAt+answerTime)+revealTime+(questionCount-1-index)*roundTime+waiting
        if (round.revealAt == null) return {...base,index,phase:'question',endsAt:questionStartsAt+answerTime,answeredCount:answers.n,totalPlayers,nextStartsAt}
        if (now < round.revealAt+revealTime) return {...base,index,phase:'reveal',endsAt:round.revealAt+revealTime,answeredCount:answers.n,totalPlayers,everyoneAnswered:Boolean(round.everyoneAnswered),nextStartsAt}
        questionStartsAt=round.revealAt+revealTime
      }
      db.prepare('UPDATE arena_matches SET finished_at=? WHERE room_id=?').run(questionStartsAt,roomId)
      match.finishedAt=questionStartsAt
    }
  }
  function overallLeaderboard(now, userId) {
    const {value,previous,...timing}=dailySnapshots.capture('arena:world',()=>{
      let boardCache = db.prepare(`SELECT u.id,u.name,
        SUM(CASE WHEN a.choice=COALESCE(p.answer,(${answerKeySql})) THEN 1 ELSE 0 END) AS score,
        COUNT(DISTINCT a.room_id || ':' || a.match_id) AS matches
        FROM arena_answers a JOIN arena_rounds r ON r.match_id=a.match_id AND r.room_id=a.room_id AND r.question_index=a.question_index
        LEFT JOIN arena_match_questions p ON p.match_id=a.match_id AND p.room_id=a.room_id AND p.question_index=a.question_index
        JOIN users u ON u.id=a.user_id
        WHERE r.reveal_at IS NOT NULL AND r.reveal_at<=? AND r.reveal_at>=? AND u.disabled=0 AND u.role<>'admin' AND a.room_id NOT LIKE 'friend-%'
        GROUP BY u.id ORDER BY score DESC,u.name,u.id`).all(now,now-7*86400000)
      let rank = 0, previousScore = null
      boardCache = boardCache.map((player,index) => {
        if (player.score!==previousScore) {rank=index+1;previousScore=player.score}
        return {...player,rank,key:index+1}
      })
      return boardCache
    },now)
    const active=rankingAudience()
    const boardCache=dailyMovement(value,previous,e=>e.id).filter(e=>active.has(e.id))
    const visible = ({id,...player}) => ({...player,isYou:id===userId})
    const me=boardCache.find(player=>player.id===userId)
    return {...timing,entries:boardCache.slice(0,10).map(visible),currentUser:me?visible(me):null,total:boardCache.length}
  }
  function leaderboard(room, clock) {
    const revealed = clock.phase === 'waiting' ? -1 : clock.phase === 'question' ? clock.index - 1 : clock.phase === 'results' ? questionCount-1 : clock.index
    const players = db.prepare(`SELECT m.user_id AS id,u.name FROM arena_members m JOIN users u ON u.id=m.user_id WHERE m.match_id=? AND m.room_id=? AND m.eligible=1 AND u.disabled=0`).all(clock.matchId, room.id)
    const answers = db.prepare('SELECT user_id AS id,question_index AS idx,choice FROM arena_answers WHERE match_id=? AND room_id=? AND question_index<=?').all(clock.matchId, room.id, revealed)
    const questions = clock.phase === 'waiting' ? [] : questionsFor(room,clock.matchId)
    const scores = new Map()
    for (const a of answers) if (a.choice === questions[a.idx]?.answer) scores.set(a.id, (scores.get(a.id) ?? 0) + 1)
    const ranked = players.map(p => ({ ...p, score: scores.get(p.id) ?? 0 })).sort((a,b) => b.score-a.score || a.name.localeCompare(b.name) || a.id.localeCompare(b.id))
    return ranked.map((p,i) => ({ name: p.name, score: p.score, rank: ranked.findIndex(other => other.score === p.score) + 1, id: p.id, position: i + 1 }))
  }
  return {
    cleanupRooms(now=currentTime()){return {deleted:sweepRooms(now)}},
    chat(roomId,user,body,now=currentTime()){
      sweepRooms(now);roomFor(roomId)
      return {messages:chat.send(roomId,user,body?.text,now)}
    },
    leave(roomId,user,now=currentTime()){
      if(!catalog.some(r=>r.id===roomId)&&!hosted.get(roomId))return {left:true,deleted:true}
      db.prepare('DELETE FROM arena_presence WHERE room_id=? AND user_id=?').run(roomId,user.id)
      return {left:true,deleted:!!hosted.get(roomId)&&!hasPeople(roomId,now)?removeRoom(roomId):false}
    },
    joinRandom(user,now=currentTime()){
      sweepRooms(now)
      const customIds=db.prepare('SELECT r.room_id AS id FROM arena_room_controls r WHERE r.public=1 AND EXISTS(SELECT 1 FROM arena_presence p JOIN users u ON u.id=p.user_id WHERE p.room_id=r.room_id AND p.last_seen_at>=? AND u.disabled=0)').all(now-30000).map(row=>row.id)
      const candidates=[...catalog,...customIds.map(roomFor)].filter(room=>{
        const clock=clockFor(room.id,now)
        if(clock.phase==='results')return false
        const active=db.prepare(`SELECT COUNT(*) AS n FROM arena_presence p JOIN arena_members m ON m.user_id=p.user_id AND m.room_id=p.room_id JOIN users u ON u.id=p.user_id WHERE p.room_id=? AND p.user_id<>? AND p.last_seen_at>=? AND m.match_id=? AND m.eligible=1 AND u.disabled=0`).get(room.id,user.id,now-30000,clock.matchId).n
        const count=db.prepare('SELECT COUNT(*) AS n FROM arena_members m WHERE m.room_id=? AND m.match_id=? AND m.eligible=1').get(room.id,clock.matchId).n
        return active>0&&(count<200||member(room.id,user.id,clock.matchId)?.eligible)
      })
      if(!candidates.length)fail(404,'Hiện không có phòng nào phù hợp với bạn!')
      return this.join(candidates[randomInt(candidates.length)].id,user,now)
    },
    questionSets(user){return {sets:questionSets.list(user),topics:catalog.map(({id,title})=>({id,title}))}},
    saveQuestionSet(user,body,now=currentTime()){return questionSets.save(user,body,now)},
    createCustom(body,user,now=currentTime()){
      const set=questionSets.owned(body?.setId,user),name=hosted.name(body.name,set.title)
      hosted.visibility(body.visibility)
      if(db.prepare('SELECT COUNT(*) AS n FROM arena_friend_rooms WHERE owner_id=? AND created_at>?').get(user.id,now-waiting).n>=10)fail(429,'Bạn đã tạo nhiều phòng. Vui lòng chờ trước khi tạo tiếp.')
      const id=`friend-${randomBytes(12).toString('hex')}`
      db.exec('SAVEPOINT arena_custom_room')
      try{
       db.prepare('INSERT INTO arena_friend_rooms VALUES(?,?,?,?)').run(id,'custom',user.id,now)
       db.prepare('INSERT INTO arena_custom_rooms VALUES(?,?,?)').run(id,body.setId,body.visibility==='public'?1:0)
       hosted.create(id,body.visibility,name)
       db.prepare('INSERT INTO arena_matches(room_id,starts_at) VALUES(?,?)').run(id,now+waiting)
       db.exec('RELEASE arena_custom_room')
      }catch(error){db.exec('ROLLBACK TO arena_custom_room');db.exec('RELEASE arena_custom_room');throw error}
      return this.join(id,user,now)
    },
    createFriend(topicId, user, now = currentTime(),visibility,roomName) {
      hosted.visibility(visibility)
      const topic=catalog.find(room=>room.id===topicId)
      if(!topic)fail(400,'Chủ đề không hợp lệ.')
      const name=hosted.name(roomName,topic.title)
      if (db.prepare('SELECT count(*) AS n FROM arena_friend_rooms WHERE owner_id=? AND created_at>?').get(user.id,now-waiting).n >= 10) fail(429,'Bạn đã tạo nhiều phòng. Vui lòng chờ trước khi tạo tiếp.')
      const id = `friend-${randomBytes(12).toString('hex')}`
      db.prepare('INSERT INTO arena_friend_rooms(id,topic_id,owner_id,created_at) VALUES(?,?,?,?)').run(id,topicId,user.id,now)
      hosted.create(id,visibility,name)
      db.prepare('INSERT INTO arena_matches(room_id,starts_at) VALUES(?,?)').run(id,now+waiting)
      return this.join(id,user,now)
    },
    configure(roomId,user,body,now=currentTime()){
      sweepRooms(now)
      hosted.owner(roomId,user)
      const clock=clockFor(roomId,now)
      if(clock.phase!=='waiting'||body?.matchId!==clock.matchId)fail(409,'Chỉ đổi bộ câu hỏi khi phòng đang chờ. Vui lòng tải lại trạng thái phòng.')
      const isCustom=typeof body.setId==='string',topic=catalog.find(room=>room.id===body.topicId)
      if(isCustom&&body.topicId||!isCustom&&!topic)fail(400,'Chọn một bộ câu hỏi hợp lệ.')
      if(isCustom)questionSets.owned(body.setId,user)
      db.exec('SAVEPOINT arena_host_configure')
      try{
        if(isCustom){db.prepare('INSERT INTO arena_custom_rooms VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET set_id=excluded.set_id').run(roomId,body.setId,hosted.get(roomId).public);db.prepare('UPDATE arena_friend_rooms SET topic_id=? WHERE id=?').run('custom',roomId)}
        else{db.prepare('DELETE FROM arena_custom_rooms WHERE id=?').run(roomId);db.prepare('UPDATE arena_friend_rooms SET topic_id=? WHERE id=?').run(body.topicId,roomId)}
        db.prepare('DELETE FROM arena_match_questions WHERE room_id=? AND match_id=?').run(roomId,clock.matchId)
        db.exec('RELEASE arena_host_configure')
      }catch(error){db.exec('ROLLBACK TO arena_host_configure');db.exec('RELEASE arena_host_configure');throw error}
      return this.view(roomId,user.id,now)
    },
    start(roomId,user,body,now=currentTime()){
      sweepRooms(now)
      hosted.owner(roomId,user)
      const clock=clockFor(roomId,now)
      if(clock.phase!=='waiting'||body?.matchId!==clock.matchId)fail(409,'Phòng chưa sẵn sàng hoặc trận đã bắt đầu.')
      if(!member(roomId,user.id,clock.matchId)?.eligible)fail(409,'Vui lòng vào phòng trước khi bắt đầu.')
      touch(roomId,user.id,now)
      const players=hosted.active(roomId,clock.matchId,now)
      if(players.length<2)fail(409,'Cần tối thiểu 2 người đang trong phòng để bắt đầu.')
      hosted.begin(roomId,clock.matchId,players,now)
      return this.view(roomId,user.id,now)
    },
    refreshDailyRankings(now=currentTime()){overallLeaderboard(now,null)},
    lobby(now = currentTime(), userId) {
      sweepRooms(now);clean(now)
      const rooms = catalog.map(({id,title,description,color,questions}) => {
        const clock=clockFor(id,now)
        return {...clock,id,title,description,color,questionCount,bankSize:questions.length,activeCount:db.prepare('SELECT COUNT(*) AS n FROM arena_presence p JOIN users u ON u.id=p.user_id WHERE p.room_id=? AND p.last_seen_at>=? AND u.disabled=0').get(id,now-30000).n,count:db.prepare('SELECT count(*) AS n FROM arena_members m JOIN users u ON u.id=m.user_id WHERE match_id=? AND room_id=? AND eligible=1 AND u.disabled=0').get(clock.matchId,id).n}
      })
      const communityRooms=db.prepare(`SELECT f.id FROM arena_friend_rooms f JOIN arena_room_controls r ON f.id=r.room_id
        WHERE (r.public=1 OR f.owner_id=?) AND (f.owner_id=? OR EXISTS(SELECT 1 FROM arena_presence p JOIN users u ON u.id=p.user_id WHERE p.room_id=f.id AND p.last_seen_at>=? AND u.disabled=0))
        ORDER BY f.created_at DESC LIMIT 50`).all(userId??'',userId??'',now-30000).map(({id})=>{
        const room=roomFor(id),clock=clockFor(id,now)
        return {...clock,id,title:room.title,description:room.description,questionSetTitle:room.questionSetTitle,color:room.color,custom:Boolean(room.custom),private:room.private,questionCount,bankSize:room.questions.length,
         activeCount:db.prepare('SELECT COUNT(*) AS n FROM arena_presence p JOIN users u ON u.id=p.user_id WHERE p.room_id=? AND p.last_seen_at>=? AND u.disabled=0').get(id,now-30000).n}
      })
      // Keep the previous lobby clock fields for tabs opened before this deployment.
      const {matchId,startsAt,endsAt,nextStartsAt,phase,index}=rooms[0]
      const activePlayers=db.prepare('SELECT u.id,u.name,u.image,MAX(p.last_seen_at) AS seen FROM arena_presence p JOIN users u ON u.id=p.user_id WHERE p.last_seen_at>=? AND u.disabled=0 GROUP BY u.id ORDER BY seen DESC,u.id').all(now-30000)
      const participants={count:activePlayers.length,previews:activePlayers.slice(0,3).map(({name,image})=>({name,image}))}
      return {participants,communityRooms,serverTime:now,matchId,startsAt,endsAt,nextStartsAt,phase,index,rooms,leaderboard:overallLeaderboard(now,userId)}
    },
    join(roomId, user, now = currentTime()) {
      sweepRooms(now);roomFor(roomId); clean(now)
      const clock = clockFor(roomId,now)
      if (clock.phase !== 'results' && db.prepare('SELECT count(*) AS n FROM arena_members WHERE match_id=? AND room_id=? AND eligible=1').get(clock.matchId,roomId).n >= 200 && !member(roomId,user.id,clock.matchId)?.eligible) fail(409,'Phòng đã đủ 200 người. Hãy chọn đấu trường khác.')
      db.prepare('INSERT INTO arena_members(match_id,room_id,user_id,eligible) VALUES(?,?,?,?) ON CONFLICT(match_id,room_id,user_id) DO UPDATE SET eligible=MAX(arena_members.eligible,excluded.eligible)').run(clock.matchId,roomId,user.id,clock.phase !== 'results' ? 1 : 0)
      db.prepare('INSERT INTO arena_participants(user_id,last_joined_at) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET last_joined_at=excluded.last_joined_at').run(user.id,now)
      db.prepare('INSERT INTO arena_presence(room_id,user_id,last_seen_at) VALUES(?,?,?) ON CONFLICT(room_id,user_id) DO UPDATE SET last_seen_at=excluded.last_seen_at').run(roomId,user.id,now)
      return this.view(roomId,user.id,now)
    },
    view(roomId, userId, now = currentTime()) {
      sweepRooms(now)
      const room = roomFor(roomId), clock = clockFor(roomId,now), me = member(roomId,userId,clock.matchId)
      if(me)touch(roomId,userId,now)
      const ranked = leaderboard(room, clock)
      const own = ranked.find(p => p.id === userId)
      const question = clock.phase === 'waiting' ? null : questionsFor(room,clock.matchId)[clock.index]
      const choice = userId ? db.prepare('SELECT choice FROM arena_answers WHERE match_id=? AND room_id=? AND user_id=? AND question_index=?').get(clock.matchId,roomId,userId,clock.index)?.choice ?? null : null
      const revealed = clock.phase === 'reveal' || clock.phase === 'results'
      let roundHighlights
      if (revealed) {
        const correct = db.prepare(`SELECT u.name,a.answered_at AS answeredAt,r.starts_at AS startsAt
          FROM arena_answers a JOIN users u ON u.id=a.user_id
          JOIN arena_members m ON m.match_id=a.match_id AND m.room_id=a.room_id AND m.user_id=a.user_id
          JOIN arena_rounds r ON r.match_id=a.match_id AND r.room_id=a.room_id AND r.question_index=a.question_index
          WHERE a.match_id=? AND a.room_id=? AND a.question_index=? AND a.choice=? AND m.eligible=1 AND u.disabled=0
          ORDER BY a.answered_at,u.id`).all(clock.matchId,roomId,clock.index,question.answer)
        roundHighlights = {correctCount:correct.length,fastestCorrect:correct.length ? {name:correct[0].name,elapsedMs:Math.max(0,correct[0].answeredAt-correct[0].startsAt)} : null}
      }
      const count = db.prepare('SELECT count(*) AS n FROM arena_members m JOIN users u ON u.id=m.user_id WHERE match_id=? AND room_id=? AND eligible=1 AND u.disabled=0').get(clock.matchId,roomId).n
      const earned=userId?db.prepare('SELECT COALESCE(SUM(amount),0) AS n FROM garden_coin_events WHERE user_id=? AND event LIKE ?').get(userId,`arena:${roomId}:${clock.matchId}:%`).n:0
      const roundEarned=userId?db.prepare('SELECT amount FROM garden_coin_events WHERE user_id=? AND event=?').get(userId,`arena:${roomId}:${clock.matchId}:${clock.index}`)?.amount??0:0
      const control=hosted.get(roomId),isOwner=!!control&&db.prepare('SELECT owner_id FROM arena_friend_rooms WHERE id=?').get(roomId)?.owner_id===userId,activeCount=control?hosted.active(roomId,clock.matchId,now).length:count
      return { ...(clock.phase==='waiting'?{previousReview:previousReview(roomId,userId,clock)}:{}), chat:chat.read(roomId,userId,now), reward:{perCorrect:room.custom?0:coinsPerCorrect,earned,roundEarned}, ...clock, ...(roundHighlights ? {roundHighlights} : {}), room: {...clock,id:room.id,topicId:room.topicId ?? room.id,private:room.hosted?room.private:false,hosted:Boolean(control),isOwner,ownerName:room.ownerName,activeCount,canStart:isOwner&&clock.phase==='waiting'&&activeCount>=2,selectedSource:isOwner?(room.custom?`set:${room.topicId.slice(4)}`:room.topicId):undefined,custom:Boolean(room.custom),title:room.title,questionSetTitle:room.questionSetTitle,description:room.description,color:room.color,questionCount,bankSize:room.questions.length,count:control&&clock.phase==='waiting'?activeCount:count}, joined: Boolean(me), eligible: Boolean(me?.eligible), choice,
        question: clock.phase === 'waiting' || clock.phase === 'results' ? null : { text: question.text, options: question.options, ...(revealed ? { answer: question.answer, explanation: question.explanation } : {}) },
        leaderboard: ranked.slice(0,50).map(({id,position,...p}) => ({...p,isYou:id===userId,key:position})), me: own ? { score:own.score,rank:own.rank } : null }
    },
    answer(roomId, user, body, now = currentTime()) {
      sweepRooms(now)
      roomFor(roomId)
      const clock = clockFor(roomId,now)
      if (!body || body.matchId !== clock.matchId || body.index !== clock.index || clock.phase !== 'question') fail(409, 'Câu hỏi đã kết thúc. Đang đồng bộ phòng…')
      if (!member(roomId,user.id,clock.matchId)?.eligible) fail(403,'Vui lòng vào phòng để tham gia trận đấu.')
      if (!Number.isInteger(body.choice) || body.choice < 0 || body.choice > 3) fail(400,'Đáp án không hợp lệ.')
      const saved = db.prepare('INSERT OR IGNORE INTO arena_answers(match_id,room_id,user_id,question_index,choice,answered_at) VALUES(?,?,?,?,?,?)').run(clock.matchId,roomId,user.id,clock.index,body.choice,now)
      if (!saved.changes) fail(409,'Bạn đã chốt đáp án cho câu này.')
      return this.view(roomId,user.id,now)
    },
  }
}

export function createArenaHandler(arena) {
  const connections = new Map()
  return async function handleArena({ request,response,url,user,origin,json,readJson,sessionUser }) {
    const route = /^\/api\/arena(?:\/(math|sql|python|logic|powerbi|excel|technology|strategy|random|friends|friend-[a-f0-9]{24})\/(join|answer|leave|stream|state|chat|start|configure))?$/.exec(url.pathname)
    const setsRoute=url.pathname==='/api/arena/question-sets'
    if (!route&&!setsRoute) { json(response,404,{error:'Không tìm thấy đấu trường.'}); return }
    const [,roomId,action] = route??[]
    if (!user) return json(response,401,{error:'Đăng nhập để tham gia DUA Arena.'})
    if(setsRoute){
      if(request.method==='GET')return json(response,200,arena.questionSets(user))
      if(request.method!=='POST')return json(response,405,{error:'Phương thức không hợp lệ.'})
      if(request.headers.origin!==origin||(request.headers['sec-fetch-site']&&!['same-origin','none'].includes(request.headers['sec-fetch-site'])))return json(response,403,{error:'Yêu cầu không hợp lệ.'})
      try{const body=await readJson(request,768000);if(sessionUser&&!sessionUser())return json(response,401,{error:'Phiên đăng nhập đã hết hạn.'});return json(response,201,arena.saveQuestionSet(user,body))}
      catch(error){if(error.status)return json(response,error.status,{error:error.message});if(error instanceof SyntaxError||error.message==='BODY_TOO_LARGE')return json(response,400,{error:'Dữ liệu không hợp lệ.'});throw error}
    }
    if (request.method === 'GET' && !roomId) return json(response,200,arena.lobby(undefined,user.id))
    if(request.method==='GET'&&['random','friends'].includes(roomId))return json(response,404,{error:'Không tìm thấy đấu trường.'})
    if (request.method === 'GET' && action === 'state') {try{return json(response,200,arena.view(roomId,user.id))}catch(error){if(error.status)return json(response,error.status,{error:error.message});throw error}}
    if (request.method === 'GET' && action === 'stream') {
      if ((connections.get(user.id) ?? 0) >= 4) return json(response,429,{error:'Bạn đã mở quá nhiều kết nối đấu trường.'})
      connections.set(user.id,(connections.get(user.id) ?? 0)+1)
      response.writeHead(200,{'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-store','X-Accel-Buffering':'no'})
      response.flushHeaders()
      let timer
      let closed = false
      const close = () => {
        if (closed) return
        closed = true; clearInterval(timer)
        const remaining = (connections.get(user.id) ?? 1)-1
        if (remaining) connections.set(user.id,remaining); else connections.delete(user.id)
      }
      const send = () => {
        if (response.destroyed || response.writableLength > 262144) { close(); response.end(); return }
        if (sessionUser && !sessionUser()) { close(); response.end(); return }
        try { response.write(`data: ${JSON.stringify(arena.view(roomId,user.id))}\n\n`) } catch { close(); response.end() }
      }
      timer = setInterval(send,1000); timer.unref(); response.on('close',close); send(); return
    }
    if (request.method !== 'POST' || !['join','answer','leave','chat','start','configure'].includes(action)) return json(response,405,{error:'Phương thức không hợp lệ.'})
    if (request.headers.origin !== origin || (request.headers['sec-fetch-site'] && !['same-origin','none'].includes(request.headers['sec-fetch-site']))) return json(response,403,{error:'Yêu cầu không hợp lệ.'})
    try {
      const body = await readJson(request)
      if (sessionUser && !sessionUser()) return json(response,401,{error:'Phiên đăng nhập đã hết hạn.'})
      if(roomId==='random'){if(action!=='join')return json(response,404,{error:'Không tìm thấy đấu trường.'});return json(response,200,arena.joinRandom(user))}
      if(action==='start')return json(response,200,arena.start(roomId,user,body))
      if(action==='configure')return json(response,200,arena.configure(roomId,user,body))
      if(action==='chat')return json(response,200,arena.chat(roomId,user,body))
      if(action==='leave')return json(response,200,arena.leave(roomId,user))
      return json(response,200,action === 'join' ? roomId === 'friends' ? body?.setId ? arena.createCustom(body,user) : arena.createFriend(body?.topicId,user,undefined,body?.visibility,body?.name) : arena.join(roomId,user) : arena.answer(roomId,user,body))
    } catch (error) {
      if (error.status) return json(response,error.status,{error:error.message})
      if (error instanceof SyntaxError || error.message === 'BODY_TOO_LARGE') return json(response,400,{error:'Dữ liệu không hợp lệ.'})
      throw error
    }
  }
}
