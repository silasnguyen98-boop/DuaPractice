import { test, expect } from '@playwright/test'
import { spawnSync } from 'node:child_process'
import { lessons, tracks } from '../src/lessons'
import { practiceCatalog } from '../src/practiceCatalog'

test('Python basic curriculum has exactly 150 runnable exercises in 16 groups', () => {
  expect(tracks).toHaveLength(16)
  expect(tracks.map(track => lessons.filter(lesson => lesson.track === track.id).length)).toEqual([8, 8, 10, 8, 12, 10, 12, 8, 12, 12, 8, 12, 8, 8, 8, 6])
  expect(new Set(lessons.map(lesson => lesson.id)).size).toBe(150)
  expect(practiceCatalog.find(card => card.id === 'python-basic')?.lessons).toHaveLength(150)
  const checked = spawnSync('python3', ['-c', `
import json, sys, tempfile, os, contextlib, io
lessons = json.load(sys.stdin)
with tempfile.TemporaryDirectory() as folder:
    os.chdir(folder)
    for lesson in lessons:
        scope = {}
        with contextlib.redirect_stdout(io.StringIO()):
            exec(lesson['answer'], scope)
        for case in lesson['tests']:
            actual = json.loads(json.dumps(eval(case['expression'], scope)))
            assert actual == case['expected'], (lesson['id'], case, actual)
print('All answers pass all test cases')
`], { input: JSON.stringify(lessons), encoding: 'utf8' })
  expect(checked.stderr).toBe('')
  expect(checked.status).toBe(0)
})

for (const width of [1440, 390]) test(`Python groups and exercises navigate at ${width}px`, async ({ page }) => {
  await page.route('**/api/auth/session', route => route.fulfill({ json: { configured: true, user: { id: 'python-student', name: 'Học viên', email: 'student@example.test', role: 'student' } } }))
  await page.route('**/api/learning/progress', route => route.fulfill({ json: { progress: [] } }))
  await page.setViewportSize({ width, height: 900 })
  await page.goto('/practice/python')
  await expect(page.locator('.lesson-panel h1')).toHaveText('In lời chào')
  const groups = page.locator(width > 850 ? '.track-link' : '.track-tabs button')
  await expect(groups).toHaveCount(16)
  await groups.last().click()
  await expect(page.locator('.lesson-panel h1')).toHaveText('Đếm tần suất từ')
  await expect(page).toHaveURL(/lesson=py-basic-mixed-01/)
  await expect(page.locator('.lesson-count')).toContainText('150')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})
