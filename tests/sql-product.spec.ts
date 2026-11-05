import {test,expect,type Page} from '@playwright/test'
import {sqlProductLessons as lessons,sqlProductTracks,sqlProductTitle} from '../src/sqlProductLessons'
import {practiceCatalog} from '../src/practiceCatalog'
import {parseRoute,routePath,normalizeRoute} from '../src/routeModel'
import {getSqlDataset} from '../src/sqlDatasets'
async function setup(page:Page,progress:object[]=[]){
 await page.route('**/api/notifications**',r=>r.fulfill({json:{items:[],total:0,unreadCount:0}}))
 await page.route('**/api/learning/garden',r=>r.fulfill({json:{garden:{coins:0,version:1}}}))
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'product-user',name:'Học viên Product Analytics',email:'product@example.test',role:'student'}}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[{id:'practice/sql-product',title:sqlProductTitle,mode:'approval',pricing:'members'}]}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[{course:'practice/sql-product',status:'approved'}]}}))
 await page.route('**/api/auth/access',r=>r.fulfill({json:{allowed:true}}))
 await page.route('**/api/learning/badges',r=>r.fulfill({json:{badges:[]}}))
}
test('Product catalog, route and dataset stay separate from the other SQL classes',()=>{
 expect(lessons).toHaveLength(40);expect(sqlProductTracks).toHaveLength(8)
 expect(practiceCatalog.find(c=>c.id==='sql-product')?.lessons).toHaveLength(40)
 const route=parseRoute('/practice/sql-product/')
 expect(routePath(route)).toBe('/practice/sql-product');expect(route.language).toBe('sql')
 expect(normalizeRoute({...route,language:'python'}).practiceCourse).toBeUndefined()
 expect(getSqlDataset(lessons[0]).tables).toHaveLength(9)
 expect(getSqlDataset(lessons[0]).tables[0].columns).toContain('user_id')
})
for(const width of [1440,390])test(`Product cases and schema work at ${width}px`,async({page})=>{
 await setup(page);await page.setViewportSize({width,height:1000})
 await page.goto('/practice?subject=sql')
 await page.getByRole('link',{name:`${sqlProductTitle} · 40 bài học`,exact:true}).click()
 await expect(page.locator('.lesson-panel h1')).toHaveText('Người dùng mới tại Việt Nam')
 await expect(page.locator('.lesson-count')).toContainText('/ 40')
 await expect(page.locator('.lesson-badges')).toContainText('SQL Server')
 await expect(page.locator('.lesson-badges')).toContainText('9 bảng')
 await expect(page.locator('.sql-data-table')).toHaveCount(9)
 const groups=page.locator(width>850?'.track-link':'.track-tabs button')
 await expect(groups).toHaveCount(8)
 for(let i=0;i<8;i++){await groups.nth(i).click();await expect(page.locator('.lesson-panel h1')).toHaveText(lessons[i*5].title)}
 await page.locator('.sql-marketing-schema summary').click()
 await expect(page.locator('.sql-marketing-schema-grid section')).toHaveCount(9)
 await expect(page.locator('.sql-marketing-schema')).toContainText('experiment_assignments')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/sql-product-${width}.png`,fullPage:true})
})

test('Product draft, execution and completion use the separate Product course',async({page})=>{
 const lesson=lessons[31]
 await setup(page,[{course:'practice/sql-marketing',lesson:'sql-marketing-01',code:'SELECT 123;',completed:true,updatedAt:1},{course:'practice/sql-product',lesson:lesson.id,code:lesson.answer,completed:false,updatedAt:2}])
 let request:Record<string,unknown>|undefined,saved:Record<string,unknown>|undefined
 await page.route('**/api/learning/progress',r=>{if(r.request().method()==='PUT')saved=r.request().postDataJSON();return r.fulfill({json:{progress:[{course:'practice/sql-product',lesson:lesson.id,code:lesson.answer,completed:Boolean(saved?.completed),updatedAt:2}]}})})
 await page.route('**/api/practice/sql-product/execute',r=>{request=r.request().postDataJSON();return r.fulfill({json:{result:{columns:['mrr_usd'],values:[[123]]},tests:[{label:'Gốc',passed:true},{label:'Biến thể 1',passed:true},{label:'Biến thể 2',passed:true}]}})})
 await page.goto('/practice/sql-product')
 await expect(page.locator('.lesson-panel h1')).toHaveText(lesson.title)
 await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click()
 await expect(page.locator('.success-banner')).toBeVisible()
 expect(request?.lessonId).toBe(lesson.id)
 expect(request?.code).toBe(lesson.answer)
 await expect.poll(()=>saved?.course).toBe('practice/sql-product')
 await expect.poll(()=>saved?.completed).toBe(true)
})
test('Product ERD expands with nine tables and real user assignment relationship',async({page})=>{
 await setup(page)
 await page.goto('/practice/sql-product')
 await expect(page.locator('.sql-case-outputs dt code')).toHaveText(['user_id','signup_at','acquisition_channel'])
 await expect(page.locator('.sql-erd-relation[data-relation="users.user_id → experiment_assignments.user_id"]')).toHaveCount(1)
 await page.getByRole('button',{name:'Mở rộng sơ đồ',exact:true}).click()
 await expect(page.getByRole('dialog')).toBeVisible()
 await expect(page.locator('dialog .sql-erd-table')).toHaveCount(9)
 await page.getByRole('button',{name:'Đóng sơ đồ',exact:true}).click()
 await expect(page.getByRole('dialog')).toHaveCount(0)
})
