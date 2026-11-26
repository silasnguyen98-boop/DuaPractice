import { lessons } from '../src/lessons'
import { da101Lessons } from '../src/da101Lessons'
import { readFileSync } from 'node:fs'
const courses = JSON.parse(readFileSync(new URL('../server/course-catalog.json', import.meta.url), 'utf8'))
import { test, expect, type Page } from '@playwright/test'
type Entry = { course: string; lesson: string; completed: boolean; code?: string; updatedAt: number }
async function setup(page: Page, entries: Entry[] = []) {
  await page.route('**/api/auth/session', route => route.fulfill({ json: { configured: true, user: { id: 'progress-student', name: 'Học viên', email: 'test@example.local', image: null, role: 'student' } } }))
  await page.route('**/api/learning/courses', route => route.fulfill({ json: { courses } }))
  await page.route('**/api/learning/enrollments', route => route.fulfill({ json: { enrollments: ['theory/da101', 'practice/sql', 'practice/python'].map(course => ({ course, status: 'approved', enrolledAt: 1 })) } }))
  await page.route('**/api/notifications**', route => route.fulfill({ json: { items: [], unreadCount: 0 } }))
  await page.route('**/api/learning/badges', route => route.fulfill({ json: { badges: [] } }))
  await page.route('**/api/learning/garden**', route => route.fulfill({ json: {} }))
  await page.route('**/api/auth/access', route => route.fulfill({ json: { allowed: true } }))
  await page.route('**/api/learning/progress', async route => {
    if (route.request().method() === 'PUT') {
      const value = route.request().postDataJSON() as Entry
      const old = entries.find(entry => entry.course === value.course && entry.lesson === value.lesson)
      if (old) Object.assign(old, value, { code: value.code ?? old.code, completed: old.completed || value.completed, updatedAt: Date.now() })
      else entries.push({ ...value, updatedAt: Date.now() })
      await route.fulfill({ json: { ok: true } })
    } else await route.fulfill({ json: { progress: entries } })
  })
  return entries
}
test('theory completion appears in dashboard and resumes after reload', async ({ page }) => {
  const entries = await setup(page)
  await page.goto('/theory/da101')
  await page.getByRole('button', { name: /Đánh dấu đã học xong|Học xong · sang bài tiếp|Hoàn thành · Nhận [\d.]+ DUA/ }).click()
  await page.getByRole('button',{name:'Bỏ qua',exact:true}).click()
  await expect(page).toHaveURL(new RegExp(`lesson=${da101Lessons[1].id}`))
  await expect(page.locator('article h1')).toHaveText(da101Lessons[1].title)
  await expect(page.getByRole('button', { name: /Đánh dấu đã học xong|Học xong · sang bài tiếp|Hoàn thành · Nhận [\d.]+ DUA/, exact: true })).toBeEnabled()
  await expect.poll(() => entries.filter(entry => entry.completed).length).toBe(1)
  await expect(page.locator('.section-switch')).not.toContainText('Việc học của tôi')
  await page.getByLabel('Menu tài khoản').click()
  await page.getByRole('link', { name: 'Việc học của tôi', exact: true }).click()
  const course = page.locator('.learning-course-card').filter({ has: page.getByRole('heading', { name: courses.find((course: {id: string}) => course.id === 'theory/da101').title, exact: true }) })
  await expect(course).toContainText('1/16 bài hoàn thành')
  await course.getByRole('link', { name: 'Tiếp tục học', exact: true }).click()
  await expect(page.getByRole('button', { name: /Đánh dấu đã học xong|Học xong · sang bài tiếp|Hoàn thành · Nhận [\d.]+ DUA/ })).toBeEnabled()
  const title = await page.locator('article h1').textContent()
  await page.reload()
  await expect(page.locator('article h1')).toHaveText(title!)
})
test('SQL draft survives reload and does not count as completed', async ({ page }) => {
  const entries = await setup(page)
  await page.goto('/practice/sql')
  await page.locator('.cm-content').fill('SELECT 42 AS saved_draft;')
  await expect.poll(() => entries.some(entry => entry.code === 'SELECT 42 AS saved_draft;')).toBe(true)
  await page.reload()
  await expect(page.locator('.cm-content')).toContainText('SELECT 42 AS saved_draft;')
  await page.goto('/my-learning')
  const course = page.locator('.learning-course-card').filter({ has: page.getByRole('heading', { name: courses.find((course: {id: string}) => course.id === 'practice/sql').title, exact: true }) }).filter({ hasText: 'Thực hành' })
  await expect(course).toContainText('0/')
  await course.getByText('Xem tiến độ từng bài', { exact: true }).click()
  await expect(course.locator('.learning-lesson-list')).toContainText('Đang học')
})
test('old local progress migrates without overwriting server code', async ({ page }) => {
  const [remoteLesson, localLesson] = lessons
  await page.addInitScript(({ remoteId, localId }) => {
    localStorage.setItem('data-analyst-lab-completed-v1:progress-student', JSON.stringify([localId]))
    localStorage.setItem('data-analyst-lab-solutions-v1:progress-student', JSON.stringify({ [localId]: 'print(123)', [remoteId]: 'old local code' }))
  }, { remoteId: remoteLesson.id, localId: localLesson.id })
  const entries = await setup(page, [{ course: 'practice/python', lesson: remoteLesson.id, code: 'server code', completed: false, updatedAt: 1000 }])
  await page.goto('/my-learning')
  await expect.poll(() => entries.some(entry => entry.lesson === localLesson.id && entry.completed && entry.code === 'print(123)')).toBe(true)
  expect(entries.find(entry => entry.lesson === remoteLesson.id)?.code).toBe('server code')
})

test('failed sync keeps the draft and retry restores it after reload', async ({ page }) => {
  await setup(page)
  await page.route('**/api/learning/progress', route => route.fulfill({ status: route.request().method() === 'PUT' ? 503 : 200, json: { progress: [] } }))
  await page.goto('/practice/sql')
  await page.locator('.cm-content').fill('SELECT 777 AS offline_draft;')
  await expect(page.locator('.lab-footnote')).toContainText('Chưa đồng bộ được')
  await page.reload()
  await expect(page.locator('.cm-content')).toContainText('SELECT 777 AS offline_draft;')
  const entries = await setup(page)
  await page.getByRole('button', { name: 'Thử đồng bộ lại' }).click()
  await expect.poll(() => entries.some(entry => entry.code === 'SELECT 777 AS offline_draft;')).toBe(true)
})

test('learning dashboard fits mobile screens', async ({ page }) => {
  await setup(page)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/my-learning')
  await expect(page.getByRole('heading', { name: 'Việc học của tôi', exact: true })).toBeVisible()
  const width = await page.evaluate(() => ({ content: document.documentElement.scrollWidth, viewport: window.innerWidth }))
  expect(width.content).toBeLessThanOrEqual(width.viewport)
  await page.screenshot({ path: '/tmp/dua-my-learning-mobile.png', fullPage: true })
})

test('completing the last theory lesson stays on its completed page', async ({ page }) => {
  const entries = await setup(page)
  const last = da101Lessons.at(-1)!
  await page.goto(`/theory/da101?lesson=${last.id}`)
  await page.getByRole('button', { name: /Đánh dấu đã học xong|Học xong · sang bài tiếp|Hoàn thành · Nhận [\d.]+ DUA/, exact: true }).click()
  await expect(page.locator('article h1')).toHaveText(last.title)
  await expect(page.getByRole('button', { name: 'Đã học xong', exact: true })).toBeDisabled()
  await expect.poll(() => entries.some(entry => entry.lesson === last.id && entry.completed)).toBe(true)
})
