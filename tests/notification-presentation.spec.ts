import {test,expect} from '@playwright/test'
for(const width of [1440,390])test(`notification summaries expand and read-all hides at ${width}px`,async({page})=>{
 const read=new Set<string>()
 const items=[{id:'approved',title:'Ghi danh đã được duyệt',body:'Bạn có thể vào học ngay.'},{id:'pending',title:'Đã nhận yêu cầu ghi danh',body:'Vui lòng liên hệ DUA Edu.'},{id:'news',title:'Chào mừng bạn',body:'Thông tin chương trình và hoạt động học tập. '.repeat(30)}].map(item=>({...item,link:'',publishedAt:Date.now(),createdAt:1,updatedAt:1}))
 await page.setViewportSize({width,height:1000})
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'presentation',name:'An',email:'an@example.test',role:'student'}}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[]}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[]}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.route('**/api/notifications**',r=>{
  const path=new URL(r.request().url()).pathname
  if(path.endsWith('/view')){read.add(path.split('/').at(-2)!);return r.fulfill({json:{ok:true}})}
  if(path.endsWith('/read')){items.forEach(item=>read.add(item.id));return r.fulfill({json:{readThrough:Date.now()}})}
  return r.fulfill({json:{items:items.map(item=>({...item,read:read.has(item.id)})),unreadCount:items.length-read.size,total:3,page:1,pageSize:20,latestPublishedAt:Date.now()}})
 })
 await page.goto('/elearning')
 await page.locator('.notification-trigger').click()
 const panel=page.getByRole('dialog',{name:'Thông báo'})
 await expect(panel.locator('.notification-item-icon.is-approved')).toHaveCount(1)
 await expect(panel.locator('.notification-item-icon.is-pending')).toHaveCount(1)
 await expect(panel.locator('.notification-item-icon.is-announcement')).toHaveCount(1)
 const news=panel.locator('[data-notification-id="news"]')
 await news.getByRole('button',{name:'Xem đầy đủ',exact:true}).click()
 await expect(news.getByRole('button',{name:'Thu gọn'})).toHaveAttribute('aria-expanded','true')
 await expect(news.locator('.notification-body')).toHaveClass(/is-expanded/)
 await news.getByRole('button',{name:'Thu gọn'}).click()
 await expect(news.getByRole('button',{name:'Xem đầy đủ',exact:true})).toHaveAttribute('aria-expanded','false')
 await expect.poll(()=>read.size).toBe(3)
 await expect(panel.locator('.notification-read-all')).toHaveCount(0)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await panel.screenshot({path:`/tmp/notification-presentation-${width}.png`})
})
