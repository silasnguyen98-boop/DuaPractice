import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8'))
const pl300=JSON.parse(readFileSync(new URL('../src/pl300Lessons.json',import.meta.url),'utf8'))
test('lesson pages have no further-reading sections or dangling source anchors',async({page})=>{
 test.setTimeout(120000)
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'reading-check',name:'An',email:'an@example.test',role:'guest'}}}))
 await page.route('**/api/notifications?**',r=>r.fulfill({json:{items:[],unreadCount:0}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:courses.map((c:{id:string})=>({course:c.id,status:'approved'}))}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message))
 for(const path of ['/theory/growth-analytics?lesson=growth-16','/theory/data-driven?lesson=data-driven-19','/theory/data-mindset','/theory/da101','/theory/machine-learning','/theory/statistics','/theory/google-sheets','/theory/sql','/theory/ai',`/certification/power-bi/guide/power-bi?lesson=${pl300[0].id}`,'/certification/sql/guide/hackerrank-sql']){
  await page.goto(path)
  await expect(page.locator('h1').first(),path).toBeVisible({timeout:45000})
  await expect(page.getByRole('heading',{name:/đọc thêm|tài liệu microsoft cho bài này/i})).toHaveCount(0)
  await expect(page.locator('.thinking-reading,.sheets-sources,.knowledge-source,.pl300-sources,.hr-guide-source')).toHaveCount(0)
  await expect(page.locator('a[href="#pl300-sources"]')).toHaveCount(0)
  await expect(page.getByText('Tài liệu bổ trợ cho định nghĩa và cách đo.',{exact:false})).toHaveCount(0)
 }
 expect(errors).toEqual([])
})
