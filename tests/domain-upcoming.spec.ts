import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
const restricted:string[]=JSON.parse(readFileSync(new URL('../server/admin-only-courses.json',import.meta.url),'utf8'))
const cards=JSON.parse(readFileSync(new URL('../server/theory-catalog.json',import.meta.url),'utf8'))
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8'))
for(const role of ['anonymous','guest','plus','student','admin'])for(const width of [1440,390])test(`published Domain Knowledge ${role} at ${width}px`,async({page})=>{
 const admin=role==='admin'
 await page.setViewportSize({width,height:950})
 await page.route('**/api/notifications?**',r=>r.fulfill({json:{items:[],unreadCount:0}}))
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:role==='anonymous'?null:{id:`domain-${role}`,role,name:'Người học',email:`${role}@test.local`}}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:courses.filter((c:{id:string})=>admin||!restricted.includes(c.id)),theoryCards:cards.filter((c:{course:string})=>admin||!restricted.includes(c.course)),practiceCards:[]}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[]}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.goto('/theory?group=domain')
 const section=page.locator('#library-domain')
 await expect(section.getByRole('heading',{name:'Domain Knowledge cho Data Analyst',exact:true})).toBeVisible()
 await expect(section.locator('.theory-course-card')).toHaveCount(6)
 for(const card of cards.filter((c:{group:string})=>c.group==='domain'))await expect(section.getByRole('heading',{name:card.title,exact:true})).toBeVisible()
 await expect(section.getByText('Đang cập nhật',{exact:true})).toHaveCount(0)
 await expect(section.getByText('Chỉ admin',{exact:true})).toHaveCount(0)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
})
