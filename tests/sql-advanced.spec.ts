import { test, expect, type Page } from '@playwright/test'
import { sqlAdvancedLessons as lessons, sqlAdvancedTracks as tracks } from '../src/sqlAdvancedLessons'
import { sqlLessons as basics } from '../src/sqlLessons'
import { practiceCatalog } from '../src/practiceCatalog'
import { parseRoute, routePath, normalizeRoute } from '../src/routeModel'
async function setup(page: Page, progress: object[] = []) {
  await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:practiceCatalog.map(card=>({id:card.course,title:card.title,mode:card.membersOnly?'approval':'open'}))}}))
  await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:practiceCatalog.map(card=>({course:card.course,status:'approved'}))}}))
  await page.route('**/api/learning/badges',r=>r.fulfill({json:{badges:[]}}))
  await page.route('**/api/notifications**',r=>r.fulfill({json:{items:[],total:0,unreadCount:0}}))
  await page.route('**/api/learning/garden',r=>r.fulfill({json:{garden:{coins:0,version:1}}}))

  await page.route('**/api/auth/session',route=>route.fulfill({json:{configured:true,user:{id:'advanced-student',name:'Học viên',email:'advanced@example.test',role:'student'}}}))
  await page.route('**/api/learning/progress',route=>route.fulfill({json:{progress}}))
  await page.route('**/api/auth/access',route=>route.fulfill({json:{allowed:true}}))
}
test('advanced SQL has 120 native exercises and a separate SQL route',()=>{
 expect(lessons).toHaveLength(120)
 expect(tracks).toHaveLength(12)
 expect(tracks.map(t=>lessons.filter(l=>l.track===t.id).length)).toEqual([10,10,10,12,12,10,8,10,12,10,8,8])
 expect(new Set(lessons.map(l=>l.id)).size).toBe(120)
 expect(lessons.every(l=>l.engine==='sqlserver')).toBe(true)
 expect(basics).toHaveLength(120)
 expect(practiceCatalog.find(c=>c.id==='sql-advanced')?.lessons).toHaveLength(120)
 const route=parseRoute('/practice/sql-advanced/')
 expect(route.language).toBe('sql')
 expect(routePath(route)).toBe('/practice/sql-advanced')
 expect(routePath({...route,language:'python'})).toBe('/practice/python')
 expect(normalizeRoute({...route,section:'knowledge'}).practiceCourse).toBeUndefined()
 expect(routePath(parseRoute('/practice/python-visualization'))).toBe('/practice/python-visualization')
})
for(const width of [1440,390])test(`advanced SQL navigation and lessons at ${width}px`,async({page})=>{
 await setup(page)
 await page.setViewportSize({width,height:1000})
 await page.goto('/practice?subject=sql')
 await expect(page.locator('.theory-course-card')).toHaveCount(practiceCatalog.filter(card=>card.subject==='sql').length)
 await page.getByRole('link',{name:'Thực chiến SQL nâng cao · 120 bài học',exact:true}).click()
 await expect(page.locator('.lesson-panel h1')).toHaveText('Nhân viên cùng người quản lý')
 const groups=page.locator(width>850?'.track-link':'.track-tabs button')
 await expect(groups).toHaveCount(12)
 for(let i=0;i<tracks.length;i++){
  await groups.nth(i).click()
  await expect(page.locator('.lesson-panel h1')).toHaveText(lessons.find(l=>l.track===tracks[i].id)!.title)
 }
 await page.getByRole('button',{name:'Bài tiếp',exact:true}).click()
 await page.reload()
 await expect(page.locator('.lesson-panel h1')).toHaveText('MoM doanh thu toàn hệ thống')
 await expect(page.locator('.lesson-count')).toContainText('/ 120')
 await expect(page.locator('.lesson-badges')).toContainText('SQL Server')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.evaluate(()=>window.scrollTo(0,0))
 await page.screenshot({path:`/tmp/sql-advanced-${width}.png`,fullPage:true})
})
test('advanced resumes its own draft without overwriting basic SQL progress',async({page})=>{
 const l=lessons.find(l=>l.id==='sql-adv-procedures-01')!
 await setup(page,[{course:'practice/sql',lesson:'sql-basic-join-05',completed:true,updatedAt:500},{course:'practice/sql-advanced',lesson:l.id,completed:false,code:l.answer,updatedAt:100}])
 await page.goto('/practice?subject=sql')
 await page.getByRole('link',{name:'Thực chiến SQL nâng cao · 120 bài học',exact:true}).click()
 await expect(page.locator('.lesson-panel h1')).toHaveText(l.title,{timeout:15000})
 await expect(page.getByRole('textbox',{name:'Mã SQL',exact:true})).toContainText('GetOrdersByDate')
 await page.goto('/practice/sql')
 await expect(page.locator('.lesson-panel h1')).toHaveText('FULL JOIN đối soát')
 await page.goBack()
 await expect(page.locator('.lesson-panel h1')).toHaveText(l.title)
})

