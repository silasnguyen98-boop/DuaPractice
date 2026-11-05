import {test,expect} from '@playwright/test'
import {sqlBankingCourses} from '../src/sqlBankingCourses'
import {practiceCatalog} from '../src/practiceCatalog'
import {parseRoute,routePath,normalizeRoute} from '../src/routeModel'
import {getSqlDataset} from '../src/sqlDatasets'
for(const course of sqlBankingCourses){
 test(`${course.id} routes, catalog and data are separate`,()=>{
  const route=parseRoute('/practice/'+course.id+'/')
  expect(routePath(route)).toBe('/practice/'+course.id)
  expect(normalizeRoute({...route,language:'python'}).practiceCourse).toBeUndefined()
  expect(practiceCatalog.find(c=>c.id===course.id)?.lessons).toHaveLength(40)
  expect(getSqlDataset(course.lessons[0]).tables).toHaveLength(9)
 })
 for(const width of [1440,390])test(`${course.id} classroom at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:1000})
  await page.route('**/api/notifications**',r=>r.fulfill({json:{items:[],total:0,unreadCount:0}}))
  await page.route('**/api/learning/garden',r=>r.fulfill({json:{garden:{coins:0,version:1}}}))
  await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'banking-user',name:'Học viên',email:'banking@example.test',role:'student'}}}))
  await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
  await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[{id:'practice/'+course.id,title:course.title,mode:'approval',pricing:'members'}]}}))
  await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[{course:'practice/'+course.id,status:'approved'}]}}))
  await page.route('**/api/auth/access',r=>r.fulfill({json:{allowed:true}}))
  await page.route('**/api/learning/badges',r=>r.fulfill({json:{badges:[]}}))
  await page.goto('/practice/'+course.id)
  await expect(page.locator('.lesson-panel h1')).toHaveText(course.lessons[0].title)
  await expect(page.locator('.lesson-count')).toContainText('/ 40')
  await expect(page.locator('.sql-data-table')).toHaveCount(9)
  const groups=page.locator(width>850?'.track-link':'.track-tabs button');await expect(groups).toHaveCount(4)
  for(let i=0;i<4;i++){await groups.nth(i).click();await expect(page.locator('.lesson-panel h1')).toHaveText(course.lessons[i*10].title)}
  await page.getByRole('button',{name:'Mở rộng sơ đồ',exact:true}).click()
  await expect(page.locator('dialog .sql-erd-table')).toHaveCount(9)
  await page.getByRole('button',{name:'Đóng sơ đồ',exact:true}).click()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  let sent:Record<string,unknown>|undefined,saved:Record<string,unknown>|undefined
  await page.route('**/api/practice/'+course.id+'/execute',r=>{sent=r.request().postDataJSON();return r.fulfill({json:{result:{columns:['n'],values:[[1]]},tests:[{label:'Mô phỏng',passed:true}]}})})
  await page.route('**/api/learning/progress',r=>{if(r.request().method()==='PUT')saved=r.request().postDataJSON();return r.fulfill({json:{progress:[]}})})
  await page.locator('.cm-content').fill('SELECT 1;')
  await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click()
  await expect(page.locator('.success-banner')).toBeVisible()
  expect(sent?.lessonId).toBe(course.lessons[30].id)
  await expect.poll(()=>saved?.course).toBe('practice/'+course.id)
  await page.screenshot({path:`/tmp/${course.id}-${width}.png`,fullPage:true})
 })
}
