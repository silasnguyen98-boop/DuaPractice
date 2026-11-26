import {createHash, timingSafeEqual} from 'node:crypto'

const dayMs = 86400000
const vietnamOffsetMs = 7 * 3600000
const digest = value => createHash('sha256').update(value).digest()

export function matchesDailyUserMetricsToken(authorization, token) {
  return Boolean(token && authorization &&
    timingSafeEqual(digest(authorization), digest(`Bearer ${token}`)))
}

export function dailyUserMetrics(db, now = Date.now()) {
  const today = Math.floor((now + vietnamOffsetMs) / dayMs)
  const counts = db.prepare(`
    SELECT CAST((created_at + ?) / ? AS INTEGER) AS day, count(*) AS newUsers
    FROM users
    WHERE role <> 'admin' AND created_at < ?
    GROUP BY day
    ORDER BY day
  `).all(vietnamOffsetMs, dayMs, today * dayMs - vietnamOffsetMs)

  const byDay = new Map(counts.map(row => [row.day, row.newUsers]))
  const todayDate = new Date(today * dayMs).toISOString().slice(0, 10)
  const activity = db.prepare(`
    SELECT attendance.day, count(*) AS dailyActiveUsers
    FROM daily_attendance attendance
    JOIN users ON users.id = attendance.user_id
    WHERE users.role <> 'admin' AND attendance.day < ?
    GROUP BY attendance.day
    ORDER BY attendance.day
  `).all(todayDate)
  const activeByDate = new Map(activity.map(row => [row.day, row.dailyActiveUsers]))
  const firstRecordedDate = activity[0]?.day
  const rows = []
  let totalUsers = 0
  for (let day = counts[0]?.day ?? today; day < today; day++) {
    const newUsers = byDay.get(day) ?? 0
    totalUsers += newUsers
    const date = new Date(day * dayMs).toISOString().slice(0, 10)
    const dailyActiveUsers = firstRecordedDate && date >= firstRecordedDate
      ? activeByDate.get(date) ?? 0
      : null
    rows.push({date, newUsers, totalUsers, dailyActiveUsers})
  }
  return rows
}
