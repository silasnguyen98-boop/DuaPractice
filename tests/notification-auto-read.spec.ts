import {test,expect} from '@playwright/test'
for(const width of [1440,390])test(`visible notifications automatically become read at ${width}px`,async({page})=>{
 const read=new Set<string>()
 const items=Array.from({length:10},(_,i)=>({id:`auto-${i}`,title:`Thông báo ${i+1}`,body:'Nội dung hướng dẫn học tập. '.repeat(12),link:'',publishedAt:Date.now()-i,createdAt:1,updatedAt:1}))
 await page.setViewportSize({width,height:900})
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'auto-reader',name:'An',email:'auto@example.test',role:'guest'}}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[]}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[]}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.route('**/api/notifications**',r=>{
  const path=new URL(r.request().url()).pathname
  if(path.endsWith('/view')){read.add(path.split('/').at(-2)!);return r.fulfill({json:{ok:true}})}
  return r.fulfill({json:{items:items.map(n=>({...n,read:read.has(n.id)})),unreadCount:10-read.size,total:10,page:1,pageSize:20,latestPublishedAt:items[0].publishedAt}})
 })
 await page.goto('/elearning')
 await expect(page.locator('.notification-badge')).toHaveText('10')
 expect(read.size).toBe(0)
 await page.locator('.notification-trigger').click()
 await page.locator('[data-notification-id="auto-0"] strong').click()
 await expect(page.locator('[data-notification-id="auto-0"]')).not.toHaveClass(/is-unread/)
 await expect.poll(()=>read.size).toBeGreaterThan(1)
 expect(read.has('auto-9')).toBe(false)
 await page.reload()
 await page.locator('.notification-trigger').click()
 await expect(page.locator('[data-notification-id="auto-0"]')).not.toHaveClass(/is-unread/)
})
