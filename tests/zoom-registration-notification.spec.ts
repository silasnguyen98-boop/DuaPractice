import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
const classes=JSON.parse(readFileSync(new URL('../server/class-catalog.json',import.meta.url),'utf8'))
for(const width of [1440,390])test(`Zoom registration gives contact instructions in the bell at ${width}px`,async({page})=>{
 const course=classes.find((c:{id:string})=>c.id==='classes/binh-dan-hoc-data-2026-12')
 let enrolled=false,read=false
 await page.setViewportSize({width,height:1000})
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'zoom-user',name:'An',email:'an@example.test',role:'guest'}}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:classes}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.route('**/api/learning/enrollments',r=>{
  if(r.request().method()==='PUT'){expect(r.request().postDataJSON()).toEqual({course:course.id,zaloPhone:'0912345678'});enrolled=true;return r.fulfill({json:{enrollment:{course:course.id,status:'pending',enrolledAt:1}}})}
  return r.fulfill({json:{enrollments:enrolled?[{course:course.id,status:'pending',enrolledAt:1}]:[]}})
 })
 await page.route('**/api/notifications**',r=>{
  if(new URL(r.request().url()).pathname.endsWith('/view')){read=true;return r.fulfill({json:{ok:true}})}
  return r.fulfill({json:{items:enrolled?[{id:'zoom-receipt',title:'Đã nhận đăng ký lớp Zoom',body:`DUA Edu đã nhận đăng ký lớp Zoom “${course.title}”. Vui lòng liên hệ DUA Edu để được tư vấn lịch học, học phí và hoàn tất ghi danh. Khi nhắn tin, bạn gửi tên lớp và email đã đăng ký để DUA Edu kiểm tra.`,link:'https://www.facebook.com/profile.php?id=61568059236647',ctaLabel:'Liên hệ DUA Edu qua Facebook',publishedAt:Date.now(),read}]:[],total:enrolled?1:0,unreadCount:enrolled&&!read?1:0,page:1,pageSize:20,latestPublishedAt:Date.now()}})
 })
 await page.goto('/courses')
 await expect(page.getByRole('tab',{name:/Tháng 11\/2026/})).toHaveCount(0)
 await expect(page.getByRole('tab',{name:/Tháng 12\/2026/})).toHaveAttribute('aria-selected','true')
 await expect(page.getByRole('tabpanel')).toContainText('3.500.000 VNĐ')
 await page.getByRole('button',{name:`Ghi danh ngay: ${course.title}`,exact:true}).click()
 await expect(page.getByRole('dialog',{name:'Ghi danh lớp học',exact:true}).getByRole('radio')).toHaveCount(0)
 await page.getByRole('textbox',{name:'Để lại SĐT Zalo (liên hệ)'}).fill('0912345678')
 await page.getByRole('button',{name:'Xác nhận ghi danh',exact:true}).click()
 const receipt=page.getByRole('dialog',{name:'Đã nhận yêu cầu ghi danh',exact:true})
 await expect(receipt).toContainText(course.title)
 await expect(receipt).toContainText('an@example.test')
 await receipt.getByRole('button',{name:'Đóng hướng dẫn ghi danh'}).click()
 await page.getByRole('button',{name:'Thông báo, 1 chưa đọc',exact:true}).click()
 const bell=page.getByRole('dialog',{name:'Thông báo',exact:true})
 await expect(bell).toContainText('Đã nhận đăng ký lớp Zoom')
 await expect(bell.locator('.notification-item-icon.is-pending')).toHaveCount(1)
 await expect(bell.getByRole('link',{name:'Liên hệ DUA Edu qua Facebook'})).toHaveAttribute('href','https://www.facebook.com/profile.php?id=61568059236647')
 await bell.screenshot({path:`/tmp/zoom-registration-notification-${width}.png`})
})
