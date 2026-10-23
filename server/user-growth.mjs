const offset = 7 * 3600000
export function userGrowth(rows, now = Date.now()) {
  const today = new Date(now + offset)
  today.setUTCHours(0, 0, 0, 0)
  return Object.fromEntries(['day', 'week', 'month'].map(period => {
    const end = new Date(today)
    if (period === 'week') end.setUTCDate(end.getUTCDate() - (end.getUTCDay() + 6) % 7)
    if (period === 'month') end.setUTCDate(1)
    const count = period === 'day' ? 30 : 12
    const points = Array.from({length: count}, (_, index) => {
      const date = new Date(end)
      if (period === 'month') date.setUTCMonth(date.getUTCMonth() - (count - 1 - index))
      else date.setUTCDate(date.getUTCDate() - (count - 1 - index) * (period === 'week' ? 7 : 1))
      return {date: date.toISOString().slice(0, 10), free: 0, plus: 0, pro: 0, start: date.getTime() - offset}
    })
    for (const row of rows) {
      if (row.createdAt > now) continue
      const point = points.findLast(point => row.createdAt >= point.start)
      if (point) point[row.role === 'student' ? 'pro' : row.role === 'plus' ? 'plus' : 'free'] += 1
    }
    return [period, points.map(({date, free, plus, pro}) => ({date, free, plus, pro}))]
  }))
}
