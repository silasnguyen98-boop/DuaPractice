import {sqlBasicGuidance} from '../src/sqlBasicGuidance'
import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8'))
for(const theme of ['light','dark'])for(const width of [1440,390])test(`basic SQL guidance is concise and white in ${theme} at ${width}px`,async({page})=>{
 await page.addInitScript(theme=>localStorage.setItem('dua-color-theme',theme),theme)
 await page.route('**/api/**',route=>{
  const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'reader',name:'Học viên',email:'reader@example.test',role:'student'}}})
  if(path==='/api/learning/courses')return route.fulfill({json:{courses}})
  if(path==='/api/learning/enrollments')return route.fulfill({json:{enrollments:[{course:'practice/sql',status:'approved',enrolledAt:1}]}})
  return route.fulfill({json:{progress:[],items:[],edits:[],badges:[],contacts:[],unread:0}})
 })
 await page.setViewportSize({width,height:1000})
 for(const lesson of ['sql-basic-intro-01','sql-basic-order-03','sql-basic-numeric-date-01','sql-basic-subquery-06']){
  await page.goto('/practice/sql?lesson='+lesson)
  await page.getByRole('tab',{name:'Hướng dẫn',exact:true}).click()
  const panel=page.getByRole('tabpanel',{name:'Hướng dẫn',exact:true})
  await expect(panel.getByRole('heading',{name:'Gợi ý cho bài này',exact:true})).toHaveCount(1)
  await expect(panel.getByRole('heading',{name:'Cú pháp cần dùng',exact:true})).toBeVisible()
  await expect(panel.getByText('Cách đọc một câu lệnh SQL',{exact:true})).toHaveCount(0)
  await expect(panel.locator('.sql-step-guide,.sql-before-practice,details')).toHaveCount(0)
  await expect(panel.locator('.hint-content')).toHaveCSS('background-color','rgb(255, 255, 255)')
  await expect(panel.locator('h2')).toHaveCSS('color','rgb(38, 61, 48)')
  if(lesson==='sql-basic-order-03'){await expect(panel).toContainText('ORDER BY');await expect(panel).not.toContainText('TOP');await expect(panel).not.toContainText('LIMIT')}
  if(lesson==='sql-basic-numeric-date-01'){await expect(panel).toContainText('ROUND');await expect(panel).not.toContainText('DATEADD');await expect(panel).not.toContainText('DATEDIFF')}
  if(lesson==='sql-basic-subquery-06')await expect(panel).toContainText('bảng tạm')
  if(lesson==='sql-basic-order-03')await panel.screenshot({path:`/tmp/sql-basic-guide-${theme}-${width}.png`})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
 }
})

test('all 128 basic SQL guidance entries have focused hints and no duplicate syntax rules',()=>{
 const lessons=JSON.parse(readFileSync(new URL('../src/sqlBasicLessons.json',import.meta.url),'utf8'))
 expect(lessons).toHaveLength(128)
 for(const lesson of lessons){
  const guide=sqlBasicGuidance(lesson)
  expect(guide.tip.length,lesson.id).toBeGreaterThan(15)
  expect(guide.tip,lesson.id).not.toContain('--')
  expect(guide.rules.length,lesson.id).toBeGreaterThan(0)
  expect(guide.rules.length,lesson.id).toBeLessThanOrEqual(5)
  expect(new Set(guide.rules.map(rule=>rule.syntax)).size,lesson.id).toBe(guide.rules.length)
 }
})
