import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8'))
for(const width of [1440,390])test(`Python chart and editor stay usable when scrolling at ${width}px`,async({page})=>{
 await page.route('**/api/**',route=>{
  const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'scroll-reader',name:'Học viên',email:'scroll@example.test',role:'student'}}})
  if(path==='/api/learning/courses')return route.fulfill({json:{courses}})
  if(path==='/api/learning/enrollments')return route.fulfill({json:{enrollments:[{course:'practice/python-visualization',status:'approved',enrolledAt:1}]}})
  if(path==='/api/auth/access')return route.fulfill({json:{allowed:true}})
  return route.fulfill({json:{progress:[],items:[],badges:[],edits:[],contacts:[],unread:0}})
 })
 await page.setViewportSize({width,height:1000})
 await page.goto('/practice/python-visualization')
 const expected=page.locator('.practice-expected'),editor=page.locator('.workspace > .lab-panel')
 await expect(expected.locator('.chart-reference img')).toBeVisible()
 await expect(expected.locator('h2')).toHaveText('2. Kết quả mong muốn')
 if(width===1440){
  await expect(editor).toHaveCSS('position','sticky')
  await expected.scrollIntoViewIfNeeded()
  const bounds=await editor.boundingBox()
  expect(bounds!.y).toBeGreaterThanOrEqual(90)
  expect(bounds!.y).toBeLessThan(120)
 }else await expect(editor).toHaveCSS('position','static')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})
