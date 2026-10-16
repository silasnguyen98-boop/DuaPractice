export const hackerRankStudentsUrl = 'https://duadata.net/api/students?slug=tu-hoc-thang-10-hoc-sql-qua-chung-chi-quoc-te-tren-hackerrank'
export function createHackerRankEnrollment({ fetcher = fetch, ttl = 30000 } = {}) {
  let emails = null, expiresAt = 0, pending = null
  const normalize = value => value.trim().toLowerCase()
  return async email => {
    if (!email || typeof email !== 'string') return false
    if (!emails || Date.now() >= expiresAt) {
      if (!pending) pending = (async () => {
        // Never keep stale permissions if the roster cannot be refreshed.
        emails = null; expiresAt = 0
        const response = await fetcher(hackerRankStudentsUrl, { signal: AbortSignal.timeout(5000), cache: 'no-store' })
        if (!response.ok) throw new Error('ENROLLMENT_UNAVAILABLE')
        const rows = await response.json()
        if (!Array.isArray(rows) || rows.some(row => !row || typeof row.email !== 'string')) throw new Error('INVALID_ENROLLMENT_RESPONSE')
        emails = new Set(rows.map(row => normalize(row.email)))
        expiresAt = Date.now() + ttl
      })().finally(() => { pending = null })
      await pending
    }
    return emails.has(normalize(email))
  }
}
