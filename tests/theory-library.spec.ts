import { test, expect, type Page } from '@playwright/test'
import {readFileSync} from 'node:fs'
import type {CatalogCard} from '../src/theoryCatalog'
const allCards=JSON.parse(readFileSync(new URL('../src/libraryCards.json',import.meta.url),'utf8')).theory as CatalogCard[]
const learningCourses=JSON.parse(readFileSync(new URL('../src/courseSummaries.json',import.meta.url),'utf8')) as {id:string;lessons:{id:string;title:string}[]}[]
const theoryCatalog = allCards.filter(card => card.group !== 'practice')
async function setup(page: Page, signedIn = false) {
  await page.route('**/api/auth/session', route => route.fulfill({ json: { configured: true, user: signedIn ? { id: 'library-student', name: 'Học viên', email: 'library@example.test', image: null, role: 'student' } : null } }))
  await page.route('**/api/learning/progress', route => route.fulfill({ json: { progress: [] } }))
}
test('Theory opens a public course library with real lesson counts and working course links', async ({ page }) => {
  await setup(page)
  await page.goto('/practice/sql')
  await page.getByRole('navigation',{name:'Điều hướng chính'}).getByRole('link', { name: 'Tự học', exact: true }).click()
  await expect(page).toHaveURL('/theory')
  await expect(page.getByRole('heading', { name: 'Tự học', exact: true })).toBeVisible()
  await expect(page.locator('.theory-library-section')).toHaveCount(4)
  await expect(page.locator('.theory-course-card')).toHaveCount(theoryCatalog.length)
  await expect(page.getByRole('heading', { name: 'Tư duy trực quan hóa', exact: true })).toHaveCount(0)
  const statistics = learningCourses.find(course => course.id === 'theory/statistics')!
  await expect(page.getByRole('link', { name: `Xác suất & thống kê · ${statistics.lessons.length} bài học`, exact: true })).toBeVisible()
  const sql = theoryCatalog.find(card => card.id === 'sql')!
  const link = page.getByRole('link', { name: `${sql.title} · ${sql.lessons.length} bài học`, exact: true })
  await expect(link).toHaveAttribute('href', '/theory/sql?lesson=' + sql.lessons[0].id)
  await link.click()
  await expect(page.locator('.knowledge-article h1')).toHaveText(sql.lessons[0].title)
})
test('subject filters, group focus, search, refresh and browser history work', async ({ page }) => {
  await setup(page)
  await page.goto('/theory')
  const subjects = page.getByRole('navigation', { name: 'Lọc môn học' })
  await subjects.getByRole('button', { name: 'SQL', exact: true }).click()
  await expect(subjects.getByRole('button', { name: 'SQL', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#library-tools .theory-course-card').first()).toBeVisible()
  await expect(page.locator('#library-mindset')).toHaveCount(0)
  await expect(page).toHaveURL('/theory?subject=sql')
  const recommendations = page.getByRole('complementary', { name: 'Lộ trình đề xuất cho người mới' })
  await expect(recommendations.getByRole('button')).toHaveCount(3)
  await recommendations.getByRole('button', { name: /^Học công cụ/ }).click()
  await expect(page).toHaveURL('/theory?group=tools')
  await page.goBack()
  await expect(page).toHaveURL('/theory?subject=sql')
  await page.getByRole('button', { name: 'Xem tất cả: Học công cụ' }).click()
  await expect(page.locator('.theory-library-section')).toHaveCount(1)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Học công cụ', exact: true })).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL('/theory?subject=sql')
  await expect(subjects.getByRole('button', { name: 'SQL', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('searchbox', { name: 'Tìm lớp học' }).fill('không có khóa nào 123')
  await expect(page.getByRole('heading', { name: 'Chưa tìm thấy lớp học phù hợp' })).toBeVisible()
  await page.getByRole('button', { name: 'Xem tất cả lớp học' }).click()
  await expect(page.locator('#library-mindset .theory-course-card').first()).toBeVisible()
})
test('progress cards resume the latest unfinished lesson in the correct course', async ({ page }) => {
  await setup(page, true)
  const python = theoryCatalog.find(card => card.id === 'python')!
  await page.route('**/api/learning/progress', route => route.fulfill({ json: { progress: [
    { course: python.course, lesson: python.lessons[0].id, completed: true, updatedAt: 100 },
    { course: python.course, lesson: python.lessons[1].id, completed: false, updatedAt: 200 },
  ] } }))
  await page.goto('/theory')
  const card = page.getByRole('link', { name: `${python.title} · ${python.lessons.length} bài học`, exact: true })
  await expect(card).toContainText(`1/${python.lessons.length} hoàn thành`)
  await expect(card).toHaveAttribute('href', '/theory/python?lesson=' + python.lessons[1].id)
})
for (const width of [1440, 390]) test(`library images and layout render at ${width}px`, async ({ page }) => {
  await setup(page)
  await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 })
  await page.goto('/theory')
  await expect(page.locator('.theory-course-card')).toHaveCount(theoryCatalog.length)
  await expect(page.locator('.theory-course-cover')).toHaveCount(theoryCatalog.length)
  await expect(page.locator('.theory-course-cover img')).toHaveCount(0)
  await expect(page.locator('.course-cover-graphic')).toHaveCount(theoryCatalog.length)
  const size = await page.evaluate(() => ({ content: document.documentElement.scrollWidth, viewport: window.innerWidth }))
  expect(size.content).toBeLessThanOrEqual(size.viewport)
  await page.evaluate(() => window.scrollTo(0,0))
  await page.screenshot({ path: `/tmp/dua-theory-library-${width}.png`, fullPage: true })
})

test('practice stays out of the library and every case opens an update popup', async ({ page }) => {
  await setup(page)
  await page.goto('/theory')
  await expect(page.getByRole('heading', { name: 'Luyện tập', exact: true })).toHaveCount(0)
  for (const card of theoryCatalog.filter(card => card.group === 'cases')) {
    const trigger = page.getByRole('button', { name: `${card.title} · ${card.lessons.length} bài học`, exact: true })
    await trigger.click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByRole('heading', { name: 'Chương trình học đang cập nhật' })).toBeVisible()
    await expect(dialog).toContainText(card.title)
    await expect(page).toHaveURL('/theory')
    await dialog.getByRole('button', { name: 'Đã hiểu', exact: true }).click()
    await expect(dialog).not.toBeVisible()
    await expect(trigger).toBeFocused()
  }
})

for (const width of [1440, 390]) test(`course identity stays consistent inside statistics lessons at ${width}px`, async ({ page }) => {
  await setup(page)
  await page.setViewportSize({ width, height: 900 })
  await page.goto('/theory')
  const course = allCards.find(card => card.id === 'statistics')!
  await page.getByRole('link', { name: `${course.title} · ${course.lessons.length} bài học`, exact: true }).click()
  await expect(page.locator('.theory-course-context strong')).toHaveText(course.title)
  await expect(page.locator('.ai-doc-breadcrumb')).toContainText(course.title)
  await expect(page.locator('.ai-doc-header h1')).toHaveText(course.lessons[0].title)
  await expect(page.locator('.theory-course-context a')).toHaveAttribute('href', '/theory')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('each learning purpose has independent level filters and current courses are basic', async ({ page }) => {
  await setup(page)
  await page.goto('/theory')
  const mindset = page.locator('#library-mindset')
  const tools = page.locator('#library-tools')
  await expect(page.locator('.theory-level-filters')).toHaveCount(4)
  for (const card of theoryCatalog) expect(card.level).toBe('Cơ bản')
  await mindset.getByRole('button', { name: 'Trung cấp', exact: true }).click()
  await expect(mindset.locator('.theory-course-card')).toHaveCount(0)
  await expect(mindset.getByRole('status')).toContainText('Chưa có lớp học ở mức trung cấp')
  await expect(tools.locator('.theory-course-card')).toHaveCount(theoryCatalog.filter(card => card.group === 'tools').length)
  await tools.getByRole('button', { name: 'Nâng cao', exact: true }).click()
  await expect(tools.getByRole('status')).toContainText('Chưa có lớp học ở mức nâng cao')
  await mindset.getByRole('button', { name: 'Cơ bản', exact: true }).click()
  await expect(mindset.locator('.theory-course-card')).toHaveCount(theoryCatalog.filter(card => card.group === 'mindset').length)
  await tools.getByRole('button', { name: 'Tất cả', exact: true }).click()
  await expect(tools.locator('.theory-course-card')).toHaveCount(theoryCatalog.filter(card => card.group === 'tools').length)
})
