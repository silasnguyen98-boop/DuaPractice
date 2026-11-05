export function vietnamDay(timestamp) {
 return new Date(timestamp + 7 * 3600000).toISOString().slice(0, 10)
}
export function learningCalendarSummary(entries, today) {
 const counts = {}, seen = new Set()
 for (const entry of entries) {
  const key = `${entry.course}:${entry.lesson}`
  if (!entry.completed || !Number.isFinite(entry.completedAt) || entry.completedAt <= 0 || seen.has(key)) continue
  seen.add(key)
  const day = vietnamDay(entry.completedAt)
  if (day <= today) counts[day] = (counts[day] ?? 0) + 1
 }
 const days = Object.keys(counts).sort()
 const number = day => Date.parse(`${day}T00:00:00Z`) / 86400000
 let longest = 0, run = 0, previous = -Infinity
 for (const day of days) {
  const current = number(day)
  run = current === previous + 1 ? run + 1 : 1
  longest = Math.max(longest, run); previous = current
 }
 let streak = 0, cursor = number(today)
 if (!counts[today]) cursor--
 const active = new Set(days.map(number))
 while (active.has(cursor)) { streak++; cursor-- }
 return {counts, streak, longest}
}
