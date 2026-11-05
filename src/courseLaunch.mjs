export const NEW_COURSE_DURATION = 7 * 24 * 60 * 60 * 1000

export function isNewCourse(openedAt, now = Date.now()) {
  if (typeof openedAt !== 'string' || !openedAt.trim()) return false
  const start = Date.parse(openedAt)
  return Number.isFinite(start) && now >= start && now < start + NEW_COURSE_DURATION
}
