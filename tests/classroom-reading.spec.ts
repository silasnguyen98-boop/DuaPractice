import {test,expect} from '@playwright/test'
import {mockEnrolledLearner} from './enrolled-fixture'
for(const width of [1440,390])test(`classroom shows lesson progress, outline and explicit completion at ${width}px`,async({page})=>{
 await mockEnrolledLearner(page);await page.setViewportSize({width,height:1000})
 await page.route('**/api/notifications?**',r=>r.fulfill({json:{items:[],unreadCount:0}}))
 const progress=[{course:'theory/growth-analytics',lesson:'growth-01',completed:true,updatedAt:1}]
 await page.route('**/api/learning/progress',r=>{
  if(r.request().method()==='PUT')return r.fulfill({json:{ok:true}})
  return r.fulfill({json:{progress}})
 })
 await page.goto('/theory/growth-analytics?lesson=growth-02')
 const bar=page.getByRole('region',{name:'Tiến độ lớp học'})
 await expect(bar).toContainText(/1\s*\/\s*24/)
 await expect(page.getByRole('progressbar',{name:'Tiến độ hoàn thành lớp'})).toHaveAttribute('value','1')
 await expect(page.locator('.classroom-lesson-state')).toHaveText('Đang học')
 await expect(page.locator('.classroom-lesson-map')).toHaveCount(0)
 if(width>850){
  await expect(page.locator('.unified-course-summary')).toBeVisible()
  await expect(page.locator('.unified-course-cover')).toContainText('Growth Analytics')
  await expect(page.locator('.current-group .knowledge-topic').first()).toBeVisible()
 }else await expect(page.locator('#thinking-lesson')).toBeVisible()
 await expect(page.getByRole('navigation',{name:'Các phần trong bài'})).toHaveCount(0)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/dua-classroom-two-column-growth-${width}.png`,fullPage:false})
 await page.getByRole('button',{name:/Đánh dấu đã học xong|Học xong · sang bài tiếp|Hoàn thành · Nhận [\d.]+ DUA/,exact:true}).click()
 await expect(bar).toContainText(/2\s*\/\s*24/)
 await expect(page.locator('.classroom-lesson-state')).toHaveText('Đã hoàn thành')
 await page.locator('.ai-doc-pagination button').last().click()
 await expect(page).toHaveURL(/lesson=growth-03/)
 await expect(page.locator('.classroom-lesson-state')).toHaveText('Đang học')
 await expect(bar).toContainText(/2\s*\/\s*24/)
 await bar.getByRole('link',{name:'Lời mở đầu',exact:true}).click()
 await expect(page.locator('.course-introduction-prose')).toBeVisible()
})

for(const width of [1280,1024,320])test(`classroom adapts its reading space at ${width}px`,async({page})=>{
 await mockEnrolledLearner(page);await page.setViewportSize({width,height:900})
 await page.route('**/api/notifications?**',r=>r.fulfill({json:{items:[],unreadCount:0}}))
 await page.goto('/theory/data-driven?lesson=data-driven-01')
 await expect(page.locator('.classroom-goals')).toBeVisible()
 await expect(page.locator('.classroom-rail')).toHaveCount(0)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})
