import {test,expect} from '@playwright/test'
import {growthLessons} from '../src/growthLessons'
import {readFileSync} from 'node:fs'
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8'))
for(const width of [1440,390])test(`Growth story stays connected through 24 lessons at ${width}px`,async({page})=>{
 test.setTimeout(90000)
 await page.setViewportSize({width,height:950})
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname
  return r.fulfill({json:path==='/api/auth/session'?{configured:true,user:{id:'growth-story',name:'An',email:'test@example.test',role:'guest'}}:path==='/api/learning/courses'?{courses}:path==='/api/learning/enrollments'?{enrollments:[{course:'theory/growth-analytics',status:'approved'}]}:{edits:[],progress:[],badges:[],items:[],unreadCount:0}})
 })
 await page.goto('/theory/growth-analytics')
 for(const [index,lesson] of growthLessons.entries()){
  await expect(page.locator('.ai-doc-lead')).toHaveText(lesson.intro)
  await expect(page.locator('.thinking-character-dialogue blockquote')).toHaveText(lesson.question)
  await expect(page.locator('.growth-practice>p')).toHaveText(lesson.exercise)
  await expect(page.locator('.growth-practice details')).not.toHaveAttribute('open','')
  await page.getByText('Xem cách lập luận gợi ý',{exact:true}).click()
  await expect(page.locator('.growth-practice details>p')).toHaveText(lesson.answer)
  await expect(page.locator('.growth-lesson-bridge')).toHaveText(lesson.bridge)
  await expect(page.locator('.thinking-data-table tbody tr').first()).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  if(index===0)await page.screenshot({path:`/tmp/dua-growth-story-${width}.png`,fullPage:true})
  if(index<23)await page.getByRole('button',{name:/Bài tiếp/}).click()
 }
 await page.evaluate(()=>localStorage.setItem('dua-color-theme','dark'))
 await page.reload()
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark')
 await expect(page.locator('.growth-practice')).toBeVisible()
})
