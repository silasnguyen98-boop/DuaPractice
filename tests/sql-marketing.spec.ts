import {test,expect,type Page} from '@playwright/test'
import {sqlMarketingLessons as lessons,sqlMarketingTracks,sqlMarketingTitle} from '../src/sqlMarketingLessons'
import {practiceCatalog} from '../src/practiceCatalog'
import {parseRoute,routePath,normalizeRoute} from '../src/routeModel'
import {getSqlDataset} from '../src/sqlDatasets'
async function setup(page:Page,progress:object[]=[]){
 await page.route('**/api/learning/answers?**',r=>{const url=new URL(r.request().url());return r.fulfill({json:{allowed:true,purchased:false,price:50000,content:lessons.find(l=>l.id===url.searchParams.get('lesson'))}})})
 await page.route('**/api/notifications**',r=>r.fulfill({json:{items:[],total:0,unreadCount:0}}))
 await page.route('**/api/learning/garden',r=>r.fulfill({json:{garden:{coins:0,version:1}}}))
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'marketing-user',name:'Học viên Marketing',email:'marketing@example.test',role:'student'}}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[{id:'practice/sql-marketing',title:sqlMarketingTitle,mode:'approval',pricing:'members'}]}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[{course:'practice/sql-marketing',status:'approved'}]}}))
 await page.route('**/api/auth/access',r=>r.fulfill({json:{allowed:true}}))
 await page.route('**/api/learning/badges',r=>r.fulfill({json:{badges:[]}}))
}
test('Marketing catalog, route and dataset stay separate from the other SQL classes',()=>{
 expect(lessons).toHaveLength(40);expect(sqlMarketingTracks).toHaveLength(4)
 expect(practiceCatalog.find(c=>c.id==='sql-marketing')?.lessons).toHaveLength(40)
 const route=parseRoute('/practice/sql-marketing/')
 expect(routePath(route)).toBe('/practice/sql-marketing');expect(route.language).toBe('sql')
 expect(normalizeRoute({...route,language:'python'}).practiceCourse).toBeUndefined()
 expect(getSqlDataset(lessons[0]).tables).toHaveLength(11)
 expect(getSqlDataset(lessons[0]).tables[0].columns).toContain('customer_id')
})
for(const width of [1440,390])test(`Marketing cases and schema work at ${width}px`,async({page})=>{
 await setup(page);await page.setViewportSize({width,height:1000})
 await page.goto('/practice?subject=sql')
 await page.getByRole('link',{name:`${sqlMarketingTitle} · 40 bài học`,exact:true}).click()
 await expect(page.locator('.lesson-panel h1')).toHaveText('Danh sách khách hàng')
 await expect(page.locator('.track-summary')).toContainText('/40')
 await expect(page.locator('#sql-practice-editor .language-tag')).toContainText('SQL Server')
 await expect(page.locator('.sql-data-section-heading')).toContainText('11 bảng')
 await expect(page.locator('.sql-data-table')).toHaveCount(11)
 const groups=page.locator(width>850?'.track-link':'.track-tabs button')
 await expect(groups).toHaveCount(4)
 for(let i=0;i<4;i++){await groups.nth(i).click();await expect(page.locator('.lesson-panel h1')).toHaveText(lessons[i*10].title)}
 await page.locator('.sql-marketing-schema summary').click()
 await expect(page.locator('.sql-marketing-schema-grid section')).toHaveCount(11)
 await expect(page.locator('.sql-marketing-schema')).toContainText('campaign_channels')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/sql-marketing-${width}.png`,fullPage:true})
})
test('Marketing restores its own draft and sends the distinct course to execution and progress APIs',async({page})=>{
 const lesson=lessons[26]
 await setup(page,[{course:'practice/sql',lesson:'sql-basic-select-01',code:'SELECT 123;',completed:true,updatedAt:1},{course:'practice/sql-marketing',lesson:lesson.id,code:lesson.answer,completed:false,updatedAt:2}])
 let request:Record<string,unknown>|undefined,saved:Record<string,unknown>|undefined
 await page.route('**/api/learning/progress',r=>{if(r.request().method()==='PUT')saved=r.request().postDataJSON();return r.fulfill({json:{progress:[{course:'practice/sql-marketing',lesson:lesson.id,code:lesson.answer,completed:Boolean(saved?.completed),updatedAt:2}]}})})
 await page.route('**/api/practice/sql-marketing/execute',r=>{request=r.request().postDataJSON();return r.fulfill({json:{result:{columns:['customer_id','recency_days','frequency','monetary','r_score','f_score','m_score'],values:[[1,3,5,20000000,5,5,5]]},tests:[{label:'Dữ liệu chính',passed:true},{label:'Biên dữ liệu',passed:true},{label:'Trạng thái khác',passed:true}]}})})
 await page.goto('/practice/sql-marketing')
 await expect(page.locator('.lesson-panel h1')).toHaveText(lessons[26].title)
 await expect(page.locator('.cm-content').first()).toContainText('WITH')
 await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click()
 await expect(page.locator('.success-banner')).toBeVisible()
 expect(request?.lessonId).toBe(lesson.id);expect(request?.code).toBe(lesson.answer)
 await expect.poll(()=>saved?.course).toBe('practice/sql-marketing')
 await expect.poll(()=>saved?.completed).toBe(true)
 await page.getByRole('button',{name:'Bài tiếp theo',exact:true}).click()
 await expect(page.locator('.lesson-panel h1')).toHaveText(lessons[27].title)
 await page.reload();await expect(page.locator('.lesson-panel h1')).toHaveText(lessons[27].title)

})

test('Marketing editor executes and grades real SQL Server answers across levels',async({page})=>{
 test.setTimeout(120000)
 test.skip(!process.env.SQL_SANDBOX_TEST_HOST,'Set SQL_SANDBOX_TEST_HOST for native browser integration')
 const {readFileSync}=await import('node:fs')
 const {createAdvancedRunner}=await import('../server/sql-advanced-runner.mjs')
 const env=Object.fromEntries(readFileSync('.env.sql.local','utf8').trim().split('\n').map(line=>{const i=line.indexOf('=');return[line.slice(0,i),line.slice(i+1)]}))
 const runner=createAdvancedRunner({server:process.env.SQL_SANDBOX_TEST_HOST,port:1433,password:env.MSSQL_SA_PASSWORD})!
 await setup(page)
 const writes:{course:string;lesson:string;completed:boolean}[]=[]
 await page.route('**/api/learning/progress',r=>{
  if(r.request().method()==='PUT'){writes.push(r.request().postDataJSON());return r.fulfill({json:{ok:true}})}
  return r.fulfill({json:{progress:[]}})
 })
 await page.route('**/api/practice/sql-marketing/execute',async r=>{
  try{await r.fulfill({json:await runner.run(r.request().postDataJSON())})}
  catch(error){await r.fulfill({status:400,json:{error:String((error as Error).message)}})}
 })
 try{
  for(const index of [0,26,39]){
   const lesson=lessons[index]
   await page.goto(`/practice/sql-marketing?lesson=${lesson.id}`)
   await expect(page.locator('.lesson-panel h1')).toHaveText(lesson.title)
   const editor=page.getByRole('textbox',{name:'Mã SQL',exact:true})
   await editor.click();await editor.press('ControlOrMeta+A');await page.keyboard.insertText(lesson.answer)
   await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click()
   await expect(page.locator('.success-banner,.output-error')).toBeVisible({timeout:45000})
   await expect(page.locator('.output-error')).toHaveCount(0)
   await expect(page.locator('.test-score')).toHaveText('3/3')
   await expect.poll(()=>writes.some(w=>w.course==='practice/sql-marketing'&&w.lesson===lesson.id&&w.completed)).toBe(true)
  }
  await page.locator('.success-banner').scrollIntoViewIfNeeded()
  await page.screenshot({path:'/tmp/sql-marketing-native-browser.png',fullPage:true})
 }finally{await runner.close()}
})

test('Marketing briefs, connected ER diagram and multiline SQL are readable',async({page})=>{
 await setup(page,[{course:'practice/sql-marketing',lesson:lessons[0].id,code:'SELECT full_name,email,phone,city FROM customers;',completed:false,updatedAt:2}])
 await page.goto('/practice/sql-marketing')
 await expect(page.locator('.learning-overview .eyebrow')).toHaveText('SQL MARKETING · 4 CẤP ĐỘ · 40 BÀI')
 await expect(page.locator('.sql-marketing-brief h3')).toHaveText(['Bối cảnh','Việc cần làm','Cách tính và phạm vi dữ liệu','Kết quả cần trả về'])
 await expect(page.locator('.sql-case-outputs dt code')).toHaveText(['full_name','email','phone','city'])
 await expect(page.locator('.sql-marketing-erd')).toBeVisible()
 await expect(page.locator('.sql-erd-table')).toHaveCount(11)
 await expect(page.locator('.sql-erd-relation')).toHaveCount(13)
 await expect(page.locator('[data-relation="customers.customer_id → orders.customer_id"]')).toHaveCount(1)
 await expect(page.locator('[data-relation="orders.order_id → content.order_id"]')).toHaveCount(0)
 await page.getByRole('button',{name:'Định dạng SQL',exact:true}).click()
 await expect(page.locator('#sql-practice-editor .cm-content[contenteditable="true"] .cm-line')).toHaveCount(7)
 await expect(page.getByRole('textbox',{name:'Mã SQL',exact:true})).toContainText('FROM')
 await page.getByRole('button',{name:'Xem đáp án',exact:true}).click()
 await expect(page.locator('#sql-answer .cm-line')).toHaveCount(7)
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:950})
  await page.getByRole('button',{name:'Mở rộng sơ đồ',exact:true}).click()
  const dialog=page.getByRole('dialog',{name:'Sơ đồ dữ liệu Marketing',exact:true})
  await expect(dialog).toBeVisible()
  await page.getByRole('button',{name:'Phóng to sơ đồ',exact:true}).click()
  await expect(page.getByLabel('Tỷ lệ sơ đồ')).toHaveText('95%')
  await page.getByRole('button',{name:'Vừa khung',exact:true}).click()
  expect(await dialog.evaluate(node=>node.scrollWidth<=node.clientWidth+1)).toBe(true)
  await page.screenshot({path:`/tmp/sql-marketing-diagram-${width}.png`})
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(page.getByRole('button',{name:'Mở rộng sơ đồ',exact:true})).toBeFocused()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 }
 await page.setViewportSize({width:1440,height:1000})
 await page.locator('.sql-marketing-brief').first().scrollIntoViewIfNeeded()
 await page.screenshot({path:'/tmp/sql-marketing-readable-brief.png'})
})

test('all Marketing reference answers are multiline and shared with the backend',async()=>{
 const {readFileSync}=await import('node:fs')
 const catalog=JSON.parse(readFileSync('server/sql-marketing-catalog.json','utf8'))
 for(const lesson of lessons){expect(lesson.answer.split('\n').length).toBeGreaterThan(2);expect(catalog.lessons.find((l:{id:string})=>l.id===lesson.id).answer).toBe(lesson.answer)}
})
