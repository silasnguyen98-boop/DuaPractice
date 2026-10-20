import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
import {mockEnrolledLearner} from './enrolled-fixture'
const catalog=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8')) as {id:string;path:string;title:string}[]
const lessons=JSON.parse(readFileSync(new URL('../server/ranking-catalog.json',import.meta.url),'utf8')) as Record<string,string[]>
const courses=catalog.filter(c=>!c.id.startsWith('classes/'))
for(const width of [1440,390])test(`all 25 courses share the two-column classroom at ${width}px`,async({page})=>{
 test.setTimeout(240000)
 await mockEnrolledLearner(page);await page.setViewportSize({width,height:1000})
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'classroom-user',name:'An',email:'a@test.local',role:'student'}}}))
 await page.route('**/api/auth/access',r=>r.fulfill({json:{allowed:true}}))
 await page.route('**/api/notifications?**',r=>r.fulfill({json:{items:[],unreadCount:0}}))
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message))
 expect(courses).toHaveLength(25)
 for(const course of courses){
  await page.goto(course.path+'?lesson='+lessons[course.id][0])
  await expect(page.locator('.unified-classroom')).toHaveAttribute('data-course',course.id)
  await expect(page.locator('.unified-course-summary')).toHaveCount(1)
  await expect(page.locator('.unified-course-cover h2')).toHaveText(course.title)
  const bar=page.getByRole('region',{name:'Tiến độ lớp học'})
  await expect(bar).toBeVisible()
  await expect(bar).toContainText(`/${lessons[course.id].length} bài hoàn thành`)
  const summary=page.locator('.unified-course-summary')
  if(width>850){
   await expect(summary).toBeVisible()
   expect(await summary.evaluate(el=>el.getBoundingClientRect().right)).toBeLessThan(300)
   expect(await bar.evaluate(el=>Boolean(el.closest('.sidebar')))).toBe(true)
  }else{
   await expect(summary).not.toBeVisible()
   expect(await bar.evaluate(el=>Boolean(el.closest('.main-area')))).toBe(true)
  }
  await expect(page.locator('.classroom-rail')).toHaveCount(0)
  await expect(page.locator('.unified-classroom :is(.sheets-toc,.ai-doc-toc,.ai-mobile-toc,.thinking-toc,.article-navigation):visible')).toHaveCount(0)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),course.id).toBe(true)
  if(['theory/growth-analytics','theory/applied-math','theory/sql','practice/python','certification/power-bi'].includes(course.id))await page.screenshot({path:`/tmp/dua-unified-${course.id.replace('/','-')}-${width}.png`,fullPage:false})
 }
 expect(errors).toEqual([])
})
