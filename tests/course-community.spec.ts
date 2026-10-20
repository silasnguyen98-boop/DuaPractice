import {test, expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
const courses = JSON.parse(readFileSync(new URL('../server/course-catalog.json', import.meta.url), 'utf8'))
const practiceCards = JSON.parse(readFileSync(new URL('../server/practice-catalog.json', import.meta.url), 'utf8'))
for (const width of [1440,390]) test(`popular classes and student photos at ${width}px`, async ({page}) => {
  await page.setViewportSize({width,height:1000})
  await page.route('**/api/auth/session', r => r.fulfill({json:{configured:true,user:null}}))
  await page.route('**/api/learning/courses', r => r.fulfill({json:{courses:courses.map((course:{id:string}) => ({...course,participantCount:course.id==='practice/python'?55:12,isPopular:course.id==='practice/python',participantAvatars:course.id==='practice/python'?['https://photos.test/1','https://photos.test/2','https://photos.test/3']:[]})),practiceCards}}))
  await page.route('https://photos.test/*', r => r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><circle cx="12" cy="12" r="12" fill="#79b492"/></svg>'}))
  await page.goto('/practice')
  const card = page.locator('.theory-course-item').filter({has:page.locator('h3',{hasText:/^Python cơ bản$/})})
  await expect(page.getByText('Phổ biến',{exact:true})).toHaveCount(1)
  await expect(card.locator('.course-participant-avatars img')).toHaveCount(3)
  await expect(card.locator('.theory-course-participants')).toContainText('55 người tham gia')
  await page.getByRole('searchbox',{name:'Tìm lớp học'}).fill('Python cơ bản')
  await expect(page.getByText('Phổ biến',{exact:true})).toHaveCount(1)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({path:`/tmp/dua-course-community-${width}.png`,fullPage:true})
})
