import { thinkingCharacterStories } from '../src/thinkingCharactersContent'
import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { mergedThinkingLessons as dataDrivenLessons } from '../src/mergedThinkingLessons'
import { growthLessons } from '../src/growthLessons'
import { thinkingLessonDetails } from '../src/thinkingLessonDetails'
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8'))
async function setup(page:Page) {
 await page.route('**/api/**',r=>r.fulfill({json:{items:[],edits:[],badges:[],notifications:[]}}))
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'thinking-student',name:'An',email:'an@example.test',role:'guest'}}}))
 await page.route('**/api/notifications?**',r=>r.fulfill({json:{items:[],unreadCount:0}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[{course:'theory/data-driven',status:'approved'},{course:'theory/growth-analytics',status:'approved'}]}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
}
for(const width of [1440,390]) test(`merged thinking and growth lessons have worked examples, readable figures and CSV data at ${width}px`,async({page})=>{
 test.setTimeout(180000)
 await setup(page);await page.setViewportSize({width,height:1000})
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message))
 for(const [path,lessons] of [['data-driven',dataDrivenLessons],['growth-analytics',growthLessons]] as const){
  await page.goto(`/theory/${path}?lesson=${lessons[0].id}`)
  for(const [i,lesson] of lessons.entries()){
   await expect(page.locator('.thinking-article h1')).toHaveText(lesson.title)
   if(lesson.id.startsWith('mindset-')){
    await expect(page.locator('#mindset-visual')).toBeVisible()
    await expect(page.locator('#mindset-section-0')).toContainText(lesson.sections[0].text.split('\n\n')[0])
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
    if(i<lessons.length-1)await page.locator('.ai-doc-pagination button').last().click()
    continue
   }
   await expect(page.locator('#lesson-understand h2')).toHaveText(thinkingLessonDetails[lesson.id].explanation.title)
   await expect(page.locator('.thinking-figure')).toBeVisible()
   await expect(page.locator('.thinking-character-story')).toBeVisible()
   await expect(page.locator('.thinking-character-story')).toContainText(thinkingCharacterStories[lesson.id].question)
   await expect(page.locator('.thinking-character-story')).toContainText(thinkingCharacterStories[lesson.id].answer)
   await expect(page.locator('.thinking-character-drawing')).toHaveAccessibleName(thinkingCharacterStories[lesson.id].description)
   if(i<10)await page.locator('.thinking-character-story').screenshot({path:`/tmp/thinking-character-${lesson.id}-${width}.png`})
   await expect(page.locator('.thinking-data-table tbody tr')).toHaveCount(thinkingLessonDetails[lesson.id].table.rows.length)
   const csv=await page.request.get(`/datasets/thinking/${lesson.id}.csv`)
   expect(csv.ok()).toBe(true);expect(await csv.text()).toContain(thinkingLessonDetails[lesson.id].table.columns[0])
   await expect(page.getByText('ĐẾN LƯỢT BẠN',{exact:true})).toHaveCount(0)
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
   await expect(page.locator('#lesson-conclusion')).toContainText(thinkingLessonDetails[lesson.id].conclusion)
   await expect(page.locator('#lesson-practice,.thinking-assignment')).toHaveCount(0)
   await expect(page.getByRole('heading',{name:'Thực hành',exact:true})).toHaveCount(0)
   if([0,10,17,19,23].includes(i)){await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:`/tmp/thinking-deep-${lesson.id}-${width}.png`,fullPage:true})}
   if(i<lessons.length-1)await page.locator('.ai-doc-pagination button').last().click()
  }
 }
 expect(errors).toEqual([])
})
test('chart controls change the illustration and lesson navigation resets their state',async({page})=>{
 test.setTimeout(60000)
 await setup(page)
 await page.goto('/theory/data-driven?lesson=data-driven-11')
 await page.getByRole('button',{name:'Thử cắt trục tại 150 triệu'}).click()
 await expect(page.getByRole('button',{name:'Đưa trục về 0'})).toHaveAttribute('aria-pressed','true')
 await expect(page.locator('.thinking-chart-unit')).toContainText('150')
 await expect(page.locator('.thinking-chart-controls')).toContainText('doanh thu thực chỉ giảm 20%')
 await page.goto('/theory/data-driven?lesson=data-driven-12')
 const compare=page.getByRole('button',{name:'Ẩn Không gồm đơn sỉ'})
 await compare.click();await expect(page.getByRole('button',{name:'Hiện Không gồm đơn sỉ'})).toHaveAttribute('aria-pressed','false')
 await page.goto('/theory/data-driven?lesson=data-driven-11')
 await expect(page.getByRole('button',{name:'Thử cắt trục tại 150 triệu'})).toHaveAttribute('aria-pressed','false')
 await page.goto('/theory/growth-analytics?lesson=growth-20')
 await expect(page.getByRole('img',{name:/Khoảng tin cậy xấp xỉ 95%/})).toBeVisible()
 await expect(page.locator('.thinking-article')).toContainText('−0,74 đến +4,74')
})
