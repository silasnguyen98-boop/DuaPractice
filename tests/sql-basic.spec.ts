import { test, expect, type Page } from '@playwright/test'
import { sqlLessons, sqlTracks } from '../src/sqlLessons'
import { practiceCatalog } from '../src/practiceCatalog'
import { getSqlFixtures } from '../src/sqlDatasets'
async function setup(page: Page, progress: object[] = []) {
  await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[{id:'practice/sql',title:'SQL Cơ bản',kind:'Thực hành',path:'/practice/sql',mode:'open',pricing:'free'}]}}))
  await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[{course:'practice/sql',status:'approved',enrolledAt:1}]}}))
  await page.route('**/api/notifications**',r=>r.fulfill({json:{items:[],unreadCount:0,total:0}}))
  await page.route('**/api/auth/session', route => route.fulfill({json:{configured:true,user:{id:'sql-basic-student',name:'Học viên',email:'student@example.test',role:'student'}}}))
  await page.route('**/api/auth/access', route => route.fulfill({json:{allowed:true}}))
  await page.route('**/api/learning/progress', route => route.fulfill({json:{progress}}))
}
test('SQL Basic replaces legacy practice with 120 exercises in 12 groups', () => {
  expect(sqlLessons).toHaveLength(120)
  expect(sqlTracks).toHaveLength(12)
  expect(new Set(sqlLessons.map(l=>l.id)).size).toBe(120)
  expect(sqlTracks.map(t=>sqlLessons.filter(l=>l.track===t.id).length)).toEqual([10,12,8,8,10,10,10,10,12,12,8,10])
  expect(sqlLessons.every(l=>l.id.startsWith('sql-basic-'))).toBe(true)
  expect(practiceCatalog.find(c=>c.id==='sql-basic')?.lessons).toHaveLength(120)
  for (const lesson of sqlLessons) expect(getSqlFixtures(lesson)).toHaveLength(4)
})

test('all SQL answers execute on four fixtures and unfinished starters fail', async ({page}) => {
  test.setTimeout(120000)
  await setup(page)
  await page.goto('/practice/sql')
  const failures = await page.evaluate(async lessons => {
    const path='/src/sqlRuntime.ts'
    const {executeSql}=await import(/* @vite-ignore */path)
    const failures:string[]=[]
    for (const lesson of lessons) {
      try {
        const result=await executeSql(lesson.answer,lesson,true)
        if (result.tests.length!==4 || result.tests.some((t:{passed:boolean})=>!t.passed)) failures.push(lesson.id+': answer failed '+JSON.stringify(result.tests))
        const starter=await executeSql(lesson.starter,lesson,true)
        if (starter.tests.every((t:{passed:boolean})=>t.passed)) failures.push(lesson.id+': starter passed')
      } catch (e) { failures.push(lesson.id+': '+String(e)) }
    }
    return failures
  },sqlLessons)
  expect(failures).toEqual([])
})

