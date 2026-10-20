import {test,expect} from '@playwright/test'
for(const width of [1440,390])test(`upgraded account receives a Pro notification at ${width}px`,async({page})=>{
 let pro=false,read=false
 const now=Date.now(),expires=now+90*86400000
 const notice={id:'pro-grant',title:'Bạn đã được nâng cấp lên Pro',body:`Bạn đã được cấp tài khoản EduLab Pro trong 3 tháng. Có hiệu lực từ ${new Date(now).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})} đến ${new Date(expires).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})} (giờ Việt Nam). Bạn có thể sử dụng các quyền lợi dành cho Pro và khám phá các lớp học.`,link:'/theory',ctaLabel:'Khám phá lớp học',publishedAt:now,createdAt:now,updatedAt:now}
 await page.setViewportSize({width,height:1000})
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'recipient',name:'An',email:'recipient@example.test',role:pro?'student':'guest',proGrantedAt:pro?now:null,proExpiresAt:pro?expires:null}}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[]}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[]}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.route('**/api/notifications**',r=>{
  if(new URL(r.request().url()).pathname.endsWith('/view')){read=true;return r.fulfill({json:{ok:true}})}
  return r.fulfill({json:{items:pro?[{...notice,read}]:[],unreadCount:pro&&!read?1:0,total:pro?1:0,page:1,pageSize:20,latestPublishedAt:now}})
 })
 await page.goto('/elearning')
 await expect(page.locator('.notification-trigger')).toBeVisible()
 await expect(page.locator('.notification-badge')).toHaveCount(0)
 pro=true
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await expect(page.locator('.notification-badge')).toHaveText('1')
 await page.locator('.notification-trigger').click()
 const panel=page.getByRole('dialog',{name:'Thông báo'})
 await expect(panel).toContainText(notice.title)
 await expect(panel).toContainText('3 tháng')
 await expect(panel.locator('.notification-item-icon.is-membership')).toHaveCount(1)
 const expand=panel.getByRole('button',{name:'Xem đầy đủ',exact:true})
 if(await expand.isVisible())await expand.click()
 await expect(panel).toContainText(new Date(expires).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}))
 await expect(panel.getByRole('link',{name:'Khám phá lớp học'})).toHaveAttribute('href','/theory')
 await expect.poll(()=>read).toBe(true)
 await expect(page.locator('.notification-badge')).toHaveCount(0)
 await panel.screenshot({path:`/tmp/pro-grant-notification-${width}.png`})
})
