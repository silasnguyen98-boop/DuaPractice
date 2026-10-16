import { test, expect, type Page } from '@playwright/test'
import { pythonThinkingLessons as lessons, pythonThinkingTracks as tracks } from '../src/pythonThinkingLessons'
import { practiceCatalog } from '../src/practiceCatalog'
import { learningCourses } from '../src/learningCourses'
import { normalizeRoute, parseRoute, routePath } from '../src/routeModel'

async function setup(page: Page, progress: object[] = []) {
  await page.route('**/api/auth/session', route => route.fulfill({ json: { configured: true, user: { id: 'thinking-student', name: 'Học viên', email: 'student@example.test', role: 'student' } } }))
  await page.route('**/api/learning/progress', route => route.fulfill({ json: { progress } }))
  await page.route('**/api/auth/access', route => route.fulfill({ json: { allowed: true } }))
}

test('thinking curriculum, catalog and routes are distinct from other Python courses', () => {
  expect(lessons).toHaveLength(150)
  expect(tracks).toHaveLength(16)
  expect(tracks.map(track => lessons.filter(lesson => lesson.track === track.id).length)).toEqual([10, 12, 12, 6, 12, 12, 8, 8, 12, 8, 8, 8, 6, 8, 6, 14])
  expect(new Set(lessons.map(lesson => lesson.id)).size).toBe(150)
  expect(practiceCatalog.find(card => card.id === 'python-thinking')?.lessons).toHaveLength(150)
  expect(learningCourses.find(course => course.id === 'practice/python-thinking')?.lessons).toHaveLength(150)
  const route = parseRoute('/practice/python-thinking/')
  expect(routePath(route)).toBe('/practice/python-thinking')
  expect(routePath({ ...route, language: 'sql' })).toBe('/practice/sql')
  expect(normalizeRoute({ ...route, section: 'knowledge' }).practiceCourse).toBeUndefined()
})

for (const width of [1440, 390]) test(`thinking lessons navigate and reload at ${width}px`, async ({ page }) => {
  await setup(page)
  await page.setViewportSize({ width, height: 900 })
  await page.goto('/practice?subject=python')
  await page.getByRole('link', { name: '150 bài tập luyện tư duy với Python · 150 bài học', exact: true }).click()
  await expect(page.locator('.lesson-panel h1')).toHaveText('Dấu của một số')
  const groups = page.locator(width > 850 ? '.track-link' : '.track-tabs button')
  await expect(groups).toHaveCount(16)
  for (const index of [8, 10, 11, 13, 14, 15]) {
    await groups.nth(index).click()
    const first = lessons.find(lesson => lesson.track === tracks[index].id)!
    await expect(page.locator('.lesson-panel h1')).toHaveText(first.title)
    await expect(page).toHaveURL(new RegExp(`lesson=${first.id}`))
  }
  await page.getByRole('button', { name: 'Bài tiếp', exact: true }).click()
  await expect(page.locator('.lesson-panel h1')).toHaveText('Khách hàng chi tiêu cao nhất')
  await page.reload()
  await expect(page.locator('.lesson-panel h1')).toHaveText('Khách hàng chi tiêu cao nhất')
  await expect(page.locator('.lesson-count')).toContainText('/ 150')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.screenshot({ path: `/tmp/python-thinking-${width}.png`, fullPage: true })
})

test('thinking course resumes its own draft and progress through browser history', async ({ page }) => {
  const progress = [
    { course: 'practice/python', lesson: 'py-basic-strings-01', completed: true, updatedAt: 500 },
    { course: 'practice/python-data-analyst', lesson: 'py-da-metrics-08', completed: true, updatedAt: 400 },
    { course: 'practice/python-thinking', lesson: 'py-thinking-prefix-01', completed: false, code: 'def solve(data):\n    return [0]', updatedAt: 100 },
  ]
  await setup(page, progress)
  const writes: { course: string; lesson: string }[] = []
  await page.route('**/api/learning/progress', route => {
    if (route.request().method() === 'PUT') { writes.push(route.request().postDataJSON()); return route.fulfill({ json: { ok: true } }) }
    return route.fulfill({ json: { progress } })
  })
  await page.goto('/practice?subject=python')
  await page.getByRole('link', { name: '150 bài tập luyện tư duy với Python · 150 bài học', exact: true }).click()
  await expect(page.locator('.lesson-panel h1')).toHaveText('Mảng tổng tiền tố')
  await expect(page.locator('.workspace .cm-content').first()).toContainText('return [0]')
  await expect.poll(() => writes.some(write => write.course === 'practice/python-thinking' && write.lesson === 'py-thinking-prefix-01')).toBe(true)
  await page.goto('/practice/python')
  await expect(page.locator('.lesson-panel h1')).toHaveText('Ký tự đầu')
  await page.goBack()
  await expect(page.locator('.lesson-panel h1')).toHaveText('Mảng tổng tiền tố')
})
