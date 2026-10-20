import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8'))
for(const width of [1440,390])test(`pending receipt popup and notification bell refresh immediately at ${width}px`,async({page})=>{
 const course=courses.find((item:{id:string})=>item.id==='elearning/power-bi')
 let submitted=false,notificationLoads=0
 await page.setViewportSize({width,height:1000})
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'receipt-pro',name:'An',email:'an@example.test',role:'student'}}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses}}))
 await page.route('**/api/learning/enrollments',r=>{if(r.request().method()==='PUT'){submitted=true;return r.fulfill({json:{enrollment:{course:course.id,status:'pending',enrolledAt:1}}})}return r.fulfill({json:{enrollments:submitted?[{course:course.id,status:'pending',enrolledAt:1}]:[]}})})
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.route('**/api/notifications**',r=>{
  notificationLoads++
  const items=submitted?[{id:'receipt-1',title:'Đã nhận yêu cầu ghi danh',body:'Đã nhận yêu cầu ghi danh lớp Power BI vỡ lòng. Khi nhắn tin, bạn gửi tên lớp và email đã ghi danh để DUA Edu kiểm tra.',link:'https://www.facebook.com/profile.php?id=61568059236647',ctaLabel:'Liên hệ DUA Edu qua Facebook',publishedAt:Date.now(),createdAt:Date.now(),updatedAt:Date.now(),read:false,audience:'all'}]:[]
  return r.fulfill({json:{items,total:items.length,page:1,pageSize:10,unreadCount:items.length,latestPublishedAt:Date.now()}})
 })
 await page.goto('/elearning')
 await expect(page.getByRole('button',{name:'Thông báo',exact:true})).toBeVisible()
 const card=page.locator('.elearning-course-card').filter({has:page.getByRole('heading',{name:course.title,exact:true})})
 await card.getByRole('button',{name:`Ghi danh: ${course.title}`,exact:true}).click()
 const receipt=page.getByRole('dialog',{name:'Đã nhận yêu cầu ghi danh',exact:true})
 await expect(receipt).toBeVisible()
 await expect(receipt).toContainText(course.title)
 await expect(receipt).toContainText('an@example.test')
 await receipt.getByRole('button',{name:'Đóng hướng dẫn ghi danh'}).click()
 await expect(page.getByRole('button',{name:'Thông báo, 1 chưa đọc',exact:true})).toBeVisible()
 expect(notificationLoads).toBeGreaterThan(1)
 await card.getByRole('button',{name:'Hướng dẫn duyệt ghi danh',exact:true}).click()
 await expect(receipt).toBeVisible()
 await page.keyboard.press('Escape')
 await page.getByRole('button',{name:'Thông báo, 1 chưa đọc',exact:true}).click()
 const panel=page.getByRole('dialog',{name:'Thông báo',exact:true})
 await expect(panel).toContainText('Đã nhận yêu cầu ghi danh')
 await expect(panel.getByRole('link',{name:'Liên hệ DUA Edu qua Facebook'})).toHaveAttribute('href','https://www.facebook.com/profile.php?id=61568059236647')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})