test('browser runs native procedures, transactions and execution plan with real SQL Server',async({page})=>{
 test.setTimeout(180000)
 test.skip(!process.env.SQL_SANDBOX_TEST_HOST,'Set SQL_SANDBOX_TEST_HOST to run the native SQL Server integration.')
 const {readFileSync}=await import('node:fs')
 const {createAdvancedRunner}=await import('../server/sql-advanced-runner.mjs')
 const env=Object.fromEntries(readFileSync('.env.sql.local','utf8').trim().split('\n').map(line=>{const i=line.indexOf('=');return [line.slice(0,i),line.slice(i+1)]}))
 const runner=createAdvancedRunner({server:process.env.SQL_SANDBOX_TEST_HOST,password:env.MSSQL_SA_PASSWORD})!
 await setup(page)
 const writes:{course:string;lesson:string;completed:boolean}[]=[]
 await page.route('**/api/learning/progress',route=>{
  if(route.request().method()==='PUT'){writes.push(route.request().postDataJSON());return route.fulfill({json:{ok:true}})}
  return route.fulfill({json:{progress:[]}})
 })
 await page.route('**/api/practice/sql-advanced/execute',async route=>{
  try{const response=await runner.run(route.request().postDataJSON());await route.fulfill({json:response})}
  catch(e){await route.fulfill({status:400,json:{error:String((e as Error).message)}})}
 })
 try{
  await page.goto('/practice/sql-advanced')
  for(const id of ['sql-adv-procedures-01','sql-adv-control-05','sql-adv-dynamic-08']){
   const l=lessons.find(l=>l.id===id)!
   await page.locator('.track-link').nth(tracks.findIndex(t=>t.id===l.track)).click()
   await page.locator('.track-lesson-list .lesson-link').filter({hasText:l.title}).click()
   const editor=page.getByRole('textbox',{name:'Mã SQL',exact:true})
   await editor.click();await editor.press('ControlOrMeta+A');await page.keyboard.insertText(l.answer)
   await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click()
   await expect(page.locator('.success-banner, .output-error')).toBeVisible({timeout:60000})
   await expect(page.locator('.output-error')).toHaveCount(0)
   await expect(page.locator('.success-banner')).toBeVisible()
   await expect.poll(()=>writes.some(w=>w.course==='practice/sql-advanced'&&w.lesson===id&&w.completed)).toBe(true)
  }
  await expect(page.locator('.sql-execution-plan')).toBeVisible()
  expect(await page.locator('.sql-execution-plan tbody tr').count()).toBeGreaterThan(0)
  await expect(page.locator('.sql-execution-plan a')).toHaveAttribute('download','sql-execution-plan.sqlplan')
  await page.evaluate(()=>window.scrollTo(0,0))
  await page.screenshot({path:'/tmp/sql-advanced-native-result.png',fullPage:true})
 }finally{await runner.close()}
})
