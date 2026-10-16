import { mockEnrolledLearner } from './enrolled-fixture'
import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
type Table={name:string;columns:string[];rows:(string|number|null)[][];styles?:string[]}
type Visual={steps:{title:string;tables:Table[]}[]}
const read=(path:string)=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'))
const visuals=read('../src/sqlAdvancedVisuals.json') as Record<string,Visual>
const snapshots=read('../src/sqlAdvancedExampleResults.json') as Record<string,{sqlHash:string;result:{columns:string[];values:(string|number|null)[][]}}>
const topics=read('../src/sqlAnalystAdvancedTopics.json') as {id:string;example:string}[]

test.beforeEach(async({page})=>mockEnrolledLearner(page))

test('all 46 animations end with the verified SQL Server result for the current query',()=>{
 expect(Object.keys(visuals)).toHaveLength(46)
 for(const topic of topics){
  expect(snapshots[topic.id].sqlHash).toBe(createHash('sha256').update(topic.example).digest('hex'))
  const steps=visuals[topic.id].steps
  expect(steps.length).toBeGreaterThanOrEqual(3)
  const result=steps.at(-1)!.tables[0]
  expect(result.columns).toEqual(snapshots[topic.id].result.columns)
  expect(result.rows).toEqual(snapshots[topic.id].result.values)
 }
})
test('rollback restores account data and moving average frames stay within three rows',()=>{
 const transaction=visuals['sql-da-advanced-05-04'].steps
 const before=transaction[0].tables[0].rows
 const debit=transaction.find(s=>s.title==='Trừ tài khoản 1')!.tables[0].rows
 expect(debit[0][1]).toBe(Number(before[0][1])-100)
 expect(transaction.find(s=>s.title==='ROLLBACK')!.tables[0].rows).toEqual(before)
 for(const step of visuals['sql-da-advanced-01-07'].steps.filter(s=>s.title.startsWith('Dòng'))){
  const states=step.tables[0].styles!
  expect(states.filter(s=>s==='active')).toHaveLength(1)
  expect(states.filter(s=>s==='active'||s==='included').length).toBeLessThanOrEqual(3)
 }
})
for(const width of [1440,390]) test(`SQL animation supports rows, playback, reset and lesson changes at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900})
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.goto('/theory/sql-advanced?lesson=sql-da-advanced-01-01')
 const visual=page.getByRole('region',{name:'Minh họa SQL nâng cao trên dữ liệu'})
 await expect(visual).toBeVisible()
 await expect(visual.locator('table')).toHaveCount(1)
 await visual.getByRole('button',{name:'Bước tiếp',exact:true}).click()
 await expect(visual.locator('.sql-visual-excluded')).toHaveCount(2)
 await visual.getByRole('button',{name:'Bước tiếp',exact:true}).click()
 await expect(visual.locator('.sql-visual-active')).not.toHaveCount(0)
 await visual.getByRole('button',{name:'Về đầu minh họa'}).click()
 await visual.getByRole('combobox').selectOption('700')
 await visual.getByRole('button',{name:'Chạy minh họa',exact:true}).click()
 await expect(visual.getByRole('button',{name:'Phát lại',exact:true})).toBeVisible({timeout:15000})
 await expect(visual.locator('tbody tr')).toHaveCount(8)
 await page.getByRole('button',{name:/Bài tiếp theo/}).click()
 await expect(visual.locator('.sql-visual-position')).toContainText('Bước 1/')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/sql-advanced-animation-${width}.png`,fullPage:true})
})

test('transaction animation shows debit, error and rollback, including reduced motion',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.goto('/theory/sql-advanced?lesson=sql-da-advanced-05-04')
 const visual=page.getByRole('region',{name:'Minh họa SQL nâng cao trên dữ liệu'})
 const balance=()=>visual.locator('tbody tr').first().getByRole('cell').nth(1)
 await expect(balance()).toHaveText('1.000')
 await visual.getByRole('button',{name:'Bước tiếp',exact:true}).click()
 await visual.getByRole('button',{name:'Bước tiếp',exact:true}).click()
 await expect(balance()).toHaveText('900')
 await visual.getByRole('button',{name:'Bước tiếp',exact:true}).click()
 await expect(visual.locator('.sql-visual-caption')).toContainText('CATCH')
 await visual.getByRole('button',{name:'Bước tiếp',exact:true}).click()
 await expect(visual.locator('.sql-visual-caption')).toContainText('ROLLBACK')
 await expect(balance()).toHaveText('1.000')
 await expect(visual.locator('.sql-visual-changed').first()).toHaveCSS('animation-name','none')
})
