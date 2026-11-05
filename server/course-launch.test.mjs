import {test} from 'node:test'
import assert from 'node:assert/strict'
import {isNewCourse, NEW_COURSE_DURATION} from '../src/courseLaunch.mjs'

test('new badge starts at opening and expires exactly seven days later', () => {
  const openedAt = '2026-10-28T00:00:00+07:00'
  const start = Date.parse(openedAt)
  assert.equal(isNewCourse(openedAt, start - 1), false)
  assert.equal(isNewCourse(openedAt, start), true)
  assert.equal(isNewCourse(openedAt, start + NEW_COURSE_DURATION - 1), true)
  assert.equal(isNewCourse(openedAt, start + NEW_COURSE_DURATION), false)
  assert.equal(isNewCourse(openedAt, Date.parse('2026-11-04T00:00:00+07:00')), false)
})

test('missing or invalid opening dates never mark an old course as new', () => {
  for (const date of [undefined, null, '', ' ', 'invalid']) assert.equal(isNewCourse(date), false)
})
