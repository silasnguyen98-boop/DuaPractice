const dayMs = 86_400_000
const vietnamOffsetMs = 7 * 3_600_000
const vietnamDay = time => Math.floor((time + vietnamOffsetMs) / dayMs)
const boards = ['level', 'wealth', 'goals', 'pets']
const dateAt = day => new Date(day * dayMs).toISOString().slice(0, 10)
const dayFromDate = value => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN
  const day = Date.parse(value + 'T00:00:00Z') / dayMs
  return Number.isFinite(day) && dateAt(day) === value ? day : NaN
}

export function participantRange(params, now = Date.now()) {
  const latestComplete = vietnamDay(now) - 1
  const last = params.has('to') ? dayFromDate(params.get('to')) : latestComplete
  const first = params.has('from') ? dayFromDate(params.get('from')) : last - 29
  if (!Number.isFinite(first) || !Number.isFinite(last) || first > last || last > latestComplete || last - first >= 366) return null
  return {first, last}
}

export function dailyLeaderboardParticipants(db, rankingCatalog, {first, last}) {
  const lessons = JSON.stringify(Object.entries(rankingCatalog).flatMap(([course, ids]) => ids.map(id => course + ':' + id)))
  const start = first * dayMs - vietnamOffsetMs
  const end = (last + 1) * dayMs - vietnamOffsetMs
  const counts = db.prepare(`
    WITH bounds(start, end, offset, day_ms) AS (VALUES (?, ?, ?, ?)),
    eligible_users AS (SELECT id FROM users WHERE disabled=0 AND role<>'admin'),
    ranked_lessons AS MATERIALIZED (
      SELECT p.user_id, CAST((p.completed_at + b.offset) / b.day_ms AS INTEGER) AS day
      FROM learning_progress p JOIN eligible_users u ON u.id=p.user_id CROSS JOIN bounds b
      WHERE p.completed=1 AND p.completed_at>=b.start AND p.completed_at<b.end
        AND p.course || ':' || p.lesson IN (SELECT value FROM json_each(?))
    ),
    wallet_earners AS (
      SELECT e.user_id, CAST((e.created_at + b.offset) / b.day_ms AS INTEGER) AS day
      FROM garden_coin_events e JOIN eligible_users u ON u.id=e.user_id CROSS JOIN bounds b
      WHERE e.created_at>=b.start AND e.created_at<b.end AND e.amount>0
        AND (
          e.event LIKE 'quiz:%'
          OR e.event LIKE 'pet-bank:interest:%'
          OR e.event LIKE 'pet-bank:interest-all:%'
          OR (e.event LIKE 'arena:%' AND e.event NOT LIKE 'arena:pet-duel:%')
          -- Garden transactions and lesson reward sync write ledger rows with UUID keys.
          OR (e.event GLOB '????????-????-4???-[89ab]???-????????????' AND e.event NOT GLOB '*[^0-9a-f-]*')
          OR (e.event LIKE 'arena:pet-duel:%:payout' AND EXISTS (
            SELECT 1 FROM garden_coin_events stake
            WHERE stake.user_id=e.user_id AND stake.event=replace(substr(e.event,7), ':payout', ':stake')
              AND stake.amount<0 AND e.amount > -stake.amount
          ))
        )
      GROUP BY e.user_id, day
    ),
    cards AS (
      SELECT p.user_id, p.created_at FROM blind_box_pulls p CROSS JOIN bounds b WHERE p.created_at>=b.start AND p.created_at<b.end
      UNION ALL
      SELECT p.user_id, p.created_at FROM starter_pets p CROSS JOIN bounds b WHERE p.created_at>=b.start AND p.created_at<b.end
    ),
    participation AS (
      SELECT day, user_id, 'level' AS board FROM ranked_lessons
      UNION ALL SELECT day, user_id, 'wealth' FROM wallet_earners
      UNION ALL
      SELECT CAST(unixepoch(a.day) / 86400 AS INTEGER), a.user_id, 'goals'
      FROM daily_attendance a JOIN eligible_users u ON u.id=a.user_id WHERE a.day BETWEEN ? AND ?
      UNION ALL
      SELECT CAST((c.created_at + b.offset) / b.day_ms AS INTEGER), c.user_id, 'pets'
      FROM cards c JOIN eligible_users u ON u.id=c.user_id CROSS JOIN bounds b
    )
    SELECT day, board, COUNT(DISTINCT user_id) AS users FROM participation GROUP BY day, board
  `).all(start, end, vietnamOffsetMs, dayMs, lessons, dateAt(first), dateAt(last))
  const rows = Array.from({length:last - first + 1}, (_, index) => ({
    date: dateAt(first + index), level: 0, wealth: 0, goals: 0, pets: 0,
  }))
  for (const {day, board, users} of counts) rows[day - first][board] = users
  return rows
}

export function leaderboardParticipantReport(db, rankingCatalog, {first, last}, now = Date.now()) {
  const counts = dailyLeaderboardParticipants(db, rankingCatalog, {first:first - 1, last})
  const rows = counts.slice(1).map((row, index) => ({
    ...row,
    change: Object.fromEntries(boards.map(board => [board, row[board] - counts[index][board]])),
  }))
  return {timeZone:'Asia/Ho_Chi_Minh', completeThrough:dateAt(vietnamDay(now) - 1), rows}
}
