import {test, expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
const courses = JSON.parse(readFileSync(new URL('../server/course-catalog.json', import.meta.url), 'utf8'))
const practiceCards = JSON.parse(readFileSync(new URL('../server/practice-catalog.json', import.meta.url), 'utf8'))

for (const width of [1600, 1440, 390]) test(`practice cards use concise levels and pricing labels at ${width}px`, async ({page}) => {
  await page.route('**/api/auth/session', r => r.fulfill({json:{configured:true, user:null}}))
  await page.route('**/api/learning/enrollments', r => r.fulfill({json:{enrollments:[]}}))
  await page.route('**/api/learning/courses', r => r.fulfill({json:{courses:courses.map((course: {id:string}) => ({...course, mode:'open', pricing:['practice/python','practice/sql'].includes(course.id) ? 'free' : null})), practiceCards}}))
  await page.setViewportSize({width,height:1000})
  await page.goto('/practice')
  await expect(page.locator('.theory-course-item')).toHaveCount(practiceCards.length)
  await expect(page.getByText('Cơ bản đến ứng dụng', {exact:true})).toHaveCount(0)
  await expect(page.getByText('Học phí đang cập nhật', {exact:true})).toHaveCount(0)
  await expect(page.locator('.course-price').filter({hasText:'Đang cập nhật'})).toHaveCount(practiceCards.length-2)
  await expect(page.locator('.course-price').filter({hasText:'Miễn phí'})).toHaveCount(2)
  for (const card of await page.locator('.theory-course-item').all()) {
    const title = await card.locator('h3').boundingBox(), price = await card.locator('.course-price').boundingBox()
    expect(title).not.toBeNull(); expect(price).not.toBeNull()
    const overlaps = title!.x < price!.x + price!.width && title!.x + title!.width > price!.x && title!.y < price!.y + price!.height && title!.y + title!.height > price!.y
    expect(overlaps).toBe(false)
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({path:`/tmp/dua-course-labels-${width}.png`,fullPage:true})
})
