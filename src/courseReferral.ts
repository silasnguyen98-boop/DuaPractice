const key = 'dua-course-referrals'
type Referral = { code: string; at: number }
function saved(): Record<string, Referral> {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) || '{}')
    return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, Referral> : {}
  } catch { return {} }
}
// Capture before login or client navigation can replace the shared URL.
const params = new URLSearchParams(window.location.search)
const code = params.get('ref'), course = params.get('refCourse')
if (code && course && /^[A-Za-z0-9_-]{20,100}$/.test(code) && course.length < 150) {
  try { localStorage.setItem(key, JSON.stringify({ ...saved(), [course]: { code, at: Date.now() } })) } catch { /* The URL remains a fallback. */ }
}
export function courseReferral(course: string): string | undefined {
  if (params.get('refCourse') === course && code) return code
  const entry = saved()[course]
  return entry && typeof entry.code === 'string' && Number.isFinite(entry.at) && Date.now() - entry.at < 30 * 86400000 ? entry.code : undefined
}
