import {test,expect} from '@playwright/test'
test('new badge celebrates, notifies and stays dismissed after reload',async({page})=>{
 let pending=true
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'badge-test',name:'Minh',email:'badge@test.local',role:'student',attendance:{today:'2026-10-20',current:1,longest:1,total:1,days:['2026-10-20']}}}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[]}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[]}}))
 await page.route('**/api/learning/badges',r=>{
  if(r.request().method()==='POST'){expect(r.request().postDataJSON()).toEqual({id:'first-day'});pending=false;return r.fulfill({json:{ok:true}})}
  return r.fulfill({json:{badges:pending?[{id:'first-day',name:'Khởi đầu mới',detail:'Điểm danh ngày đầu tiên'}]:[]}})
 })
 await page.route('**/api/notifications**',r=>r.fulfill({json:{items:[],total:1,unreadCount:1,page:1,pageSize:20}}))
 await page.setViewportSize({width:390,height:844})
 await page.goto('/profile')
 await expect(page.getByRole('dialog',{name:'Bạn làm được rồi!'})).toBeVisible()
 await expect(page.getByRole('button',{name:'Thông báo, 1 chưa đọc'})).toBeVisible()
 await page.screenshot({path:'/tmp/badge-celebration-mobile.png'})
 await page.getByRole('button',{name:'Tiếp tục hành trình',exact:true}).click()
 await expect(page.getByRole('dialog',{name:'Bạn làm được rồi!'})).toHaveCount(0)
 await page.reload()
 await expect(page.locator('.profile-badge.is-earned')).toHaveCount(1)
 await expect(page.getByRole('dialog',{name:'Bạn làm được rồi!'})).toHaveCount(0)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})
