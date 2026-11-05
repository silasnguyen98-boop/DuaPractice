import {test} from 'node:test'
import assert from 'node:assert/strict'
import {courseParticipantCount} from '../src/courseParticipantCount.mjs'

test('cohorts have a stable baseline of 10–20 and add each approved enrollment', () => {
  const baselines = new Set()
  for (const id of ['classes/binh-dan-hoc-data', ...Array.from({length:100}, (_, i) => `classes/future-${i}`)]) {
    const baseline = courseParticipantCount(id, 0)
    assert.ok(baseline >= 10 && baseline <= 20)
    assert.equal(courseParticipantCount(id, 0), baseline)
    assert.equal(courseParticipantCount(id, 1), baseline + 1)
    assert.equal(courseParticipantCount(id, 25), baseline + 25)
    baselines.add(baseline)
  }
  assert.ok(baselines.size > 1)
})

test('other courses keep real counts and loading does not show a fabricated total', () => {
  assert.equal(courseParticipantCount('theory/sql', 3), 3)
  assert.equal(courseParticipantCount('classes/new', undefined), undefined)
})
