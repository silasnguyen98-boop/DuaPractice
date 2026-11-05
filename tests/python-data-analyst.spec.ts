import { test, expect, type Page } from '@playwright/test'
import { pythonDataAnalystLessons as lessons, pythonDataAnalystTracks as tracks } from '../src/pythonDataAnalystLessons'
import { practiceCatalog } from '../src/practiceCatalog'
import { parseRoute, routePath, normalizeRoute } from '../src/routeModel'

async function setup(page: Page, progress: object[] = []) {
  await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[{id:'practice/python-data-analyst',title:'Python cho Data Analyst',mode:'approval',pricing:'members'},{id:'practice/python',title:'Python cơ bản',mode:'open',pricing:'free'}]}}))
  await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[{course:'practice/python-data-analyst',status:'approved'},{course:'practice/python',status:'approved'}]}}))
  await page.route('**/api/auth/session', route => route.fulfill({ json: { configured: true, user: { id: 'da-student', name: 'Học viên', email: 'student@example.test', role: 'student' } } }))
  await page.route('**/api/learning/progress', route => route.fulfill({ json: { progress } }))
  await page.route('**/api/auth/access', route => route.fulfill({ json: { allowed: true } }))
}

test('DA course has a distinct route, 16 groups and 160 exercises', () => {
  expect(lessons).toHaveLength(160)
  expect(tracks).toHaveLength(16)
  expect(new Set(lessons.map(lesson => lesson.id)).size).toBe(160)
  expect(tracks.map(track => lessons.filter(lesson => lesson.track === track.id).length)).toEqual([10, 8, 12, 12, 10, 8, 10, 12, 8, 8, 12, 12, 10, 10, 6, 12])
  expect(practiceCatalog.find(card => card.id === 'python-data-analyst')?.lessons).toHaveLength(160)
  expect(practiceCatalog.find(card => card.id === 'python-basic')?.lessons).toHaveLength(158)
  const route = parseRoute('/practice/python-data-analyst/')
  expect(route.language).toBe('python')
  expect(routePath(route)).toBe('/practice/python-data-analyst')
  expect(routePath({ ...route, language: 'sql' })).toBe('/practice/sql')
  expect(normalizeRoute({ ...route, section: 'knowledge' }).practiceCourse).toBeUndefined()
})

for (const width of [1440, 390]) test(`DA curriculum navigation and four competencies at ${width}px`, async ({ page }) => {
  await setup(page)
  await page.setViewportSize({ width, height: 900 })
  await page.goto('/practice?subject=python')
  await expect(page.locator('.theory-course-card')).toHaveCount(practiceCatalog.filter(card => card.subject === 'python').length)
  await page.getByRole('link', { name: 'Python cho Data Analyst · 160 bài học', exact: true }).click()
  await expect(page).toHaveURL(/\/practice\/python-data-analyst\?lesson=py-da-python-analysis-01/)
  await expect(page.locator('.lesson-panel h1')).toHaveText('Doanh thu bằng Python', { timeout: 15000 })
  await expect(page.locator('.python-da-intro article')).toHaveCount(4)
  const groups = page.locator(width > 850 ? '.track-link' : '.track-tabs button')
  await expect(groups).toHaveCount(16)
  await groups.nth(13).click()
  await expect(page.locator('.lesson-panel h1')).toHaveText('Total Revenue')
  await page.getByRole('button', { name: 'Bài tiếp', exact: true }).click()
  await expect(page.locator('.lesson-panel h1')).toHaveText('Gross Profit')
  await page.reload()
  await expect(page.locator('.lesson-panel h1')).toHaveText('Gross Profit')
  await groups.last().click()
  await expect(page.locator('.lesson-count')).toContainText('/ 160')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: `/tmp/python-da-${width}.png`, fullPage: true })
})

test('DA progress resumes separately from Python basic and survives browser navigation', async ({ page }) => {
  const da = lessons.find(lesson => lesson.id === 'py-da-metrics-08')!
  const writes: { course: string; lesson: string }[] = []
  await setup(page, [
    { course: 'practice/python', lesson: 'py-basic-strings-01', completed: true, updatedAt: 500 },
    { course: 'practice/python-data-analyst', lesson: da.id, completed: false, updatedAt: 100 },
  ])
  await page.route('**/api/learning/progress', route => {
    if (route.request().method() === 'PUT') { writes.push(route.request().postDataJSON()); return route.fulfill({ json: { ok: true } }) }
    return route.fulfill({ json: { progress: [
      { course: 'practice/python', lesson: 'py-basic-strings-01', completed: true, updatedAt: 500 },
      { course: 'practice/python-data-analyst', lesson: da.id, completed: false, updatedAt: 100 },
    ] } })
  })
  await page.goto('/practice?subject=python')
  const link = page.getByRole('link', { name: 'Python cho Data Analyst · 160 bài học', exact: true })
  await expect(link).toHaveAttribute('href', `/practice/python-data-analyst?lesson=${da.id}`)
  await link.click()
  await expect(page.locator('.lesson-panel h1')).toHaveText('Customer Retention Rate')
  await expect.poll(() => writes.some(write => write.course === 'practice/python-data-analyst' && write.lesson === da.id)).toBe(true)
  await page.goto('/practice/python')
  await expect(page.locator('.lesson-panel h1')).toHaveText('Ký tự đầu')
  await expect(page.locator('.lesson-count')).toContainText('/ 158')
  await page.goBack()
  await expect(page.locator('.lesson-panel h1')).toHaveText('Customer Retention Rate')
})

test('browser Python grades Excel, cleaning, retention and a real chart', async ({ page }) => {
  test.setTimeout(240000)
  await setup(page)
  const cases = ['py-da-pandas-08', 'py-da-cleaning-04', 'py-da-metrics-08', 'py-da-visualization-04']
  await page.goto(`/practice/python-data-analyst?lesson=${cases[0]}`)
  for (const id of cases) {
    const lesson = lessons.find(lesson => lesson.id === id)!
    const groupIndex = tracks.findIndex(track => track.id === lesson.track)
    await page.locator('.track-link').nth(groupIndex).click()
    await page.locator('.track-lesson-list .lesson-link').filter({ hasText: lesson.title }).click()
    const editor = page.locator('.lab-panel > .python-editor .cm-content')
    const content = await editor.count() ? editor : page.locator('.lab-panel .cm-content').first()
    await content.click()
    await content.press('ControlOrMeta+A')
    await page.keyboard.insertText(lesson.answer)
    await page.getByRole('button', { name: 'Kiểm tra bài', exact: true }).click()
    await expect(page.locator('.success-banner, .output-error')).toBeVisible({ timeout: 150000 })
    await expect(page.locator('.output-error')).toHaveCount(0)
    await expect(page.locator('.success-banner')).toBeVisible()
    if (lesson.plotting) await expect(page.locator('.plot-panel img')).toBeVisible()
  }
})
