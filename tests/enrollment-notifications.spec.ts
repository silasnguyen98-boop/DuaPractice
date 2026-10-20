import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8'))
for(const width of [1440,390])test(`learner sees approval in the bell and can enter the approved course at ${width}px`,async({page})=>{
 let approved=false,read=false
 await page.setViewportSize({width,height:1000})
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'learner',name:'Học viên',email:'learner@example.test',role:'guest'}}}))
 await page.route('**/api/notifications/*/view',r=>r.fulfill({json:{ok:true}}))
 await page.route('**/api/notifications/read',r=>{read=true;return r.fulfill({json:{readThrough:2}})})
 await page.route('**/api/notifications?**',r=>{
  const params=new URL(r.request().url()).searchParams
  const items=approved&&!(params.get('filter')==='unread'&&read)?[{id:'approval-test',title:'Ghi danh đã được duyệt',body:'Bạn đã được duyệt vào lớp “Data-Driven cho người mới bắt đầu”. Bạn có thể bắt đầu học ngay.',link:'/theory/data-driven',ctaLabel:'Vào học',audience:'all',publishedAt:2,createdAt:2,updatedAt:2,read}]:[]
  return r.fulfill({json:{items,total:items.length,page:1,pageSize:20,unreadCount:approved&&!read?1:0,latestPublishedAt:approved?2:0}})
 })
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[{course:'theory/data-driven',status:approved?'approved':'pending'}]}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.goto('/my-learning')
 await expect(page.getByRole('button',{name:'Thông báo',exact:true})).toBeVisible()
 approved=true
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await expect(page.getByRole('button',{name:'Thông báo, 1 chưa đọc',exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Thông báo, 1 chưa đọc',exact:true}).click()
 const panel=page.getByRole('dialog',{name:'Thông báo',exact:true})
 await expect(panel).toContainText('Ghi danh đã được duyệt')
 await expect(panel).toContainText('Data-Driven cho người mới bắt đầu')
 const cta=panel.getByRole('link',{name:'Vào học',exact:true})
 await expect(cta).toHaveAttribute('href','/theory/data-driven')
 await expect(cta).not.toHaveAttribute('target','_blank')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/enrollment-approved-notification-${width}.png`,fullPage:true})
 await panel.getByRole('button',{name:'Đánh dấu tất cả đã đọc'}).click()
 await expect(page.getByRole('button',{name:'Thông báo',exact:true})).toBeVisible()
 await cta.click()
 await expect(page.locator('.thinking-article h1')).toHaveText('Data-Driven là gì?')
 await expect(page.locator('.course-access-preview')).toHaveCount(0)
})
