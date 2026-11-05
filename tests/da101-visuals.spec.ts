import {test,expect} from '@playwright/test'
import {da101Journey} from '../src/da101Journey'
import {da101Foundations} from '../src/da101Foundations'
import {da101Cases} from '../src/da101Cases'
import {da101Visuals} from '../src/da101VisualContent'
import {readFileSync} from 'node:fs'
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8'))
for(const width of [1440,390])test(`DA101 has relevant interactive visuals across 16 lessons at ${width}`,async({page})=>{
 test.setTimeout(90000)
 await page.setViewportSize({width,height:1000})
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'learner',name:'An',email:'an@test.local',role:'guest'}}}))
 await page.route('**/api/notifications?**',r=>r.fulfill({json:{items:[],unreadCount:0}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[{course:'theory/da101',status:'approved'}]}}))
 await page.route('**/api/learning/lesson-content?**',r=>r.fulfill({json:{edits:[]}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.goto('/theory/da101')
 for(let index=1;index<=16;index++){
  const id=`da101-${String(index).padStart(2,'0')}`,visual=da101Visuals[id]
  const header=(await page.locator('.da101-shell .ai-doc-header').boundingBox())!,body=(await page.locator('#da101-foundation').boundingBox())!
  expect(Math.abs(header.x-body.x)).toBeLessThan(1)
  expect(Math.abs(header.width-body.width)).toBeLessThan(1)
  const paragraph=(await page.locator('#da101-foundation>p').first().boundingBox())!
  expect(Math.abs(paragraph.width-body.width)).toBeLessThan(1)
  const figure=page.getByRole('figure',{name:visual.title,exact:true})
  await page.getByText('Xem sơ đồ tóm tắt',{exact:true}).click()
  await expect(figure).toBeVisible()
  await expect(page.locator('.thinking-character-story')).toContainText(da101Cases[id].question)
  await expect(page.locator('.thinking-character-reply')).toHaveText(da101Cases[id].answer)
  await expect(page.locator('#da101-data tbody tr')).toHaveCount(da101Cases[id].table.rows.length)
  const foundation=da101Foundations[id]
  await expect(page.locator('#da101-foundation h2')).toHaveText(foundation.title)
  for(const paragraph of foundation.knowledge)await expect(page.locator('#da101-foundation')).toContainText(paragraph)
  await expect(page.locator('#da101-contrast > h2')).toHaveText(foundation.contrastTitle)
  for(const paragraph of foundation.contrast)await expect(page.locator('#da101-contrast')).toContainText(paragraph)
  await expect(page.locator('#da101-conclusion')).toContainText(foundation.scope)
  expect(await page.locator('#da101-foundation').evaluate(el=>Boolean(el.compareDocumentPosition(document.querySelector('#da101-data')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true)
  await figure.getByRole('button').last().click()
  await expect(figure.locator('.da101-concept-detail')).toContainText(visual.steps.at(-1)!.detail)
  await expect(figure.getByRole('button').last()).toHaveAttribute('aria-pressed','true')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await page.getByText('Xem sơ đồ tóm tắt',{exact:true}).click()
  await expect(page.locator('#da101-analysis .da101-reasoning-steps>li')).toHaveCount(da101Cases[id].steps.length)
  await expect(page.locator('#da101-check')).toContainText(da101Journey[id].exercise)
  await expect(page.locator('#da101-check details')).not.toHaveAttribute('open','')
  await page.getByText('Xem cách lập luận gợi ý',{exact:true}).click()
  await expect(page.locator('#da101-check details p')).toBeVisible()
  await expect(page.locator('#da101-check details p')).toHaveText(da101Journey[id].answer)
  await expect(page.locator('.da101-lesson-bridge')).toHaveText(da101Journey[id].bridge)
  await expect(page.locator('#da101-analysis > p')).toHaveCount(3)
  if([1,7,12,16].includes(index)){
   await page.screenshot({path:`/tmp/dua-da101-foundation-${index}-${width}.png`,fullPage:true})
  }
  if(index<16)await page.locator('.ai-doc-pagination button').last().click()
 }
})
