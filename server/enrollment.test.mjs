import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHackerRankEnrollment, hackerRankStudentsUrl } from './enrollment.mjs'
test('enrollment normalizes emails, shares fetches and rejects stale permissions on failure', async () => {
  let calls = 0, fail = false
  const checker = createHackerRankEnrollment({ ttl: 0, fetcher: async url => { assert.equal(url, hackerRankStudentsUrl); calls++; return { ok: !fail, json: async () => [{ email: '  Learner@Example.test ' }] } } })
  assert.deepEqual(await Promise.all([checker('learner@example.test'), checker('LEARNER@example.test')]), [true, true])
  assert.equal(calls, 1)
  assert.equal(await checker('other@example.test'), false)
  fail = true
  await assert.rejects(checker('learner@example.test'))
})
test('invalid API responses cannot grant access', async () => {
  for (const rows of [{ data: [] }, [{ email: null }], [null]]) {
    const checker = createHackerRankEnrollment({ fetcher: async () => ({ ok: true, json: async () => rows }) })
    await assert.rejects(checker('learner@example.test'))
  }
})
