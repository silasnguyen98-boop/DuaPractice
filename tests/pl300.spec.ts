import { pl300Images } from '../src/pl300Images'
import { test, expect } from '@playwright/test'
import lessons from '../src/pl300Lessons.json' with { type: 'json' }
const guide = '/certification/power-bi/guide/power-bi'
test.beforeEach(async ({ page }) => {
  await page.route('**/api/auth/session', route => route.fulfill({ json: { configured: true, user: { id: 'pl300-student', name: 'Học viên', email: 'pl300@example.test', image: null, role: 'student' } } }))
  await page.route('**/api/learning/progress', route => route.fulfill({ json: { progress: [] } }))
})
test('PL-300 directory link opens the full guide and lesson history works', async ({ page }) => {
  await page.goto('/certification/python')
  await page.getByRole('link', { name: 'Hướng dẫn: Microsoft Certified: Power BI Data Analyst Associate' }).click()
  await expect(page).toHaveURL(guide)
  await expect(page.locator('.tutorial-round li')).toHaveCount(20)
  await expect(page.locator('.pl300-exam-facts')).toContainText('700 điểm chuẩn hóa')
  await page.getByRole('link', { name: 'Bắt đầu bài đầu tiên' }).click()
  await expect(page).toHaveURL(guide + '?lesson=exam-overview')
  await expect(page.locator('article h1')).toHaveText(lessons[0].title)
  await page.getByRole('link', { name: 'Bài tiếp theo', exact: true }).click()
  await expect(page.locator('article h1')).toHaveText(lessons[1].title)
  await page.reload()
  await expect(page.locator('article h1')).toHaveText(lessons[1].title)
  await page.goBack()
  await expect(page.locator('article h1')).toHaveText(lessons[0].title)
})
test('every PL-300 lesson renders steps, expected results, Microsoft sources without the practice quiz', async ({ page }) => {
  test.setTimeout(90000)
  await page.goto(guide)
  await expect(page.locator('.tutorial-outline')).toBeVisible()
  for (const lesson of lessons) {
    const link = page.locator(`.tutorial-outline a[href="${guide}?lesson=${lesson.id}"]`)
    const toggle = page.locator('.tutorial-outline .knowledge-group-toggle').filter({ hasText: lesson.category })
    if (await toggle.getAttribute('aria-expanded') !== 'true') await toggle.click()
    await link.click()
    await expect(page.locator('article h1')).toHaveText(lesson.title)
    await expect(page.locator('#pl300-steps li').first()).toBeVisible()
    await expect(page.locator('#pl300-expected')).toContainText(lesson.expected)
    await expect(page.locator('.pl300-sources')).toHaveCount(0)
    for (const source of lesson.sources) expect(source.url).toMatch(/^https:\/\/learn.microsoft.com\//)
    await expect(page.locator('.pl300-quiz, #pl300-practice')).toHaveCount(0)
    if (lesson.code) await expect(page.locator('.pl300-code')).toContainText(lesson.code.text)
    const images = page.locator('.pl300-visual img')
    await expect(images).toHaveCount(pl300Images[lesson.id].length)
    for (let index = 0; index < await images.count(); index++) {
      const image = images.nth(index)
      await image.scrollIntoViewIfNeeded()
      await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true)
    }
  }
})
test('completion uses the certification progress course', async ({ page }) => {
  const writes: { course: string; lesson: string; completed: boolean }[] = []
  await page.route('**/api/learning/progress', route => {
    if (route.request().method() === 'PUT') writes.push(route.request().postDataJSON())
    return route.fulfill({ json: { progress: [] } })
  })
  await page.goto(guide + '?lesson=dax-fundamentals')
  await page.getByRole('button', { name: /Đánh dấu đã học xong|Học xong · sang bài tiếp|Hoàn thành · Nhận [\d.]+ DUA/ }).click()
  await expect(page.getByRole('button', { name: 'Đã học xong', exact: true })).toBeDisabled()
  await expect.poll(() => writes.some(value => value.course === 'certification/power-bi' && value.lesson === 'dax-fundamentals' && value.completed)).toBe(true)
})
test('legacy language URL canonicalizes and invalid lesson falls back to overview', async ({ page }) => {
  await page.goto('/certification/python/guide/power-bi?lesson=missing')
  await expect(page).toHaveURL(guide + '?lesson=missing')
  await expect(page.locator('article h1')).toHaveText('Microsoft Certified: Power BI Data Analyst Associate')
})
test('PL-300 fits mobile and sample CSV downloads contain real data', async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(guide + '?lesson=dax-time-intelligence')
  await expect(page.locator('#pl300-lesson')).toBeVisible()
  await page.locator('#pl300-lesson').selectOption('lab-setup')
  await expect(page.locator('article h1')).toHaveText(lessons[1].title)
  const size = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, viewport: window.innerWidth }))
  expect(size.width).toBeLessThanOrEqual(size.viewport)
  const csv = await request.get('/datasets/pl300/Sales.csv')
  expect(csv.ok()).toBe(true)
  expect((await csv.text()).trim().split('\n')).toHaveLength(7)
  const download = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Sales.csv', exact: true }).click()
  expect((await download).suggestedFilename()).toBe('Sales.csv')
  for (const image of await page.locator('.pl300-visual img').all()) {
    await image.scrollIntoViewIfNeeded()
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true)
  }
  await page.locator('.pl300-visual').first().screenshot({ path: '/tmp/dua-pl300-mobile-step.png' })
  await page.screenshot({ path: '/tmp/dua-pl300-mobile.png', fullPage: true })
})
for (const role of ['guest', null]) test(`PL-300 protects full content for ${role ?? 'anonymous'} visitors`, async ({ page }) => {
  await page.route('**/api/auth/session', route => route.fulfill({ json: { configured: true, user: role ? { id: 'guest', name: 'Guest', email: 'guest@example.test', image: null, role } : null } }))
  await page.goto(guide + '?lesson=rls-governance')
  await expect(page.locator('.auth-gate')).toBeVisible()
  await expect(page.locator('.pl300-article')).toHaveCount(0)
})
