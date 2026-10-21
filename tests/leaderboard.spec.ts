import { test, expect, type Page } from '@playwright/test'
const entries = Array.from({ length: 12 }, (_, index) => ({ rank: index + 1, name: `Học viên ${index + 1}`, points: 120 - index * 10, completed: 12 - index, sqlCompleted: 12 - index, pythonCompleted: 0, isCurrentUser: false }))
const current = { rank: 25, name: 'Bình', points: 10, completed: 1, sqlCompleted: 1, pythonCompleted: 0, isCurrentUser: true }
async function auth(page: Page, signedIn = true) {
  await page.route('**/api/auth/session', route => route.fulfill({ json: { configured: true, user: signedIn ? { id: 'viewer', name: 'Bình', email: 'binh@example.test', role: 'student' } : null } }))
  await page.route('**/api/learning/courses', r => r.fulfill({json:{courses:[]}}))
  await page.route('**/api/learning/enrollments', r => r.fulfill({json:{enrollments:[]}}))
  await page.route('**/api/learning/badges', r => r.fulfill({json:{badges:[]}}))
  await page.route('**/api/notifications**', r => r.fulfill({json:{items:[],total:0,unreadCount:0}}))
  await page.route('**/api/learning/garden', r => r.fulfill({json:{garden:{coins:0,version:0}}}))
  await page.route('**/api/learning/progress', route => route.fulfill({ json: { progress: [] } }))
}
for (const width of [1440, 390]) test(`overall leaderboard shows top 3, top 4–10 and personal rank at ${width}px`, async ({ page }) => {
  await auth(page)
  await page.setViewportSize({ width, height: 900 })
  await page.route('**/api/learning/leaderboard?subject=all*', route => route.fulfill({ json: { entries, currentUser: current, total: 25, pointsPerLesson: 10 } }))
  await page.goto('/theory')
  await page.getByRole('link', { name: 'BXH', exact: true }).click()
  await expect(page).toHaveURL('/leaderboard')
  await expect(page.locator('.leaderboard-podium-card')).toHaveCount(3)
  await expect(page.getByRole('columnheader',{name:'Điểm DUA',exact:true})).toHaveCount(2)
  await expect(page.getByRole('region', { name: 'Top 3' })).toBeVisible()
  await expect(page.locator('.leaderboard-podium-section h2, .podium-rank')).toHaveCount(0)
  const first = await page.locator('.podium-1').boundingBox()
  const second = await page.locator('.podium-2').boundingBox()
  const third = await page.locator('.podium-3').boundingBox()
  expect(first && second && third).toBeTruthy()
  expect(first!.y).toBeLessThan(second!.y)
  expect(first!.y).toBeLessThan(third!.y)
  expect(first!.x + first!.width / 2).toBeGreaterThan(second!.x + second!.width / 2)
  expect(first!.x + first!.width / 2).toBeLessThan(third!.x + third!.width / 2)
  await expect(page.locator('.leaderboard-top-ten tbody tr')).toHaveCount(7)
  await expect(page.locator('.leaderboard-top-ten')).toContainText('Học viên 10')
  await expect(page.locator('.leaderboard-top-ten')).not.toContainText('Học viên 11')
  const mine = page.getByRole('region', { name: 'Vị trí của bạn' })
  await expect(mine).toContainText('#25')
  await expect(mine).toContainText('Bình')
  await expect(mine).toContainText('10')
  await expect(page.getByRole('navigation', { name: 'Môn thực hành' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Quy tắc xếp hạng', exact: true }).click()
  await expect(page.getByRole('dialog')).toContainText('Mua hạt giống, mở đất hoặc trang trí không trừ điểm xếp hạng')
  await page.getByRole('button', { name: 'Đã hiểu' }).click()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: `/tmp/dua-overall-board-${width}.png`, fullPage: true })
})
test('empty, failure, retry and signed-out states are clear', async ({ page }) => {
  await auth(page)
  let fail = true
  await page.route('**/api/learning/leaderboard?*', route => route.fulfill(fail ? { status: 500, json: {} } : { json: { entries: [], currentUser: null, total: 0, pointsPerLesson: 10 } }))
  await page.goto('/leaderboard')
  await expect(page.getByRole('alert')).toContainText('Chưa tải được')
  fail = false
  await page.getByRole('button', { name: 'Thử lại', exact: true }).click()
  await expect(page.getByRole('region', { name: 'Bảng xếp hạng', exact: true })).toBeVisible()
  await expect(page.locator('.leaderboard-vacant')).toHaveCount(10)
  await expect(page.getByRole('region', { name: 'Vị trí của bạn' })).toContainText('Chưa xếp hạng')
  await auth(page, false)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Học cùng mọi người' })).toBeVisible()
  await expect(page.locator('.leaderboard-table')).toHaveCount(0)
})

test('top ten remains above personal position when only one learner has points', async ({ page }) => {
  await auth(page)
  await page.route('**/api/learning/leaderboard?subject=all*', route => route.fulfill({ json: { entries: [entries[0]], currentUser: current, total: 1, pointsPerLesson: 10 } }))
  await page.goto('/leaderboard')
  await expect(page.locator('.leaderboard-podium-card')).toHaveCount(3)
  await expect(page.getByRole('columnheader',{name:'Điểm DUA',exact:true})).toHaveCount(2)
  await expect(page.locator('.leaderboard-top-ten tbody tr')).toHaveCount(7)
  await expect(page.locator('.leaderboard-vacant')).toHaveCount(9)
  await expect(page.locator('.leaderboard-position')).toContainText('Bình')
  const top = await page.locator('.leaderboard-top-group').boundingBox()
  const mine = await page.locator('.leaderboard-position').boundingBox()
  expect(top!.y + top!.height).toBeLessThanOrEqual(mine!.y)
})

test('period filters refresh both top ten and personal DUA', async ({ page }) => {
  await auth(page)
  await page.route('**/api/learning/leaderboard?*', route => {
    const period = new URL(route.request().url()).searchParams.get('period')!
    const points = { all: 40, week: 10, month: 20, year: 30 }[period]!
    return route.fulfill({ json: { entries: [{ ...current, rank: 1, points }], currentUser: { ...current, rank: 1, points }, total: 1, pointsPerLesson: 10 } })
  })
  await page.goto('/leaderboard')
  for (const [label, score] of [['Tuần', 10], ['Tháng', 20], ['Năm', 30], ['Tổng', 40]] as const) {
    await page.getByRole('button', { name: label, exact: true }).click()
    await expect(page.locator('.leaderboard-position tbody td:last-child')).toHaveText(String(score))
    await expect(page.locator('.podium-1 .podium-xp')).toContainText(String(score))
  }
})

test('top three use Google avatars and fall back when an image fails', async ({ page }) => {
  await auth(page)
  await page.route('https://lh3.googleusercontent.com/test-good', route => route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32" fill="green"/></svg>' }))
  await page.route('https://lh3.googleusercontent.com/test-bad', route => route.abort())
  const people = entries.slice(0, 3).map((entry, index) => ({ ...entry, image: index === 0 ? 'https://lh3.googleusercontent.com/test-good' : index === 1 ? 'https://lh3.googleusercontent.com/test-bad' : null }))
  await page.route('**/api/learning/leaderboard?*', route => route.fulfill({ json: { entries: people, currentUser: current, total: 3, pointsPerLesson: 10 } }))
  await page.goto('/leaderboard')
  await expect(page.locator('.podium-1 .podium-avatar img')).toHaveAttribute('src', people[0].image!)
  await expect(page.locator('.podium-2 .podium-avatar')).toHaveText('H')
  await expect(page.locator('.podium-3 .podium-avatar')).toHaveText('H')
})


test('DUA ranking refreshes after a garden change or returning to the page',async({page})=>{
 await auth(page)
 let points=18
 await page.route('**/api/learning/leaderboard?*',route=>route.fulfill({json:{entries:[{...current,rank:1,points}],currentUser:{...current,rank:1,points},total:1}}))
 await page.goto('/leaderboard')
 const score=page.locator('.leaderboard-position tbody td:last-child')
 await expect(score).toHaveText('18')
 points=36
 await page.evaluate(()=>window.dispatchEvent(new CustomEvent('datalab-garden-changed')))
 await expect(score).toHaveText('36')
 points=54
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await expect(score).toHaveText('54')
})
