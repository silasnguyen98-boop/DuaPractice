import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
import {courseIntroductions} from '../src/courseIntroductions'
import {mockEnrolledLearner} from './enrolled-fixture'
const catalog=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8')) as {id:string;path:string}[]
const selfStudy=catalog.filter(c=>!c.id.startsWith('classes/') && c.id!=='theory/applied-math')
test.beforeEach(async({page})=>{
 await mockEnrolledLearner(page)
 await page.route('**/api/notifications?**',r=>r.fulfill({json:{items:[],unreadCount:0}}))
})
test('every online course has its own letter and math retains its original introduction',()=>{
 expect(selfStudy).toHaveLength(24)
 for(const course of selfStudy){
  expect(courseIntroductions[course.id],course.id).toBeDefined()
  expect(courseIntroductions[course.id].paragraphs).toHaveLength(4)
 }
 expect(new Set(selfStudy.map(c=>courseIntroductions[c.id].paragraphs.join(' '))).size).toBe(24)
 const original=readFileSync(new URL('../src/AppliedMathIntroduction.tsx',import.meta.url),'utf8')
 expect(original).toContain('Có thể khi lướt qua mục lục của series này')
 expect(original).toContain('/images/applied-math/course-introduction.webp')
})
for(const width of [1440,390])test(`all 24 new opening letters are readable and keep learning progress unchanged at ${width}px`,async({page})=>{
 test.setTimeout(180000)
 await page.setViewportSize({width,height:1000})
 const writes:unknown[]=[]
 await page.route('**/api/learning/progress',r=>{
  if(r.request().method()==='PUT')writes.push(r.request().postDataJSON())
  return r.fulfill({json:r.request().method()==='PUT'?{ok:true}:{progress:[]}})
 })
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message))
 for(const course of selfStudy){
  await page.goto(course.path+'?intro=1')
  const introduction=courseIntroductions[course.id]
  await expect(page.getByRole('heading',{level:1})).toHaveText(introduction.title)
  await expect(page.locator('.course-introduction-label')).toHaveText(new RegExp(course.id==='certification/power-bi'?'Power BI':'.+'))
  const paragraphs=page.locator('.course-introduction-prose > p')
  await expect(paragraphs).toHaveText(introduction.paragraphs)
  await expect(page.getByRole('link',{name:'Vào lớp học'})).toHaveAttribute('href',course.path)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  if(['theory/da101','practice/sql','certification/power-bi'].includes(course.id))await page.screenshot({path:`/tmp/dua-introduction-${course.id.replace('/','-')}-${width}.png`,fullPage:true})
 }
 expect(writes).toEqual([]);expect(errors).toEqual([])
})
test('opening letter can be revisited and returns to the same lesson',async({page})=>{
 await page.goto('/theory/da101?lesson=da101-07')
 await expect(page.locator('.ai-doc-header h1')).toHaveText('Tìm nguyên nhân khi số liệu thay đổi')
 await page.getByRole('navigation',{name:'Giới thiệu lớp'}).getByRole('link',{name:'Lời mở đầu',exact:true}).click()
 await expect(page.getByRole('heading',{level:1})).toHaveText(courseIntroductions['theory/da101'].title)
 await expect(page.getByRole('link',{name:'Vào lớp học'})).toHaveAttribute('href','/theory/da101?lesson=da101-07')
 await page.getByRole('link',{name:'Vào lớp học'}).click()
 await expect(page.locator('.ai-doc-header h1')).toHaveText('Tìm nguyên nhân khi số liệu thay đổi')
})
test('math opening link uses the unchanged native introduction',async({page})=>{
 await page.goto('/theory/applied-math?lesson=math-01-2')
 await page.getByRole('navigation',{name:'Giới thiệu lớp'}).getByRole('link',{name:'Lời mở đầu',exact:true}).click()
 await expect(page.locator('.math-introduction')).toContainText('Có thể khi lướt qua mục lục của series này')
 await expect(page.locator('.math-intro-illustration img')).toHaveAttribute('src','/images/applied-math/course-introduction.webp')
})
test('the opening letter does not bypass enrollment',async({page})=>{
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[]}}))
 await page.goto('/theory/da101?intro=1')
 await expect(page.getByRole('heading',{name:'Ghi danh để bắt đầu học'})).toBeVisible()
 await expect(page.locator('.course-introduction-prose')).toHaveCount(0)
})
for(const width of [1440,390])test(`live cohorts share the program opening letter at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:1000})
 await page.goto('/courses')
 const letter=page.locator('.class-opening-letter')
 await letter.locator('summary').click()
 await expect(letter.locator('h2')).toHaveText(courseIntroductions['classes/data-analyst'].title)
 for(const paragraph of courseIntroductions['classes/data-analyst'].paragraphs)await expect(letter).toContainText(paragraph)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})
