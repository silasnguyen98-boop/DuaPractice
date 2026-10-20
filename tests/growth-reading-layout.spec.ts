import {test,expect} from '@playwright/test'
for(const width of [1440,1060,390])test(`Growth prose shares one reading width at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:1100})
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'growth-reader',name:'An',email:'growth@example.test',role:'guest'}}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[]}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[{course:'theory/growth-analytics',status:'approved',enrolledAt:1}]}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.route('**/api/notifications**',r=>r.fulfill({json:{items:[],total:0,unreadCount:0,page:1,pageSize:20}}))
 for(const lesson of ['growth-01','growth-20','growth-24']){
  await page.goto(`/theory/growth-analytics?lesson=${lesson}`)
  const lead=page.locator('.classroom-lesson-header .ai-doc-lead')
  await expect(lead).toBeVisible()
  if(lesson==='growth-01')await expect(page.locator('#lesson-understand > p')).toHaveCount(3)
  const boxes=await page.locator('.classroom-lesson-header .ai-doc-lead,.thinking-prose > p').evaluateAll(items=>items.map(el=>el.getBoundingClientRect()))
  expect(Math.max(...boxes.map(b=>b.width))-Math.min(...boxes.map(b=>b.width))).toBeLessThan(1)
  expect(Math.max(...boxes.map(b=>b.left))-Math.min(...boxes.map(b=>b.left))).toBeLessThan(1)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await page.screenshot({path:`/tmp/growth-reading-${lesson}-${width}.png`,fullPage:lesson==='growth-01'})
 }
})
