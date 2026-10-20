import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { roadmapStages } from '../src/roadmapContent'

const catalog = JSON.parse(readFileSync(new URL('../server/course-catalog.json', import.meta.url), 'utf8')) as { id: string; path: string }[]
const lessons = JSON.parse(readFileSync(new URL('../server/ranking-catalog.json', import.meta.url), 'utf8')) as Record<string, string[]>

async function setup(page: Page, signedIn = false) {
  await page.route('**/api/auth/session', route => route.fulfill({ json: { configured: true, user: signedIn ? { id: 'roadmap-learner', name: 'An', email: 'an@example.test', role: 'guest' } : null } }))
  await page.route('**/api/learning/courses', route => route.fulfill({ json: { courses: catalog } }))
  await page.route('**/api/learning/enrollments', route => route.fulfill({ json: { enrollments: [] } }))
  await page.route('**/api/learning/progress', route => route.fulfill({ json: { progress: [
    { course: 'theory/sql-advanced', lesson: lessons['theory/sql-advanced'][0], completed: true, updatedAt: 1 },
    { course: 'practice/sql-advanced', lesson: lessons['practice/sql-advanced'][0], completed: true, updatedAt: 1 },
    { course: 'theory/ai', lesson: lessons['theory/ai'][0], completed: true, updatedAt: 1 },
  ] } }))
}

for (const width of [1440, 390]) test(`roadmap links each stage to available courses at ${width}px`, async ({ page }) => {
  await setup(page)
  await page.setViewportSize({ width, height: 1000 })
  await page.goto('/roadmap')
  const nodes = page.locator('.rm-node')
  await expect(nodes).toHaveCount(8)
  for (let index = 0; index < 8; index++) {
    await nodes.nth(index).click()
    const dialog = page.getByRole('dialog')
    const links = dialog.locator('.rm-course-link')
    expect(await links.count()).toBeGreaterThan(0)
    for (const href of await links.evaluateAll(elements => elements.map(element => element.getAttribute('href')))) {
      expect(catalog.some(course => course.path === href)).toBe(true)
    }
    if (index === 2) {
      await expect(dialog.locator('a[href="/theory/sql"]')).toBeVisible()
      await expect(dialog.locator('a[href="/theory/sql-advanced"]')).toBeVisible()
      await expect(dialog.locator('a[href="/practice/sql-advanced"]')).toBeVisible()
    }
    if (index === 5) await expect(dialog.locator('a[href="/theory/python-data-analyst-advanced"]')).toBeVisible()
    if (index === 6) {
      await expect(dialog.locator('a[href="/certification/power-bi/guide/power-bi"]')).toBeVisible()
      await expect(dialog.locator('a[href="/theory/power-bi"]')).toHaveCount(0)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.getByRole('button', { name: 'Đóng chi tiết lộ trình' }).click()
  }
  await page.locator('.rm-node').nth(2).click()
  await page.locator('.rm-course-link[href="/theory/sql-advanced"]').click()
  await expect(page).toHaveURL(/\/theory\/sql-advanced$/)
  await expect(page.getByRole('heading', { name: 'Ghi danh để bắt đầu học' })).toBeVisible()
})

test('roadmap progress includes advanced courses and excludes unrelated lessons', async ({ page }) => {
  await setup(page, true)
  await page.goto('/roadmap')
  const sql = page.locator('.rm-stage').filter({ has: page.locator('#rm-stage-sql') })
  const total = ['theory/sql', 'practice/sql', 'theory/sql-advanced', 'practice/sql-advanced'].reduce((sum, id) => sum + lessons[id].length, 0)
  await expect(sql.locator('.rm-course-progress')).toHaveText(`2/${total} bài trong chặng hoàn thành`)
  await sql.locator('.rm-node').click()
  await expect(page.locator('.rm-course-link[href="/theory/sql-advanced"] small')).toContainText('1 hoàn thành')
  await page.getByRole('button', { name: 'Đánh dấu hoàn thành chặng' }).click()
  await expect(page.getByRole('button', { name: /Đã hoàn thành chặng/ })).toHaveAttribute('aria-pressed', 'true')
})

test('every available roadmap topic references an existing lesson', () => {
  for (const topic of roadmapStages.flatMap(stage => stage.groups.flatMap(group => group.topics))) {
    if (topic.content) {
      expect(lessons[topic.content.course], topic.title).toContain(topic.content.lesson)
    }
  }
})

for (const width of [1440, 390]) test(`unfinished topics show updating and available topics open lessons at ${width}px`, async ({ page }) => {
  await setup(page)
  await page.setViewportSize({ width, height: 1000 })
  await page.goto('/roadmap')
  const dialog = page.getByRole('dialog')
  for (const name of ['Quyền riêng tư & chia sẻ', 'Từ điển dữ liệu', 'Notebook & script', 'README & tài liệu bàn giao']) {
    await page.getByRole('button', { name, exact: true }).click()
    await expect(dialog.getByRole('heading', { name, exact: true })).toBeVisible()
    await expect(dialog.getByRole('status')).toContainText('Đang cập nhật')
    await expect(dialog.getByRole('link')).toHaveCount(0)
    await expect(dialog.getByRole('button', { name: 'Đánh dấu hoàn thành chặng' })).toHaveCount(0)
    await page.getByRole('button', { name: 'Đóng chi tiết lộ trình' }).click()
  }
  await page.getByRole('button', { name: 'Window functions', exact: true }).click()
  await expect(dialog.getByRole('status')).toHaveCount(0)
  const link = dialog.getByRole('link')
  await expect(link).toHaveAttribute('href', '/theory/sql-advanced?lesson=sql-da-advanced-01-01')
  await link.click()
  await expect(page).toHaveURL(/\/theory\/sql-advanced\?lesson=sql-da-advanced-01-01$/)
})