test('independent business results and compatibility semantics match the specification',async({page})=>{
  await setup(page)
  await page.goto('/practice/sql')
  const results=await page.evaluate(async()=>{
    const runtimePath='/src/sqlRuntime.ts',lessonsPath='/src/sqlLessons.ts'
    const {executeSql}=await import(/* @vite-ignore */runtimePath)
    const {sqlLessons}=await import(/* @vite-ignore */lessonsPath)
    const ids=['sql-basic-select-01','sql-basic-where-01','sql-basic-select-08','sql-basic-group-having-03','sql-basic-join-03','sql-basic-group-having-04','sql-basic-case-null-01','sql-basic-join-04','sql-basic-join-05']
    const output=[]
    for (const id of ids) {
      const lesson=sqlLessons.find((l:{id:string})=>l.id===id)
      output.push((await executeSql(lesson.answer,lesson,false)).result)
    }
    const lesson={...sqlLessons[0],tables:['Customers','Orders','Products']}
    const scalar=await executeSql(`SELECT DATEADD(month,1,'2026-01-31') AS NextMonth, DATEADD(year,1,'2024-02-29') AS Anniversary, DATEDIFF(month,'2026-01-31','2026-02-01') AS MonthBoundaries, DATEDIFF(day,'2026-03-01','2026-02-28') AS NegativeDays, RIGHT('abc',0) AS EmptyRight, CONCAT('a',NULL,'b') AS Joined, ISNULL(NULL,7) AS Fallback, LEFT('🙂abc',1) AS UnicodeLeft;`,lesson,false)
    const nested=await executeSql(`SELECT TOP (2) p.ProductID, p.Price, 'TOP 99 RIGHT(x)' AS Literal FROM (SELECT TOP 5 ProductID, Price FROM Products ORDER BY Price DESC, ProductID) p ORDER BY p.Price ASC,p.ProductID; -- TOP 55`,lesson,false)
    const duplicates=await executeSql('SELECT DISTINCT TOP 1 Category FROM Products ORDER BY Category;',lesson,false)
    return {output,scalar:scalar.result,nested:nested.result,duplicates}
  })
  expect(results.output[0].values).toHaveLength(6)
  expect(results.output[0].columns).toEqual(['CustomerID','CustomerName','City','Region','Email','Phone','SignupDate'])
  expect(results.output[1].values).toEqual([[101,1500000],[103,2400000],[106,3000000],[108,2000000]])
  expect(results.output[2].values).toEqual([[4,'Tablet',3000000],[6,'Phone',2000000],[1,'Laptop Pro',1500000],[3,'Monitor Pro',800000],[5,'Keyboard',750000]])
  expect(results.output[3].values.sort()).toEqual([['North',3900000],['South',4000000]].sort())
  expect(results.output[4].values).toEqual([[5,'Ha'],[6,'Linh-Ngoc']])
  expect(results.output[5].values).toEqual([[2025,12,750000],[2026,1,2500000],[2026,2,2400000],[2026,3,5000000]])
  expect(results.output[6].values).toEqual([[101,'Medium'],[102,'Medium'],[103,'High'],[104,'Low'],[105,'Low'],[106,'High'],[107,'Low'],[108,'High']])
  expect(results.output[7].values).toHaveLength(8)
  expect(results.output[8].values).toHaveLength(10)
  expect(results.output[8].values.filter((row:unknown[])=>row[2]===null)).toHaveLength(2)
  expect(results.duplicates.result.values).toEqual([[null]])
  expect(results.scalar.values).toEqual([['2026-02-28','2025-02-28',1,-1,'','ab',7,'🙂']])
  expect(results.nested.values).toEqual([[5,750000,'TOP 99 RIGHT(x)'],[3,800000,'TOP 99 RIGHT(x)']])
})

for (const width of [1440,390]) test(`SQL basic navigation and query grading at ${width}px`,async({page})=>{
  await setup(page)
  const writes:{course:string;lesson:string;completed:boolean}[]=[]
  await page.route('**/api/learning/progress',route=>{
    if(route.request().method()==='PUT'){writes.push(route.request().postDataJSON());return route.fulfill({json:{ok:true}})}
    return route.fulfill({json:{progress:[]}})
  })
  await page.setViewportSize({width,height:1000})
  await page.goto('/practice?subject=sql')
  await page.getByRole('link',{name:'SQL Cơ bản · 120 bài học',exact:true}).click()
  await expect(page.locator('.lesson-panel h1')).toHaveText('Danh sách khách hàng')
  const groups=page.locator(width>850?'.track-link':'.track-tabs button')
  await expect(groups).toHaveCount(12)
  for(let i=0;i<12;i++){
    await groups.nth(i).click()
    await expect(page.locator('.lesson-panel h1')).toHaveText(sqlLessons.find(l=>l.track===sqlTracks[i].id)!.title)
  }
  await page.reload()
  await expect(page.locator('.lesson-panel h1')).toHaveText('Top ba khách theo doanh thu Paid')
  await expect(page.locator('.lesson-count')).toContainText('/ 120')
  const answer=sqlLessons.find(l=>l.id==='sql-basic-mixed-01')!.answer
  const editor=page.getByRole('textbox',{name:'Mã SQL',exact:true})
  await editor.click(); await editor.press('ControlOrMeta+A'); await page.keyboard.insertText(answer)
  await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click()
  await expect(page.locator('.test-score')).toHaveText('4/4')
  await expect(page.locator('.success-banner')).toBeVisible()
  await expect.poll(()=>writes.some(w=>w.course==='practice/sql'&&w.lesson==='sql-basic-mixed-01'&&w.completed)).toBe(true)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true)
  await page.evaluate(()=>window.scrollTo(0,0))
  await page.screenshot({path:`/tmp/sql-basic-${width}.png`,fullPage:true})
})

test('legacy SQL IDs do not complete new exercises; new draft resumes',async({page})=>{
  const lesson=sqlLessons.find(l=>l.id==='sql-basic-join-05')!
  await setup(page,[{course:'practice/sql',lesson:'sql-select',completed:true,updatedAt:900},{course:'practice/sql',lesson:lesson.id,completed:false,code:lesson.answer,updatedAt:100}])
  await page.goto('/practice/sql?lesson=sql-select')
  await expect(page.locator('.lesson-panel h1')).toHaveText(lesson.title)
  await expect(page.locator('.sidebar-heading')).toContainText('0/120')
  await expect(page.getByRole('textbox',{name:'Mã SQL',exact:true})).toContainText('FULL OUTER JOIN')
  await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click()
  await expect(page.locator('.test-score')).toHaveText('4/4')
})
