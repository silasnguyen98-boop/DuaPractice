import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { normalizeRoute, parseRoute, routePath } from '../src/routeModel'
const topics=JSON.parse(readFileSync(new URL('../src/sqlAnalystAdvancedTopics.json',import.meta.url),'utf8')) as {id:string;category:string;example:string;sqlServerLessonId:string}[]

test('advanced SQL curriculum has the requested chapters and a separate stable route',()=>{
  expect(topics).toHaveLength(46)
  const groups=[...new Set(topics.map(t=>t.category))]
  expect(groups).toEqual(['Window Functions','Xử lý dữ liệu','Truy vấn nâng cao','Procedure & Function','Temp Table & Transaction','Tối ưu truy vấn','SQL Business Analytics','Business Case & Challenge'])
  expect(groups.map(c=>topics.filter(t=>t.category===c).length)).toEqual([7,6,5,6,5,6,6,5])
  const route=parseRoute('/theory/sql-advanced')
  expect(route).toEqual({section:'knowledge',language:'sql',theoryCourse:'sql-advanced'})
  expect(routePath(route)).toBe('/theory/sql-advanced')
  expect(normalizeRoute({...route,language:'python'}).theoryCourse).toBeUndefined()
})
for(const width of [1440,390]) test(`advanced SQL lessons, execution and navigation at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:900})
  await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'theory-student',name:'Student',email:'student@example.test',role:'student'}}}))
  await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
  await page.route('**/api/auth/access',r=>r.fulfill({json:{allowed:true}}))
  await page.route('**/api/practice/sql-advanced/execute',async r=>{
    expect(r.request().postDataJSON()).toMatchObject({lessonId:'sql-da-advanced-04-02',check:false})
    expect(r.request().postDataJSON().code).toContain('CREATE OR ALTER PROCEDURE')
    await r.fulfill({json:{result:{columns:['Revenue'],values:[[123]]},tests:null}})
  })
  await page.goto('/theory/sql-advanced?lesson=sql-da-advanced-04-02')
  await expect(page.locator('.theory-course-context')).toContainText('SQL cho Data Analyst (Nâng cao)')
  await expect(page.getByRole('heading',{name:'4.2. Stored Procedure cơ bản',exact:true})).toBeVisible()
  const businessCase = page.getByRole('region', { name: 'Tình huống thực tế' })
  await expect(businessCase.getByRole('heading', { name: 'Đóng gói một báo cáo dùng lại nhiều lần' })).toBeVisible()
  await expect(businessCase).toContainText('Đầu ra cần có:')
  await expect(page.locator('.knowledge-article')).not.toContainText('Xem minh họa')
  await expect(page.getByRole('heading', { name: 'Đọc ví dụ và kiểm chứng' })).toBeVisible()
  await expect(page.locator('.sql-lesson-reading')).toContainText('GetPaidTotal')
  await expect(page.locator('.sql-lesson-exercise')).toContainText('số đơn Paid')
  await expect(page.locator('.sql-inline-code .tok-keyword').first()).toBeVisible()
  await page.getByRole('button',{name:'Chạy thử',exact:true}).click()
  await expect(page.locator('.theory-result')).toContainText('123')
  await page.getByRole('button',{name:/Bài tiếp theo/}).click()
  await expect(page.getByRole('heading',{name:'4.3. Stored Procedure với tham số',exact:true})).toBeVisible()
  await expect(businessCase.getByRole('heading', { name: 'Chạy cùng báo cáo cho nhiều kỳ đối soát' })).toBeVisible()
  await expect(page).toHaveURL(/lesson=sql-da-advanced-04-03/)
  await expect(page.locator('.sql-lesson-reading')).toContainText('01/03')
  await expect(page.locator('.sql-lesson-exercise')).toContainText('THROW')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await page.screenshot({path:`/tmp/sql-advanced-theory-${width}.png`,fullPage:true})
})

test('advanced SQL appears as a separate 46-lesson course in the learning library',async({page})=>{
  await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:null}}))
  await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
  await page.goto('/theory')
  await page.getByRole('link',{name:'SQL cho Data Analyst (Nâng cao) · 46 bài học',exact:true}).click()
  await expect(page).toHaveURL(/\/theory\/sql-advanced\?lesson=sql-da-advanced-01-01/)
  await expect(page.getByRole('heading',{name:'1.1. Tổng quan Window Functions và OVER()',exact:true})).toBeVisible()
  await expect(page.locator('.knowledge-group-toggle')).toHaveCount(8)
  await expect(page.locator('.knowledge-group-toggle small')).toHaveText(['7 bài','6 bài','5 bài','6 bài','5 bài','6 bài','6 bài','5 bài'])
})
