import {test,expect,type Page} from '@playwright/test'
import {readFileSync} from 'node:fs'
import {mergedThinkingLessons} from '../src/mergedThinkingLessons'
const read=(name:string)=>JSON.parse(readFileSync(new URL(`../server/${name}`,import.meta.url),'utf8'))
async function setup(page:Page){
 const saved:Record<string,unknown>[]=[]
 await page.route('**/api/**',route=>{
  const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'merged-reader',name:'An',email:'an@merge.test',role:'guest'}}})
  if(path==='/api/learning/courses')return route.fulfill({json:{courses:read('course-catalog.json'),theoryCards:read('theory-catalog.json'),practiceCards:[]}})
  if(path==='/api/learning/enrollments')return route.fulfill({json:{enrollments:[{course:'theory/data-driven',status:'approved',enrolledAt:1}]}})
  if(path==='/api/learning/progress'){
   if(route.request().method()==='PUT')saved.push(route.request().postDataJSON())
   return route.fulfill({json:{progress:saved}})
  }
  return route.fulfill({json:{items:[],edits:[],notifications:[]}})
 })
 return saved
}
test('one merged card replaces both previous cards and legacy subject filter still works',async({page})=>{
 await setup(page);await page.goto('/theory?subject=data-mindset')
 const cards=page.locator('.theory-course-item')
 await expect(cards).toHaveCount(1)
 await expect(cards).toContainText('Data Mindset & Data-Driven')
 await expect(cards).toContainText('23 bài')
})
for(const [course,old,expected] of [['data-mindset','mindset-03','mindset-03'],['data-mindset','mindset-13','data-driven-16'],['data-driven','data-driven-02','data-driven-01']])test(`legacy link ${course}/${old} preserves the mapped lesson and canonical progress`,async({page})=>{
 const saved=await setup(page)
 await page.goto(`/theory/${course}?lesson=${old}&ref=legacy`)
 await expect(page).toHaveURL(new RegExp(`/theory/data-driven\\?lesson=${expected}&ref=legacy`))
 await expect(page.locator('.thinking-article h1')).toHaveText(mergedThinkingLessons.find(l=>l.id===expected)!.title)
 await page.getByRole('button',{name:/Đánh dấu đã học xong|Học xong · sang bài tiếp|Hoàn thành · Nhận [\d.]+ DUA/,exact:true}).click()
 await expect.poll(()=>saved.some(p=>p.course==='theory/data-driven'&&p.lesson===expected&&p.completed===true)).toBe(true)
})
for(const width of [1440,390])test(`all 23 merged lessons render and navigate at ${width}px`,async({page})=>{
 test.setTimeout(90000)
 await setup(page);await page.setViewportSize({width,height:1000})
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto('/theory/data-driven?lesson=data-driven-01')
 for(const [i,lesson] of mergedThinkingLessons.entries()){
  await expect(page.locator('.thinking-article h1')).toHaveText(lesson.title)
  await expect(page.locator('.thinking-lesson-meta')).toContainText(`Bài ${i+1}/23`)
  await expect(page.locator('.ai-doc-lead')).toHaveText(lesson.intro)
  await expect(page.locator('.classroom-goals li')).toHaveText(lesson.goals)
  await expect(page.locator('#lesson-conclusion')).toContainText(lesson.narrativeConclusion)
  for(const section of lesson.sections)await expect(page.locator('.thinking-article h2',{hasText:section.title})).toHaveCount(1)
  if(lesson.id.startsWith('mindset-'))await expect(page.locator('#mindset-visual')).toBeVisible()
  else await expect(page.locator('#lesson-data .thinking-data-table')).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
  if(i===2)await page.screenshot({path:`/tmp/thinking-merged-${width}.png`,fullPage:false})
  if(i<mergedThinkingLessons.length-1)await page.locator('.ai-doc-pagination button').last().click()
 }
 expect(errors).toEqual([])
 if(width===390){await expect(page.locator('#thinking-lesson optgroup')).toHaveCount(6);await expect(page.locator('#thinking-lesson option')).toHaveCount(23)}
})
