const offset = 7 * 3600000
export function rankingPeriod(period = 'all', now = Date.now()) {
  if (period === 'all') return { start: 0, end: 8640000000000000 }
  if (period === 'previous-week') {
    const current = rankingPeriod('week', now)
    return { start: current.start - 7 * 86400000, end: current.start }
  }
  if (period === 'previous-month') {
    const current = rankingPeriod('month', now)
    return rankingPeriod('month', current.start - 1)
  }
  if (!['week', 'month', 'year'].includes(period)) throw new Error('INVALID_PERIOD')
  const date = new Date(now + offset)
  const year = date.getUTCFullYear(), month = date.getUTCMonth(), day = date.getUTCDate()
  let start, end
  if (period === 'week') {
    const monday = day - (date.getUTCDay() + 6) % 7
    start = Date.UTC(year, month, monday); end = Date.UTC(year, month, monday + 7)
  } else if (period === 'month') {
    start = Date.UTC(year, month, 1); end = Date.UTC(year, month + 1, 1)
  } else {
    start = Date.UTC(year, 0, 1); end = Date.UTC(year + 1, 0, 1)
  }
  return { start: start - offset, end: end - offset }
}
