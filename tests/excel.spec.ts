import {test,expect,type Page} from '@playwright/test'
import lessons from '../src/excelLessons.json' with {type:'json'}
import catalog from '../server/course-catalog.json' with {type:'json'}
import ranking from '../server/ranking-catalog.json' with {type:'json'}
import editable from '../server/lesson-content-catalog.json' with {type:'json'}
async function setup(page:Page){
 const progress=new Map<string,Record<string,unknown>>()
 await page.route('**/api/**',route=>{
  const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'excel-learner',name:'Học viên Excel',email:'excel@test.local',role:'student'}}})
  if(path==='/api/auth/access')return route.fulfill({json:{allowed:true}})
  if(path==='/api/learning/courses')return route.fulfill({json:{courses:catalog}})
  if(path==='/api/learning/enrollments')return route.fulfill({json:{enrollments:catalog.map(c=>({course:c.id,status:'approved',enrolledAt:1}))}})
  if(path==='/api/learning/lesson-content')return route.fulfill({json:{edits:[]}})
  if(path==='/api/learning/progress'){
   if(route.request().method()==='PUT'){const body=route.request().postDataJSON();progress.set(`${body.course}:${body.lesson}`,{...body,updatedAt:Date.now()})}
   return route.fulfill({json:{progress:[...progress.values()]}})
  }
  return route.fulfill({json:{items:[],total:0,unreadCount:0,badges:[],garden:{coins:0,version:1},rewards:[]}})
 })
 return progress
}
test('Excel registers all 25 source lessons for enrollment, XP and admin editing',()=>{
 expect(lessons).toHaveLength(25)
 expect(new Set(lessons.map(l=>l.id)).size).toBe(25)
 expect(new Set(lessons.map(l=>l.category)).size).toBe(4)
 expect(catalog.find(c=>c.id==='theory/excel')).toMatchObject({title:'Excel for Data Analyst',path:'/theory/excel',mode:'open'})
 expect(ranking['theory/excel']).toEqual(lessons.map(l=>l.id))
 expect(editable.find(c=>c.id==='theory/excel')?.lessons).toHaveLength(25)
 for(const lesson of lessons){expect(lesson.sections.length).toBeGreaterThan(1);expect(lesson.exercise.length).toBeGreaterThan(40);expect(lesson.answer.length).toBeGreaterThan(40);expect(JSON.stringify(lesson)).not.toContain('[CHÈN ẢNH')}
})
for(const width of [1440,390])test(`Excel course renders, switches lessons and saves progress at ${width}px`,async({page})=>{
 test.setTimeout(60000)
 const progress=await setup(page);await page.setViewportSize({width,height:1000})
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto('/theory/excel?lesson=excel-04')
 await expect(page).toHaveURL(/\/theory\/excel\?/)
 await expect(page.getByRole('heading',{level:1,name:'Cách sử dụng phân số trong Excel'})).toBeVisible()
 const demo=page.getByRole('region',{name:'Thử định dạng phân số'})
 await expect(demo.getByRole('status')).toContainText('3/4')
 await demo.getByLabel('Định dạng',{exact:true}).selectOption('number')
 await expect(demo.getByRole('status')).toContainText('0,75')
 await demo.getByLabel('Giá trị số',{exact:true}).fill('2.5')
 await expect(demo.getByRole('status')).toContainText('10')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
 const download=page.waitForEvent('download');await page.getByRole('link',{name:'Tải Excel',exact:true}).click();expect((await download).suggestedFilename()).toBe('excel-data-analyst-practice.xlsx')
 await page.getByRole('button',{name:/Đánh dấu đã học xong|Học xong · sang bài tiếp|Hoàn thành · Nhận [\d.]+ DUA/,exact:true}).click()
 await page.getByRole('button',{name:'Bỏ qua',exact:true}).click()
 await expect.poll(()=>progress.get('theory/excel:excel-04')?.completed).toBe(true)
 await expect(page.getByRole('heading',{level:1})).toHaveText(lessons[4].title)
 await page.goto('/theory/excel?lesson=excel-21')
 const dashboard=page.getByRole('region',{name:'Thử dashboard động'})
 await dashboard.getByLabel('Sản phẩm',{exact:true}).selectOption('P02')
 await expect(dashboard.getByRole('img')).toHaveAttribute('aria-label','Doanh thu P02: 200, 180, 240 VND')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
 await page.screenshot({path:`/tmp/excel-course-${width}.png`,fullPage:false})
 await page.goto('/theory/excel?lesson=excel-25')
 await expect(page.getByRole('heading',{level:1})).toHaveText(lessons[24].title)
 await expect(page.getByRole('button',{name:/Bài tiếp/})).toBeDisabled()
 expect(errors).toEqual([])
})
test('Excel is discoverable separately from Google Sheets and introduction matches the full series',async({page})=>{
 await setup(page);await page.goto('/theory?subject=excel&group=tools')
 await expect(page.getByRole('heading',{name:'Excel for Data Analyst',exact:true})).toBeVisible()
 await expect(page.getByRole('heading',{name:'Google Sheets cho Data',exact:true})).toHaveCount(0)
 await page.goto('/theory/excel?intro=1')
 await expect(page.getByRole('heading',{level:1,name:'Từ một ô dữ liệu đến một báo cáo có thể kiểm tra'})).toBeVisible()
 await expect(page.locator('.course-introduction-prose')).toContainText('25 bài')
})

for(const width of [1440,390])test(`Excel real screenshots load, enlarge and explain steps at ${width}px`,async({page})=>{
 test.setTimeout(90000)
 await setup(page);await page.setViewportSize({width,height:950})
 // Cover different visual forms: worksheet, field layout, slicer, chart, pie and connection flow.
 for(const id of ['excel-11','excel-13','excel-15','excel-16','excel-17','excel-19','excel-22','excel-23']){
  await page.goto(`/theory/excel?lesson=${id}`)
  const lesson=lessons.find(l=>l.id===id)!
  await expect(page.getByRole('heading',{level:1,name:lesson.title,exact:true})).toBeVisible()
  await expect(page.getByRole('region',{name:'Mục tiêu bài Excel'})).toBeVisible()
  await expect(page.locator('.excel-action-steps').first().locator('li')).toHaveCount(3)
  const figure=page.locator('.excel-screenshot-figure').first()
  await figure.scrollIntoViewIfNeeded()
  const img=figure.locator('button img')
  await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBe(true)
  await expect(figure.locator('.excel-image-source')).toHaveCount(0)
  await figure.getByRole('button',{name:/Phóng to hình/}).click()
  const dialog=page.getByRole('dialog',{name:/Hình minh họa/})
  await expect(dialog).toBeVisible()
  await expect.poll(()=>dialog.locator('img').evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBe(true)
  await dialog.getByRole('button',{name:'Phóng to ảnh',exact:true}).click()
  await expect(dialog.getByLabel('Tỷ lệ ảnh',{exact:true})).toHaveText('125%')
  await dialog.getByRole('button',{name:'Cỡ gốc',exact:true}).click()
  await expect(dialog.getByLabel('Tỷ lệ ảnh',{exact:true})).toHaveText('100%')
  if(id==='excel-13')await page.screenshot({path:`/tmp/excel-illustration-enlarged-${width}.png`,fullPage:false})
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id).toBe(true)
 }
 await page.goto('/theory/excel?lesson=excel-13')
 await page.screenshot({path:`/tmp/excel-reading-${width}.png`,fullPage:true})
})
