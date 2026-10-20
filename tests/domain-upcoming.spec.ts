import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
const upcoming:string[]=JSON.parse(readFileSync(new URL('../server/upcoming-domain-courses.json',import.meta.url),'utf8'))
const restricted:string[]=JSON.parse(readFileSync(new URL('../server/admin-only-courses.json',import.meta.url),'utf8'))
const cards=JSON.parse(readFileSync(new URL('../server/theory-catalog.json',import.meta.url),'utf8'))
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8'))
for(const role of ['anonymous','guest','student','admin'])for(const width of [1440,390])test(`upcoming Domain Knowledge ${role} at ${width}px`,async({page})=>{
 test.setTimeout(120000)
 const admin=role==='admin'
 await page.setViewportSize({width,height:950})
 await page.route('**/api/notifications?**',r=>r.fulfill({json:{items:[],unreadCount:0}}))
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:role==='anonymous'?null:{id:`domain-${role}`,role,name:'Người học',email:`${role}@test.local`}}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:courses.filter((c:{id:string})=>admin||!restricted.includes(c.id)),theoryCards:cards.filter((c:{course:string})=>admin||!restricted.includes(c.course)||upcoming.includes(c.course)).map((c:{course:string})=>!admin&&upcoming.includes(c.course)?{...c,status:'updating'}:c)}}))
 // Even an old approved enrollment must not unlock an updating domain course.
 let writes=0,contentFetches=0
 await page.route('**/api/learning/enrollments',r=>{
  if(r.request().method()==='PUT')writes++
  return r.fulfill({json:{enrollments:upcoming.map(course=>({course,status:'approved',enrolledAt:1}))}})
 })
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.route('**/api/admin/**',r=>{contentFetches++;return r.fulfill({status:403,json:{error:'restricted'}})})
 await page.goto('/theory?group=domain')
 const section=page.locator('#library-domain')
 await expect(section.getByRole('heading',{name:'Domain Knowledge cho Data Analyst',exact:true})).toBeVisible()
 await expect(section.locator('.theory-course-card')).toHaveCount(upcoming.length)
 for(const course of upcoming){
  const card=cards.find((c:{course:string})=>c.course===course)
  const item=section.locator('.theory-course-item').filter({has:page.getByRole('heading',{name:card.title,exact:true})})
  if(admin){
   await expect(item.getByRole('link',{name:`${card.title} · ${course==='theory/domain-knowledge'||course==='theory/financial-analytics'?13:course==='theory/operations-analytics'?15:course==='theory/product-analytics'?16:14} bài học`,exact:true})).toBeVisible()
   await expect(item.getByText('Chỉ admin',{exact:true})).toBeVisible()
  }else{
   const button=item.getByRole('button',{name:`${card.title} · Đang cập nhật`,exact:true})
   await expect(button).toBeVisible()
   await expect(button).not.toHaveAttribute('href')
   await expect(item.locator('.theory-course-footer')).toHaveCount(0)
   await expect(item.getByText('Chỉ admin',{exact:true})).toHaveCount(0)
   await button.click()
   await expect(page.getByRole('dialog')).toBeVisible()
   await expect(page.getByRole('dialog')).toContainText('Chương trình học đang cập nhật')
   await page.getByRole('button',{name:'Đã hiểu',exact:true}).click()
  }
 }
 if(!admin){
  const positions=await section.locator('.theory-course-item').evaluateAll(items=>items.map(item=>({top:item.getBoundingClientRect().top,badge:item.querySelector('.theory-course-status')!.getBoundingClientRect().top})))
  for(const p of positions)expect(Math.abs((p.badge-p.top)-(positions[0].badge-positions[0].top))).toBeLessThan(1)
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
 if(!admin){
  for(const course of upcoming){
   await page.goto('/'+course)
   await expect(page.getByRole('heading',{name:'Lớp học đang cập nhật',exact:true})).toBeVisible()
   await expect(page.getByRole('button',{name:/ghi danh/i})).toHaveCount(0)
  }
 }
 expect(writes).toBe(0)
 expect(contentFetches).toBe(0)
})
