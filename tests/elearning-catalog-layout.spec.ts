import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
const catalog=JSON.parse(readFileSync(new URL('../src/elearningCatalog.json',import.meta.url),'utf8'))
const policies=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8'))
for(const width of [1440,1200,390])test(`mixed E-learning enrollment states align at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:1100})
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'layout-pro',name:'An',email:'an@example.test',role:'student'}}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:policies}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.route('**/api/notifications**',r=>r.fulfill({json:{items:[],unreadCount:0,total:0}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[{course:catalog[0].id,status:'approved',enrolledAt:1},{course:catalog[1].id,status:'pending',enrolledAt:1}]}}))
 await page.goto('/elearning')
 await expect(page.getByRole('heading',{level:1})).toHaveText('Khám phá các lớp E-learning')
 await expect(page.getByRole('heading',{name:'Học qua video cùng chuyên gia'})).toHaveCount(0)
 const program=page.getByRole('complementary',{name:'Tặng toàn bộ lớp E-learning trị giá 2.500.000 VNĐ'})
 await expect(program).toBeVisible()
 await expect(program.getByRole('link',{name:'Ghi danh lớp học Zoom'})).toHaveAttribute('href','/courses')
 await expect(page.getByRole('link',{name:'Gói Pro của bạn',exact:true})).toHaveAttribute('href','/profile#profile-membership-title')
 const cards=page.locator('.elearning-course-card')
 await expect(cards).toHaveCount(3)
 await expect(page.locator('.elearning-combo .elearning-course-card h3')).toHaveText(['SQL vỡ lòng','Power BI vỡ lòng'])
 await expect(page.locator('.elearning-other .elearning-course-card')).toHaveCount(1)
 for(let i=0;i<3;i++){
  const image=cards.nth(i).locator('.elearning-course-cover');await image.scrollIntoViewIfNeeded()
  await expect.poll(()=>image.evaluate(el=>(el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
 }
 if(width>1100){
  for(const selector of ['.elearning-course-cover','.elearning-course-copy h3','footer']){
   const boxes=await cards.locator(selector).evaluateAll(items=>items.map(el=>el.getBoundingClientRect()))
   expect(Math.max(...boxes.map(b=>b.top))-Math.min(...boxes.map(b=>b.top))).toBeLessThan(1)
   if(selector==='.elearning-course-cover')expect(Math.max(...boxes.map(b=>b.width))-Math.min(...boxes.map(b=>b.width))).toBeLessThan(1)
  }
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/elearning-catalog-redesign-${width}.png`,fullPage:true})
 if(width===1440){
  await page.getByRole('link',{name:'Gói Pro của bạn',exact:true}).click()
  await expect(page).toHaveURL(/\/profile/)
  await expect(page.getByRole('heading',{name:'EduLab Pro',exact:true})).toBeVisible()
 }
})
