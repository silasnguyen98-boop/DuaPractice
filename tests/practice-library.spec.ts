import { test, expect, type Page } from '@playwright/test'
import {readFileSync} from 'node:fs'
import type {CatalogCard} from '../src/theoryCatalog'
const practiceCatalog=JSON.parse(readFileSync(new URL('../src/libraryCards.json',import.meta.url),'utf8')).practice as CatalogCard[]
async function setup(page: Page, member = false) {
  await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:practiceCatalog.map(card=>({id:card.course,title:card.title,mode:card.membersOnly?'approval':'open'}))}}))
  await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:practiceCatalog.map(card=>({course:card.course,status:'approved'}))}}))
  await page.route('**/api/learning/badges',r=>r.fulfill({json:{badges:[]}}))
  await page.route('**/api/notifications**',r=>r.fulfill({json:{items:[],total:0,unreadCount:0}}))
  await page.route('**/api/learning/garden',r=>r.fulfill({json:{garden:{coins:0,version:1}}}))

  await page.route('**/api/auth/session', route => route.fulfill({ json: { configured: true, user: member ? { id: 'practice-student', name: 'Học viên', email: 'student@example.test', role: 'student' } : null } }))
  await page.route('**/api/learning/progress', route => route.fulfill({ json: { progress: [] } }))
}
for (const width of [1440, 390]) test(`practice library shows real tracks and works at ${width}px`, async ({ page }) => {
  await setup(page)
  await page.setViewportSize({ width, height: 900 })
  await page.goto('/theory')
  await page.getByRole('link', { name: 'Thực hành', exact: true }).click()
  await expect(page).toHaveURL('/practice')
  await expect(page.getByRole('heading', { name: 'Chọn bài thực hành Data' })).toBeVisible()
  await expect(page.locator('.theory-course-card')).toHaveCount(practiceCatalog.length)
  await expect(page.locator('.theory-library-section')).toHaveCount(1)
  for (const card of practiceCatalog) {
    await expect(page.getByRole('link', { name: `${card.title} · ${card.lessons.length} bài học`, exact: true })).toHaveAttribute('href', `${card.path}?lesson=${card.lessons[0].id}`)
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.getByRole('button', { name: 'SQL', exact: true }).click()
  await expect(page).toHaveURL('/practice?subject=sql')
  await expect(page.locator('.theory-course-card')).toHaveCount(practiceCatalog.filter(card => card.subject === 'sql').length)
  await page.reload()
  await expect(page.locator('.theory-course-card')).toHaveCount(practiceCatalog.filter(card => card.subject === 'sql').length)
  await page.getByRole('searchbox', { name: 'Tìm lớp học' }).fill('SQL cơ bản')
  await expect(page.locator('.theory-course-card')).toHaveCount(1)
  await page.screenshot({ path: `/tmp/dua-practice-library-${width}.png`, fullPage: true })
})
test('basic practice cards open the real exercise and resume saved progress', async ({ page }) => {
  await setup(page, true)
  const card = practiceCatalog.find(card => card.id === 'sql-basic')!
  const lesson = card.lessons[1]
  await page.route('**/api/learning/progress', route => route.fulfill({ json: { progress: [
    { course: card.course, lesson: card.lessons[0].id, completed: true, updatedAt: 100 },
    { course: card.course, lesson: lesson.id, completed: false, updatedAt: 200 },
  ] } }))
  await page.goto('/practice')
  const link = page.getByRole('link', { name: `${card.title} · ${card.lessons.length} bài học`, exact: true })
  await expect(link).toContainText(`1/${card.lessons.length} hoàn thành`)
  await expect(link).toHaveAttribute('href', `${card.path}?lesson=${lesson.id}`)
  await link.click()
  await expect(page).toHaveURL(`${card.path}?lesson=${lesson.id}`)
  await expect(page.getByRole('heading', { name: lesson.title, exact: true })).toBeVisible()
  await expect(page.locator('.theory-course-context a')).toHaveAttribute('href', '/practice')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})
