import {test,expect} from '@playwright/test'
test('first login keeps daily attendance as the only automatic dialog',async({page})=>{
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname
  return r.fulfill({json:path==='/api/auth/session'?{configured:true,user:{id:'first-visit',name:'An',email:'an@example.test',role:'guest',monthlyAttendance:{today:'2026-11-04',startDay:'2026-11-04',day:1,gifts:[{slot:1,reward:'5.000 DUA'}]}}}:{courses:[],enrollments:[],progress:[],items:[],badges:[{id:'first-day',name:'Khởi đầu mới',detail:'Điểm danh ngày đầu tiên'}]}})
 })
 await page.goto('/')
 await expect(page.locator('dialog[open]')).toHaveCount(1)
 await expect(page.getByRole('heading',{name:'Ghé học chăm, rinh quà xịn!'})).toBeVisible()
 await expect(page.locator('.badge-celebration')).toHaveCount(0)
 await page.getByRole('button',{name:'Đóng điểm danh',exact:true}).click()
 await expect(page.locator('dialog[open]')).toHaveCount(0)
 await page.reload()
 await expect(page.getByRole('heading',{level:1})).toBeVisible()
 await expect(page.locator('dialog[open]')).toHaveCount(0)
})
