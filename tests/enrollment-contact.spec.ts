import {test,expect,type Page} from '@playwright/test'
import {readFileSync} from 'node:fs'
const catalog=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8')) as {id:string;title:string;mode:string}[]
const facebook='https://www.facebook.com/profile.php?id=61568059236647'
async function setup(page:Page){
 const records:{course:string;status:string;enrolledAt:number}[]=[]
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'contact-learner',name:'An',email:'an@example.test',role:'guest'}}}))
 await page.route('**/api/notifications?**',r=>r.fulfill({json:{items:[],unreadCount:0}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:catalog}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.route('**/api/learning/enrollments',r=>{
  if(r.request().method()==='PUT'){
   const {course}=r.request().postDataJSON()
   const enrollment={course,status:'pending',enrolledAt:Date.now()};records.push(enrollment)
   return r.fulfill({json:{enrollment}})
  }
  return r.fulfill({json:{enrollments:records}})
 })
 return records
}
for(const width of [1440,390])test(`pending enrollment directs learners to DUA Edu and persists after reload at ${width}px`,async({page})=>{
 const records=await setup(page);await page.setViewportSize({width,height:1000})
 await page.goto('/theory/data-driven?lesson=data-driven-15')
 await expect(page.locator('.enrollment-pending-contact')).toHaveCount(0)
 await page.getByRole('button',{name:/Gửi yêu cầu ghi danh:/}).click()
 const notice=page.locator('.enrollment-pending-contact')
 await expect(notice).toContainText('liên hệ DUA Edu để được duyệt vào lớp')
 const link=notice.getByRole('link',{name:'Liên hệ DUA Edu qua Facebook'})
 await expect(link).toHaveAttribute('href',facebook)
 await expect(link).toHaveAttribute('target','_blank')
 await expect(link).toHaveAttribute('rel','noopener noreferrer')
 await expect(notice).toContainText('email đã ghi danh')
 await page.reload();await expect(notice).toBeVisible()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/enrollment-contact-${width}.png`,fullPage:true})
 await page.goto('/my-learning');await expect(notice).toBeVisible()
 records[0].status='approved'
 await page.goto('/theory/data-driven?lesson=data-driven-15')
 await expect(page.locator('.thinking-article h1')).toHaveText('Tìm nguyên nhân từ các chỉ số')
 await expect(notice).toHaveCount(0)
})
test('enrolling from a library card shows the contact response without leaving the library',async({page})=>{
 await setup(page);await page.goto('/theory?subject=growth-analytics')
 const item=page.locator('.theory-course-item').filter({has:page.getByRole('heading',{name:'Growth Analytics - Phân tích dữ liệu tăng trưởng',exact:true})})
 await item.getByRole('button',{name:/^Ghi danh:/}).click()
 await expect(item.locator('.enrollment-pending-contact')).toContainText('Đã nhận yêu cầu ghi danh')
 await expect(item.getByRole('link',{name:'Liên hệ DUA Edu qua Facebook'})).toHaveAttribute('href',facebook)
 await expect(page).toHaveURL('/theory?subject=growth-analytics')
})
test('class registration closes the Zalo form and shows the same approval contact response',async({page})=>{
 const records=await setup(page);await page.goto('/courses')
 const selected=catalog.find(c=>c.id.startsWith('classes/'))!
 const button=page.getByRole('button',{name:new RegExp(`^Ghi danh ngay: ${selected.title.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}$`)})
 await button.click()
 const dialog=page.getByRole('dialog',{name:'Ghi danh lớp học',exact:true})
 await dialog.getByRole('textbox',{name:'Để lại SĐT Zalo (liên hệ)'}).fill('0912345678')
 await dialog.getByRole('button',{name:'Xác nhận ghi danh',exact:true}).click()
 await expect(dialog).not.toBeVisible()
 await expect(page.locator('.enrollment-pending-contact')).toBeVisible()
 expect(records[0].course).toBe(selected.id)
})
