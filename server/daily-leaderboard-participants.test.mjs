import assert from 'node:assert/strict'
import {test} from 'node:test'
import {DatabaseSync} from 'node:sqlite'
import {dailyLeaderboardParticipants,leaderboardParticipantReport,participantRange} from './daily-leaderboard-participants.mjs'

test('leaderboard counts deduplicate accounts per Vietnam day and use each board’s criteria', () => {
  const db = new DatabaseSync(':memory:')
  try {
    db.exec(`
      CREATE TABLE users(id TEXT, role TEXT, disabled INTEGER);
      CREATE TABLE learning_progress(user_id TEXT, course TEXT, lesson TEXT, completed INTEGER, completed_at INTEGER);
      CREATE TABLE garden_coin_events(user_id TEXT, event TEXT, amount INTEGER, created_at INTEGER);
      CREATE TABLE blind_box_pulls(user_id TEXT, created_at INTEGER);
      CREATE TABLE starter_pets(user_id TEXT, created_at INTEGER);
      CREATE TABLE daily_attendance(user_id TEXT, day TEXT);
      INSERT INTO users VALUES ('a','guest',0),('b','guest',0),('c','guest',0),('d','guest',0),('winner','guest',0),('refund','guest',0),('auto','guest',0),('bulk','guest',0),('boundary','guest',0),('admin','admin',0),('disabled','guest',1);
      INSERT INTO daily_attendance VALUES ('a','2026-12-02'),('b','2026-12-02'),('admin','2026-12-02'),('disabled','2026-12-02');
    `)
    const midnight = Date.parse('2026-12-02T00:00:00+07:00')
    const nextMidnight = Date.parse('2026-12-03T00:00:00+07:00')
    const at = midnight + 60_000
    const finish = db.prepare("INSERT INTO learning_progress VALUES (?,'theory/sql',?,1,?)")
    finish.run('a','select',at)
    finish.run('a','join',at)
    finish.run('b','select',midnight - 1)
    finish.run('b','join',midnight)
    finish.run('c','unranked',at)
    finish.run('admin','select',at)
    finish.run('disabled','select',at)
    db.prepare("INSERT INTO learning_progress VALUES ('d','theory/sql','select',0,?)").run(at)
    const coin = db.prepare('INSERT INTO garden_coin_events VALUES (?,?,?,?)')
    for (const id of ['a','b','c','d','refund']) coin.run(id,'quiz:last-day',10,midnight-1)
    coin.run('a','quiz:sql:coin-box',10,at)
    coin.run('a','pet-bank:deposit:1',-20,at)
    coin.run('d','pet-bank:return:2',50,at)
    coin.run('b','pet-bank:interest:3',15,at)
    coin.run('b','pet-bank:interest-all:4',20,at)
    coin.run('bulk','pet-bank:interest-all:5',20,at)
    coin.run('c','12345678-1234-4abc-8abc-123456789abc',10,at)
    coin.run('c','shop:purchase',-10,at+1)
    coin.run('d','shop:purchase',-8,at)
    coin.run('d','garden-price-correction:refund',8,at+1)
    coin.run('winner','pet-duel:match-1:stake',-10,at)
    coin.run('winner','arena:pet-duel:match-1:payout',20,at+1)
    coin.run('refund','pet-duel:match-2:stake',-10,at)
    coin.run('refund','arena:pet-duel:match-2:payout',10,at+1)
    coin.run('auto','attendance:2026-12-02',10,at)
    coin.run('auto','pet-bank:accrual:6',20,at)
    coin.run('boundary','quiz:last-ms',10,nextMidnight-1)
    coin.run('d','quiz:next-midnight',10,nextMidnight)
    db.prepare('INSERT INTO blind_box_pulls VALUES (?,?),(?,?)').run('a',at,'a',at)
    db.prepare('INSERT INTO starter_pets VALUES (?,?),(?,?)').run('a',at,'b',at)
    const range = participantRange(new URLSearchParams('from=2026-12-01&to=2026-12-02'),nextMidnight)
    assert.deepEqual(dailyLeaderboardParticipants(db,{'theory/sql':['select','join']},range), [
      {date:'2026-12-01',level:1,wealth:5,goals:0,pets:0},
      {date:'2026-12-02',level:2,wealth:6,goals:2,pets:2},
    ])
    assert.deepEqual(leaderboardParticipantReport(db,{'theory/sql':['select','join']},{first:range.last,last:range.last},nextMidnight), {
      timeZone:'Asia/Ho_Chi_Minh',
      completeThrough:'2026-12-02',
      rows:[{date:'2026-12-02',level:2,wealth:6,goals:2,pets:2,
        change:{level:1,wealth:1,goals:2,pets:2}}],
    })
    assert.equal(participantRange(new URLSearchParams(), nextMidnight-1).last,range.first)
    assert.equal(participantRange(new URLSearchParams(), nextMidnight).last,range.last)
    assert.equal(participantRange(new URLSearchParams('to=2026-12-02'), nextMidnight-1),null)
    assert.equal(participantRange(new URLSearchParams('from=2026-02-30'),at),null)
    assert.equal(participantRange(new URLSearchParams('to=2026-12-03'),at),null)
    assert.equal(participantRange(new URLSearchParams('from=2025-01-01'),at),null)
  } finally { db.close() }
})
