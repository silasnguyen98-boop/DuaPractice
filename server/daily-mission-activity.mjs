import {dayAt} from './garden-progression.mjs'

export function createDailyMissionActivity(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS daily_mission_activity (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    day TEXT NOT NULL,
    mission TEXT NOT NULL CHECK(mission IN ('garden','quiz')),
    PRIMARY KEY(user_id, day, mission)
  )`)
  const insert = db.prepare('INSERT OR IGNORE INTO daily_mission_activity VALUES (?,?,?)')
  const read = db.prepare('SELECT mission FROM daily_mission_activity WHERE user_id=? AND day=?')
  return {
    record: (userId, mission, at) => insert.run(userId, dayAt(at), mission),
    forDay: (userId, day) => new Set(read.all(userId, day).map(row => row.mission)),
  }
}
